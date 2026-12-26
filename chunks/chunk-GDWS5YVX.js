// Force strict mode and setup for ESM
"use strict";
import{init_esbuild_shims}from"./chunk-VKDAXTCZ.js";import{__name}from"./chunk-KBWJGX7I.js";init_esbuild_shims();var ApprovalMode=(ApprovalMode2=>{ApprovalMode2["PLAN"]="plan";ApprovalMode2["DEFAULT"]="default";ApprovalMode2["AUTO_EDIT"]="auto-edit";ApprovalMode2["AUTO"]="auto";ApprovalMode2["YOLO"]="yolo";return ApprovalMode2})(ApprovalMode||{});var APPROVAL_MODES=Object.values(ApprovalMode);var APPROVAL_MODE_INFO={["plan"]:{id:"plan",name:"Plan",description:"Analyze only, do not modify files or execute commands"},["default"]:{id:"default",name:"Default",description:"Require approval for file edits or shell commands"},["auto-edit"]:{id:"auto-edit",name:"Auto Edit",description:"Automatically approve file edits"},["auto"]:{id:"auto",name:"Auto",description:"LLM classifier auto-approves safe actions, blocks risky ones"},["yolo"]:{id:"yolo",name:"YOLO",description:"Automatically approve all tools"}};function getTrustedDerivedApprovalMode(base,requestedMode){if((!base.isTrustedFolder()||base.isSessionAgentSession?.()===true)&&requestedMode!=="default"&&requestedMode!=="plan"){return"default"}return requestedMode}__name(getTrustedDerivedApprovalMode,"getTrustedDerivedApprovalMode");export{ApprovalMode,APPROVAL_MODES,APPROVAL_MODE_INFO,getTrustedDerivedApprovalMode};
/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */
