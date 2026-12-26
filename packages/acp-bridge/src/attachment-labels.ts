/**
 * @license
 * Copyright 2026 Qwen Team
 * SPDX-License-Identifier: Apache-2.0
 */

import type { ContentBlock } from '@agentclientprotocol/sdk';
import type { BridgePromptContentBlock } from './bridgeTypes.js';
import { isSessionAttachmentReference } from './sessionAttachments.js';

const ATTACHMENT_LABELING_ENV = 'AGENT_ATTACHMENT_LABELING';

/**
 * Append a plain-text label after every image that came from a chat
 * attachment. Resolving a reference into an image block drops its
 * attachmentId, so without the label the model cannot tell a later tool call
 * which attachment to use. The session id is part of the label because an
 * attachment id is only unique within one session's store.
 *
 * Off unless `AGENT_ATTACHMENT_LABELING` is set. `dispatchBlocks` and
 * `resolvedBlocks` must be index-aligned.
 */
export function labelAttachmentImages(
  sessionId: string,
  dispatchBlocks: readonly BridgePromptContentBlock[],
  resolvedBlocks: readonly ContentBlock[],
): ContentBlock[] {
  if (!process.env[ATTACHMENT_LABELING_ENV]) return [...resolvedBlocks];
  return resolvedBlocks.flatMap((resolved, index) => {
    const original = dispatchBlocks[index];
    if (
      resolved.type !== 'image' ||
      !original ||
      !isSessionAttachmentReference(original)
    ) {
      return [resolved];
    }
    return [
      resolved,
      {
        type: 'text',
        text: `[attachment_id: ${original.attachmentId}, session_id: ${sessionId}]`,
      },
    ];
  });
}
