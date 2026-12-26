/**
 * @license
 * Copyright 2026 Qwen Team
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, expect, it } from 'vitest';
import { isSessionGenerationEnabledByEnv } from './capabilities.js';

describe('isSessionGenerationEnabledByEnv', () => {
  it('is on unless the host opts out', () => {
    expect(isSessionGenerationEnabledByEnv({})).toBe(true);
    expect(
      isSessionGenerationEnabledByEnv({
        QWEN_SERVE_DISABLE_SESSION_GENERATION: '1',
      }),
    ).toBe(false);
  });
});
