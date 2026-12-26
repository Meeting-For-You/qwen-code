// Force strict mode and setup for ESM
"use strict";
import{init_esbuild_shims}from"./chunk-VKDAXTCZ.js";import{__name}from"./chunk-KBWJGX7I.js";init_esbuild_shims();import{AsyncLocalStorage}from"node:async_hooks";var requestDispatchContext=new AsyncLocalStorage;function observeRequestDispatch(onDispatch,fn){return requestDispatchContext.run(onDispatch,fn)}__name(observeRequestDispatch,"observeRequestDispatch");function markRequestDispatched(){requestDispatchContext.getStore()?.()}__name(markRequestDispatched,"markRequestDispatched");export{observeRequestDispatch,markRequestDispatched};
/**
 * @license
 * Copyright 2026 Qwen Team
 * SPDX-License-Identifier: Apache-2.0
 */
