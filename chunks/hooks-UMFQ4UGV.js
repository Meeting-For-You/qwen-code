// Force strict mode and setup for ESM
"use strict";
import{commandMetadata}from"./chunk-OB3S544W.js";import{createDebugLogger}from"./chunk-IW42JZ54.js";import"./chunk-I4H7NUVP.js";import"./chunk-A4EOZ7PG.js";import"./chunk-A2PAQSRD.js";import"./chunk-XRNFRYQG.js";import{init_esbuild_shims}from"./chunk-VKDAXTCZ.js";import{__name}from"./chunk-KBWJGX7I.js";init_esbuild_shims();var debugLogger=createDebugLogger("HOOKS_UI");var hooksCommand={...commandMetadata.hooks,builder:__name(yargs=>yargs.version(false).help(false),"builder"),handler:__name(()=>{debugLogger.debug("Use /hooks in interactive mode to manage hooks with the UI.");process.exit(0)},"handler")};export{hooksCommand};
/**
 * @license
 * Copyright 2026 Qwen Team
 * SPDX-License-Identifier: Apache-2.0
 */
