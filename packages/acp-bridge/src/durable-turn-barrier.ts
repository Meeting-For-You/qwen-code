/**
 * @license
 * Copyright 2026 Qwen Team
 * SPDX-License-Identifier: Apache-2.0
 */

import { createHash } from 'node:crypto';
import { DurableTurnCommitError } from './bridgeErrors.js';
import type {
  DurableTurnBranchPoint,
  DurableTurnCommitHandler,
  DurableTurnCommitRequestV1,
  PromptLedgerSink,
} from './bridgeOptions.js';
import type { PromptLedgerTerminalRecord } from './prompt-ledger.js';

const CHAT_RECORD_UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * A cancelled prompt resolves while the tool runner is still unwinding: the
 * cancelled tool calls append their `tool_result` records a few milliseconds
 * AFTER the prompt result is returned. A snapshot frozen before those records
 * would hold a tool call with no result, and the next model request would be
 * rejected. So a cancelled turn commits only once the transcript tail has
 * stopped moving, within a bounded wait. Normal completions need no wait:
 * their records are all written before the prompt resolves.
 */
const CANCELLED_TAIL_POLL_MS = 50;
const CANCELLED_TAIL_QUIET_MS = 200;
const CANCELLED_TAIL_SETTLE_MAX_MS = 3000;

type PromptResult = { stopReason?: string; [key: string]: unknown };

/** The validated branch point of a normally completed prompt result. */
export function extractBranchPoint(
  result: PromptResult,
): DurableTurnBranchPoint | undefined {
  const raw = recordOf(recordOf(result['_meta'])?.['qwen.branchPoint']);
  const assistantRecordUuid = raw?.['assistantRecordUuid'];
  const checkpointUuid = raw?.['checkpointUuid'];
  if (
    result.stopReason !== 'end_turn' ||
    typeof assistantRecordUuid !== 'string' ||
    !CHAT_RECORD_UUID_RE.test(assistantRecordUuid) ||
    typeof checkpointUuid !== 'string' ||
    !CHAT_RECORD_UUID_RE.test(checkpointUuid)
  ) {
    return undefined;
  }
  return { assistantRecordUuid, checkpointUuid };
}

export interface DurableTurnCommitInput {
  sessionId: string;
  promptId: string;
  result: PromptResult;
  ledger: PromptLedgerSink | undefined;
  /** Terminal ledger record of this prompt, stamped with the given time. */
  terminalRecord: (at: number) => PromptLedgerTerminalRecord;
  /** True once another path (deadline, teardown) already ended the prompt. */
  isTerminated: () => boolean;
  handler: DurableTurnCommitHandler;
}

/**
 * Fix the local evidence of a settled turn (terminal ledger record and
 * transcript tail), then wait for the external owner to store it. Throws
 * `DurableTurnCommitError` on any failure, so the caller never reports a turn
 * as complete that is not stored.
 */
export async function commitDurableTurn(
  input: DurableTurnCommitInput,
): Promise<void> {
  const { sessionId, promptId, result, ledger, handler } = input;
  try {
    const transcriptTailUuid = await readSettledTail(
      () => ledger?.transcriptTailUuid?.(sessionId),
      result.stopReason,
    );
    if (
      transcriptTailUuid === undefined ||
      !CHAT_RECORD_UUID_RE.test(transcriptTailUuid)
    ) {
      throw new Error(
        'Transcript tail UUID is unavailable after prompt completion',
      );
    }
    if (!ledger) {
      throw new Error('Prompt ledger is unavailable after prompt completion');
    }
    const completedAtMs = Date.now();
    ledger.appendSync(sessionId, input.terminalRecord(completedAtMs));
    const branchPoint = extractBranchPoint(result);
    await handler(
      buildCommitRequest({
        v: 1,
        sessionId,
        promptId,
        completedAt: new Date(completedAtMs).toISOString(),
        stopReason: result.stopReason ?? 'end_turn',
        transcriptTailUuid,
        ...(branchPoint ? { branchPoint } : {}),
      }),
    );
    if (input.isTerminated()) {
      throw new Error('Prompt terminated while its durable commit was pending');
    }
  } catch (error) {
    throw new DurableTurnCommitError(error);
  }
}

/** The commit id hashes the body in its literal key order; keep that order. */
function buildCommitRequest(
  body: Omit<DurableTurnCommitRequestV1, 'commitId'>,
): DurableTurnCommitRequestV1 {
  const digest = createHash('sha256').update(JSON.stringify(body));
  return { ...body, commitId: `sha256:${digest.digest('hex')}` };
}

async function readSettledTail(
  read: () => string | undefined,
  stopReason: string | undefined,
): Promise<string | undefined> {
  let tail = read();
  if (stopReason !== 'cancelled') return tail;
  const startedAt = Date.now();
  let stableSince = startedAt;
  while (
    Date.now() - stableSince < CANCELLED_TAIL_QUIET_MS &&
    Date.now() - startedAt < CANCELLED_TAIL_SETTLE_MAX_MS
  ) {
    await new Promise((resolve) => setTimeout(resolve, CANCELLED_TAIL_POLL_MS));
    const next = read();
    if (next !== tail) {
      tail = next;
      stableSince = Date.now();
    }
  }
  return tail;
}

function recordOf(value: unknown): Record<string, unknown> | undefined {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}
