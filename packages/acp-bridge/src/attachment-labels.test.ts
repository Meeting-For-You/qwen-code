/**
 * @license
 * Copyright 2026 Qwen Team
 * SPDX-License-Identifier: Apache-2.0
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import { labelAttachmentImages } from './attachment-labels.js';
import type { SessionAttachmentReference } from './sessionAttachments.js';

const image = { type: 'image', data: 'AQID', mimeType: 'image/png' } as const;
const reference: SessionAttachmentReference = {
  type: 'image',
  attachmentId: 'attachment-1',
  mimeType: 'image/png',
  size: 3,
};

describe('labelAttachmentImages', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('names the attachment and session after an attached image only', () => {
    vi.stubEnv('AGENT_ATTACHMENT_LABELING', '1');
    expect(
      labelAttachmentImages('session-1', [reference, image], [image, image]),
    ).toEqual([
      image,
      {
        type: 'text',
        text: '[attachment_id: attachment-1, session_id: session-1]',
      },
      image,
    ]);
  });

  it('is off by default', () => {
    vi.stubEnv('AGENT_ATTACHMENT_LABELING', '');
    expect(labelAttachmentImages('session-1', [reference], [image])).toEqual([
      image,
    ]);
  });
});
