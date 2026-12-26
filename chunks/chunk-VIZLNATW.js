// Force strict mode and setup for ESM
"use strict";
import{init_esbuild_shims}from"./chunk-VKDAXTCZ.js";import{__name}from"./chunk-KBWJGX7I.js";init_esbuild_shims();var STREAMING_TOOL_CALL_READY=Symbol("streamingToolCallReady");function markFunctionCallStreamingReady(functionCall){Object.defineProperty(functionCall,STREAMING_TOOL_CALL_READY,{value:true,enumerable:false,configurable:true})}__name(markFunctionCallStreamingReady,"markFunctionCallStreamingReady");function isFunctionCallStreamingReady(functionCall){return Boolean(functionCall&&functionCall[STREAMING_TOOL_CALL_READY])}__name(isFunctionCallStreamingReady,"isFunctionCallStreamingReady");function carryStreamingReadyMarker(source,target){if(isFunctionCallStreamingReady(source)){markFunctionCallStreamingReady(target)}}__name(carryStreamingReadyMarker,"carryStreamingReadyMarker");init_esbuild_shims();function getResponsesMessage(part){const value=part.responsesMessage;if(!value||typeof value.id!=="string")return void 0;if(value.phase!==void 0&&value.phase!=="commentary"&&value.phase!=="final_answer"){return{id:value.id}}return value}__name(getResponsesMessage,"getResponsesMessage");function sameResponsesMessage(left,right){const a=getResponsesMessage(left);const b=getResponsesMessage(right);return a?.id===b?.id&&a?.phase===b?.phase}__name(sameResponsesMessage,"sameResponsesMessage");export{markFunctionCallStreamingReady,isFunctionCallStreamingReady,carryStreamingReadyMarker,getResponsesMessage,sameResponsesMessage};
/**
 * @license
 * Copyright 2026 Qwen Team
 * SPDX-License-Identifier: Apache-2.0
 */
/**
 * @license
 * Copyright 2026 Qwen
 * SPDX-License-Identifier: Apache-2.0
 */
