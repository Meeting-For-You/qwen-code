// Force strict mode and setup for ESM
"use strict";
import{init_esbuild_shims}from"./chunk-VKDAXTCZ.js";import{__name}from"./chunk-KBWJGX7I.js";init_esbuild_shims();import{AsyncLocalStorage}from"node:async_hooks";var sourceStorage=new AsyncLocalStorage;function runWithCodeModeFields(callback){return sourceStorage.run({kind:"code_mode_fields"},callback)}__name(runWithCodeModeFields,"runWithCodeModeFields");function codeModeFields(build){return sourceStorage.getStore()?{codeModeData:{fields:build()}}:{}}__name(codeModeFields,"codeModeFields");function runWithToolCallSource(source,callback){return sourceStorage.run(source,callback)}__name(runWithToolCallSource,"runWithToolCallSource");function getCurrentToolCallSource(){const source=sourceStorage.getStore();return source?.kind==="code_mode"?source:void 0}__name(getCurrentToolCallSource,"getCurrentToolCallSource");export{runWithCodeModeFields,codeModeFields,runWithToolCallSource,getCurrentToolCallSource};
/**
 * @license
 * Copyright 2025 Qwen
 * SPDX-License-Identifier: Apache-2.0
 */
