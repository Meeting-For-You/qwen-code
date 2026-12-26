// Force strict mode and setup for ESM
"use strict";
import{readPidNamespaceId,readProcStartToken}from"./chunk-Y2OWHZIS.js";import{atomicWriteJSON}from"./chunk-LW4DDUCE.js";import{init_esbuild_shims}from"./chunk-VKDAXTCZ.js";import{__name}from"./chunk-KBWJGX7I.js";init_esbuild_shims();import*as fs from"node:fs/promises";import*as os from"node:os";import*as path from"node:path";var RUNTIME_STATUS_SCHEMA_VERSION=1;async function writeRuntimeStatus(filePath,fields){const pid=fields.pid??process.pid;let procStart=fields.procStart;if(procStart===void 0){procStart=readProcStartToken(pid);if(procStart===null&&process.platform==="linux"){procStart=readProcStartToken(pid)}}let pidNs=fields.pidNs;if(pidNs===void 0){pidNs=readPidNamespaceId();if(pidNs===null&&process.platform==="linux"){pidNs=readPidNamespaceId()}}const payload={schema_version:RUNTIME_STATUS_SCHEMA_VERSION,pid,proc_start:procStart,pid_ns:pidNs,session_id:fields.sessionId,work_dir:fields.workDir,hostname:os.hostname(),started_at:Date.now()/1e3,qwen_version:fields.qwenVersion??null};await fs.mkdir(path.dirname(filePath),{recursive:true});await atomicWriteJSON(filePath,payload);return filePath}__name(writeRuntimeStatus,"writeRuntimeStatus");async function readRuntimeStatus(filePath,options={}){let raw;try{options.signal?.throwIfAborted();raw=options.signal?await fs.readFile(filePath,{encoding:"utf-8",signal:options.signal}):await fs.readFile(filePath,"utf-8")}catch{options.signal?.throwIfAborted();return null}options.signal?.throwIfAborted();let data;try{data=JSON.parse(raw)}catch{return null}options.signal?.throwIfAborted();if(data===null||typeof data!=="object"||Array.isArray(data)){return null}const obj=data;if(obj["schema_version"]!==RUNTIME_STATUS_SCHEMA_VERSION){return null}const schemaVersion=obj["schema_version"];const pid=obj["pid"];const procStart=obj["proc_start"];const pidNs=obj["pid_ns"];const sessionId=obj["session_id"];const workDir=obj["work_dir"];const hostname2=obj["hostname"];const startedAt=obj["started_at"];const qwenVersion=obj["qwen_version"];if(!isFiniteInteger(schemaVersion))return null;if(!isFiniteInteger(pid))return null;if(procStart!==void 0&&procStart!==null){if(typeof procStart!=="string"||procStart.length===0)return null}if(pidNs!==void 0&&pidNs!==null&&!isFiniteInteger(pidNs)){return null}if(typeof sessionId!=="string")return null;if(typeof workDir!=="string")return null;if(typeof hostname2!=="string")return null;if(typeof startedAt!=="number"||!Number.isFinite(startedAt)){return null}if(qwenVersion!==null&&typeof qwenVersion!=="string")return null;return{schemaVersion,pid,procStart:procStart??null,pidNs:pidNs??null,sessionId,workDir,hostname:hostname2,startedAt,qwenVersion}}__name(readRuntimeStatus,"readRuntimeStatus");async function clearRuntimeStatus(filePath){try{await fs.unlink(filePath)}catch{}}__name(clearRuntimeStatus,"clearRuntimeStatus");function isFiniteInteger(v){return typeof v==="number"&&Number.isInteger(v)}__name(isFiniteInteger,"isFiniteInteger");export{writeRuntimeStatus,readRuntimeStatus,clearRuntimeStatus};
/**
 * @license
 * Copyright 2025 Qwen Team
 * SPDX-License-Identifier: Apache-2.0
 *
 * Runtime status sidecar for an active interactive Qwen Code session.
 *
 * This module writes a small JSON file alongside the session's chat log
 * while an interactive session is alive. It exists so that **external**
 * tools (terminal multiplexers, tab managers, IDE integrations,
 * observability daemons) can answer the question:
 *
 *     "Which Qwen Code session is the running PID X serving?"
 *
 * The CLI does not embed the session id in `argv` for fresh
 * (non-resumed) sessions, and the OS process title can be truncated, so
 * a side-channel file that records the explicit
 * `(pid, session_id, work_dir, ...)` tuple is the most reliable
 * cross-platform signal.
 *
 * Lifecycle:
 * - Written on session start (clean launch or resume); the resume case
 *   atomically overwrites whatever the previous PID wrote.
 * - **Not** deleted on clean `/quit` or on crash. From an external
 *   observer's standpoint the recorded PID no longer exists in either
 *   case. Check both liveness and `proc_start` when present: a recycled
 *   PID can otherwise make an old record look live.
 * - `clearRuntimeStatus` exists for the narrow case where the same PID
 *   keeps running while no longer serving the recorded session
 *   (e.g. a hypothetical future mode-switch). Not currently invoked.
 *
 * The file is written via `atomicWriteJSON` (write-to-temp + rename,
 * with in-place fallback when ownership differs).
 * The schema is small and stable; external consumers should treat
 * unknown fields as forward-compatible additions.
 */
