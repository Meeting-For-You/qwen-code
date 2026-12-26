// Force strict mode and setup for ESM
"use strict";
import{init_esbuild_shims}from"./chunk-VKDAXTCZ.js";import{__name}from"./chunk-KBWJGX7I.js";init_esbuild_shims();async function raceWithAbort(signal,operation){if(!signal)return operation();signal.throwIfAborted();const result=operation();let onAbort=__name(()=>{},"onAbort");const aborted=new Promise((_,reject)=>{onAbort=__name(()=>reject(signal.reason),"onAbort");signal.addEventListener("abort",onAbort,{once:true});if(signal.aborted)onAbort()});try{return await Promise.race([aborted,result])}finally{signal.removeEventListener("abort",onAbort)}}__name(raceWithAbort,"raceWithAbort");export{raceWithAbort};
/**
 * @license
 * Copyright 2026 Qwen Team
 * SPDX-License-Identifier: Apache-2.0
 */
