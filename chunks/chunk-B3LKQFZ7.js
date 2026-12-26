// Force strict mode and setup for ESM
"use strict";
import{init_esbuild_shims}from"./chunk-VKDAXTCZ.js";import{__name}from"./chunk-KBWJGX7I.js";init_esbuild_shims();import{AsyncLocalStorage}from"node:async_hooks";var storage=new AsyncLocalStorage;async function withFixedPolicyHookStop(report,run){const scope={report};try{return await storage.run(scope,run)}finally{delete scope.report}}__name(withFixedPolicyHookStop,"withFixedPolicyHookStop");function captureFixedPolicyHookStopReporter(){const owner=storage.getStore();return owner?reason=>owner.report?.(reason)??false:void 0}__name(captureFixedPolicyHookStopReporter,"captureFixedPolicyHookStopReporter");export{withFixedPolicyHookStop,captureFixedPolicyHookStopReporter};
/**
 * @license
 * Copyright 2026 Qwen Team
 * SPDX-License-Identifier: Apache-2.0
 */
