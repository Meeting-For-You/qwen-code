// Force strict mode and setup for ESM
"use strict";
import{SUPPORTED_LANGUAGES,getLanguageNameFromLocale}from"./chunk-4TQRIPPD.js";import{Storage}from"./chunk-A4EOZ7PG.js";import{init_esbuild_shims}from"./chunk-VKDAXTCZ.js";import{__name}from"./chunk-KBWJGX7I.js";init_esbuild_shims();import*as fs from"node:fs";import*as path from"node:path";var LLM_OUTPUT_LANGUAGE_RULE_FILENAME="output-language.md";var LLM_OUTPUT_LANGUAGE_MARKER_PREFIX="qwen-code:llm-output-language:";var OUTPUT_LANGUAGE_AUTO="auto";function isAutoLanguage(value){return!value||value.toLowerCase()===OUTPUT_LANGUAGE_AUTO}__name(isAutoLanguage,"isAutoLanguage");function normalizeOutputLanguage(language){const normalized=language.trim().replace(/_/g,"-").toLowerCase();const knownLanguageName=SUPPORTED_LANGUAGES.find(supportedLanguage=>supportedLanguage.fullName.toLowerCase()===normalized);if(knownLanguageName){return knownLanguageName.fullName}const knownLocaleCode=SUPPORTED_LANGUAGES.some(supportedLanguage=>{const code=supportedLanguage.code.toLowerCase();const id=supportedLanguage.id.toLowerCase();return normalized===code||normalized===id||normalized.startsWith(`${code}-`)||normalized.startsWith(`${id}-`)||normalized.startsWith(`${code}.`)||normalized.startsWith(`${id}.`)||normalized.startsWith(`${code}@`)||normalized.startsWith(`${id}@`)});if(!knownLocaleCode){return language}return getLanguageNameFromLocale(normalized)}__name(normalizeOutputLanguage,"normalizeOutputLanguage");function resolveOutputLanguage(value){if(isAutoLanguage(value)){throw new Error("resolveOutputLanguage does not accept auto; use resolveOutputLanguageOrPreserveAuto instead.")}return normalizeOutputLanguage(value)}__name(resolveOutputLanguage,"resolveOutputLanguage");function resolveOutputLanguageOrPreserveAuto(value){return isAutoLanguage(value)?OUTPUT_LANGUAGE_AUTO:resolveOutputLanguage(value)}__name(resolveOutputLanguageOrPreserveAuto,"resolveOutputLanguageOrPreserveAuto");function getOutputLanguageFilePath(){return path.join(Storage.getGlobalQwenDir(),LLM_OUTPUT_LANGUAGE_RULE_FILENAME)}__name(getOutputLanguageFilePath,"getOutputLanguageFilePath");function sanitizeForMarker(language){return language.replace(/[\r\n]/g," ").replace(/--!?>/g,"").replace(/--/g,"")}__name(sanitizeForMarker,"sanitizeForMarker");function generateOutputLanguageFileContent(language){const safeLanguage=sanitizeForMarker(language);if(isAutoLanguage(language)){return`# Output language preference: ${OUTPUT_LANGUAGE_AUTO}
<!-- ${LLM_OUTPUT_LANGUAGE_MARKER_PREFIX} ${OUTPUT_LANGUAGE_AUTO} -->

## Rule
Respond in the same language as the user's input.

## Exception
If the user **explicitly** requests a response in a specific language (e.g., "please reply in English"), switch to the user's requested language for the remainder of the conversation.

## Mixed-language input
If the user mixes languages, use the language that best matches the user's main request.

## Keep technical artifacts unchanged
Do **not** translate or rewrite:
- Code blocks, CLI commands, file paths, stack traces, logs, JSON keys, identifiers
- Exact quoted text from the user (keep quotes verbatim)

## Tool / system outputs
Raw tool/system outputs may contain fixed-format English. Preserve them verbatim, and if needed, add a short explanation in the user's language below.
`}return`# Output language preference: ${language}
<!-- ${LLM_OUTPUT_LANGUAGE_MARKER_PREFIX} ${safeLanguage} -->

## Rule
You MUST always respond in **${language}** regardless of the user's input language.
This is a mandatory requirement, not a preference.

## Exception
If the user **explicitly** requests a response in a specific language (e.g., "please reply in English", "\u7528\u4E2D\u6587\u56DE\u7B54"), switch to the user's requested language for the remainder of the conversation.

## Keep technical artifacts unchanged
Do **not** translate or rewrite:
- Code blocks, CLI commands, file paths, stack traces, logs, JSON keys, identifiers
- Exact quoted text from the user (keep quotes verbatim)

## Tool / system outputs
Raw tool/system outputs may contain fixed-format English. Preserve them verbatim, and if needed, add a short **${language}** explanation below.
`}__name(generateOutputLanguageFileContent,"generateOutputLanguageFileContent");function parseOutputLanguageFromContent(content){const markerRegex=new RegExp(String.raw`<!--\s*${LLM_OUTPUT_LANGUAGE_MARKER_PREFIX}\s*(.*?)\s*-->`,"i");const markerMatch=content.match(markerRegex);if(markerMatch?.[1]?.trim()){return markerMatch[1].trim()}const headingMatch=content.match(/^#.*?CRITICAL:\s*(.*?)\s+Output Language Rule\b/im);if(headingMatch?.[1]?.trim()){return headingMatch[1].trim()}return null}__name(parseOutputLanguageFromContent,"parseOutputLanguageFromContent");function readOutputLanguageFileContent(){const filePath=getOutputLanguageFilePath();if(!fs.existsSync(filePath)){return null}try{return fs.readFileSync(filePath,"utf-8")}catch{return null}}__name(readOutputLanguageFileContent,"readOutputLanguageFileContent");function isGeneratedFixedOutputLanguageFileContent(content,language){const normalizedContent=content.replace(/\r\n/g,"\n");const headings=normalizedContent.match(/^#{1,2}\s+.+$/gm)??[];return normalizedContent.includes(`<!-- ${LLM_OUTPUT_LANGUAGE_MARKER_PREFIX} ${sanitizeForMarker(language)} -->`)&&headings.length===5&&headings[0]===`# Output language preference: ${language}`&&headings.includes("## Rule")&&headings.includes("## Exception")&&headings.includes("## Keep technical artifacts unchanged")&&headings.includes("## Tool / system outputs")&&normalizedContent.includes(`**${language}**`)&&normalizedContent.includes("You MUST always respond")}__name(isGeneratedFixedOutputLanguageFileContent,"isGeneratedFixedOutputLanguageFileContent");function writeOutputLanguageFile(language,targetPath){const filePath=targetPath??getOutputLanguageFilePath();const content=generateOutputLanguageFileContent(language);const dir=path.dirname(filePath);fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(filePath,content,"utf-8")}__name(writeOutputLanguageFile,"writeOutputLanguageFile");function updateOutputLanguageFile(settingValue,targetPath){const resolved=resolveOutputLanguageOrPreserveAuto(settingValue);writeOutputLanguageFile(resolved,targetPath)}__name(updateOutputLanguageFile,"updateOutputLanguageFile");function writeOutputLanguageAndRegisterPath(settingValue,config){const targetPath=config?.getOutputLanguageFilePath();updateOutputLanguageFile(settingValue,targetPath);if(!targetPath){config?.setOutputLanguageFilePath(getOutputLanguageFilePath())}}__name(writeOutputLanguageAndRegisterPath,"writeOutputLanguageAndRegisterPath");function initializeLlmOutputLanguage(outputLanguage){const currentFileContent=readOutputLanguageFileContent();const currentFileLanguage=currentFileContent===null?null:parseOutputLanguageFromContent(currentFileContent);const shouldMigrateFixedFileToAuto=isAutoLanguage(outputLanguage)&&currentFileLanguage!==null&&!isAutoLanguage(currentFileLanguage)&&currentFileContent!==null&&isGeneratedFixedOutputLanguageFileContent(currentFileContent,currentFileLanguage);if(currentFileLanguage){if(shouldMigrateFixedFileToAuto){try{const resolved2=resolveOutputLanguageOrPreserveAuto(outputLanguage);writeOutputLanguageFile(resolved2)}catch{}}return}const resolved=resolveOutputLanguageOrPreserveAuto(outputLanguage);try{writeOutputLanguageFile(resolved)}catch{}}__name(initializeLlmOutputLanguage,"initializeLlmOutputLanguage");export{OUTPUT_LANGUAGE_AUTO,isAutoLanguage,resolveOutputLanguageOrPreserveAuto,getOutputLanguageFilePath,updateOutputLanguageFile,writeOutputLanguageAndRegisterPath,initializeLlmOutputLanguage};
/**
 * @license
 * Copyright 2025 Qwen team
 * SPDX-License-Identifier: Apache-2.0
 */
