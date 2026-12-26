// Force strict mode and setup for ESM
"use strict";
import{readEnvironmentVariable}from"./chunk-ERGT5BD3.js";import{APPROVAL_MODES}from"./chunk-GDWS5YVX.js";import{init_esbuild_shims}from"./chunk-VKDAXTCZ.js";import{__name}from"./chunk-KBWJGX7I.js";init_esbuild_shims();function formatApprovalModeError(value){return new Error(`Invalid approval mode: ${value}. Valid values are: ${APPROVAL_MODES.join(", ")}`)}__name(formatApprovalModeError,"formatApprovalModeError");function parseApprovalModeValue(value){const normalized=value.trim().toLowerCase();const canonical=normalized==="auto_edit"||normalized==="autoedit"?"auto-edit":normalized;const approvalMode=APPROVAL_MODES.find(mode=>mode===canonical);if(approvalMode===void 0){throw formatApprovalModeError(value)}return approvalMode}__name(parseApprovalModeValue,"parseApprovalModeValue");init_esbuild_shims();function isLspOptedIn(argvExperimentalLsp,settings,env=process.env){if(readEnvironmentVariable(env,"QWEN_CODE_DISABLE_LSP")==="1"){return false}return argvExperimentalLsp===true||readEnvironmentVariable(env,"QWEN_CODE_ENABLE_LSP")==="1"||settings?.tools?.lspEnabled===true}__name(isLspOptedIn,"isLspOptedIn");export{isLspOptedIn,parseApprovalModeValue};
/**
 * @license
 * Copyright 2026 Qwen Team
 * SPDX-License-Identifier: Apache-2.0
 */
