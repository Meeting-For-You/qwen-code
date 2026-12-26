// Force strict mode and setup for ESM
"use strict";
import{init_esbuild_shims}from"./chunk-VKDAXTCZ.js";import{__name}from"./chunk-KBWJGX7I.js";init_esbuild_shims();function parseBackgroundNotificationTurn(value){if(!value||typeof value!=="object"||Array.isArray(value))return void 0;const record=value;const{turnId,taskId,kind,startedAt}=record;if(typeof turnId!=="string"||!turnId||turnId.length>256||typeof taskId!=="string"||!taskId||taskId.length>256||kind!=="agent"&&kind!=="monitor"&&kind!=="shell"&&kind!=="workflow"&&kind!=="peer"||typeof startedAt!=="number"||!Number.isFinite(startedAt)||startedAt<0)return void 0;for(const key of["toolUseId","sourceTurnId","label"]){if(record[key]!==void 0&&(typeof record[key]!=="string"||record[key].length>4096))return void 0}return{turnId,taskId,kind,startedAt,...record["toolUseId"]!==void 0?{toolUseId:record["toolUseId"]}:{},...record["sourceTurnId"]!==void 0?{sourceTurnId:record["sourceTurnId"]}:{},...record["label"]!==void 0?{label:record["label"]}:{}}}__name(parseBackgroundNotificationTurn,"parseBackgroundNotificationTurn");var LOAD_REPLAY_MAX_BYTES=32*1024*1024;var SESSION_MODEL_PERSIST_DEFAULT_META_KEY="qwen.session.modelPersistDefault";var MAX_TRUSTED_MODEL_PROMPT_CHARS=64*1024;var DAEMON_INPUT_ANNOTATIONS_META_KEY="inputAnnotations";export{parseBackgroundNotificationTurn,SESSION_MODEL_PERSIST_DEFAULT_META_KEY,DAEMON_INPUT_ANNOTATIONS_META_KEY};
/**
 * @license
 * Copyright 2025 Qwen Team
 * SPDX-License-Identifier: Apache-2.0
 */
