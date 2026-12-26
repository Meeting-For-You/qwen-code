// Force strict mode and setup for ESM
"use strict";
import{requestChoicePluginNonInteractive,requestConsentNonInteractive,requestConsentOrFail}from"./chunk-RJCJMGYS.js";import{require_source}from"./chunk-TROSTI7J.js";import{getCurrentLanguage,t}from"./chunk-N6GHVTIS.js";import{loadSettings}from"./chunk-3W5XN2HS.js";import{isWorkspaceTrusted}from"./chunk-ECNNSA4P.js";import{ExtensionManager,getExtensionDescription,getExtensionDisplayName}from"./chunk-5NPTKTJE.js";import{resolveExtensionTelemetryProxy,resolveUsageStatisticsEnabled}from"./chunk-VKKP672J.js";import{stripAnsi}from"./chunk-YGLM5XPP.js";import{redactUrlCredentials}from"./chunk-QPSZYFEF.js";import{init_esbuild_shims}from"./chunk-VKDAXTCZ.js";import{__name,__toESM}from"./chunk-KBWJGX7I.js";init_esbuild_shims();var import_chalk=__toESM(require_source(),1);import*as os from"node:os";async function getExtensionManager(){const workspaceDir=process.cwd();const settings=loadSettings(workspaceDir).merged;const extensionManager=new ExtensionManager({workspaceDir,locale:getCurrentLanguage(),requestConsent:requestConsentOrFail.bind(null,requestConsentNonInteractive),requestChoicePlugin:requestChoicePluginNonInteractive,isWorkspaceTrusted:isWorkspaceTrusted(settings).isTrusted===true,usageStatisticsEnabled:resolveUsageStatisticsEnabled(settings.privacy?.usageStatisticsEnabled),proxy:resolveExtensionTelemetryProxy(settings.proxy)});await extensionManager.refreshCache();return extensionManager}__name(getExtensionManager,"getExtensionManager");var EXTENSION_COMMAND_SCOPES=["User","Workspace"];function extensionCommandScopesList(){return EXTENSION_COMMAND_SCOPES.map(s=>s.toLowerCase()).join(", ")}__name(extensionCommandScopesList,"extensionCommandScopesList");function resolveExtensionCommandScope(scope){if(!scope){return"User"}const normalized=scope.toLowerCase();const matched=EXTENSION_COMMAND_SCOPES.find(candidate=>candidate.toLowerCase()===normalized);if(matched){return matched}throw new Error(t("Invalid scope: {{scope}}. Please use one of {{scopes}}.",{scope,scopes:extensionCommandScopesList()}))}__name(resolveExtensionCommandScope,"resolveExtensionCommandScope");function extensionToOutputString(extension,extensionManager,workspaceDir,inline=false,boundWorkspaces){const cwd=workspaceDir;const userEnabled=extension.versionSlot?false:extensionManager.isEnabled(extension.config.name,os.homedir());const workspaceEnabled=typeof extension.isActive==="boolean"?extension.isActive:extensionManager.isEnabled(extension.config.name,cwd);const status=workspaceEnabled?import_chalk.default.green("\u2713"):import_chalk.default.red("\u2717");const locale=getCurrentLanguage();const displayLabel=getExtensionDisplayName(extension,locale);const slotTag=extension.versionSlot?` [slot: ${extension.versionSlot}]`:"";let output=`${inline?"":status} ${displayLabel} (${extension.config.version})${slotTag}`;const desc=getExtensionDescription(extension,locale);if(desc){output+=`
 ${t("Description:")} ${stripAnsi(desc)}`}output+=`
 ${t("Path:")} ${extension.path}`;if(extension.installMetadata){output+=`
 ${t("Source:")} ${redactUrlCredentials(extension.installMetadata.source)} (${t("Type:")} ${extension.installMetadata.type})`;if(extension.installMetadata.originSource){output+=`
 ${t("Origin:")} ${extension.installMetadata.originSource}`}if(extension.installMetadata.ref){output+=`
 ${t("Ref:")} ${extension.installMetadata.ref}`}if(extension.installMetadata.releaseTag){output+=`
 ${t("Release tag:")} ${extension.installMetadata.releaseTag}`}}output+=`
 ${t("Enabled (User):")} ${userEnabled}`;output+=`
 ${t("Enabled (Workspace):")} ${workspaceEnabled}`;if(extension.versionSlot&&boundWorkspaces&&boundWorkspaces.length>0){output+=`
 ${t("Workspaces:")} ${boundWorkspaces.join(", ")}`}if(extension.contextFiles.length>0){output+=`
 ${t("Context files:")}`;extension.contextFiles.forEach(contextFile=>{output+=`
  ${contextFile}`})}if(extension.commands&&extension.commands.length>0){output+=`
 ${t("Commands:")}`;extension.commands.forEach(command=>{output+=`
  /${command}`})}if(extension.skills&&extension.skills.length>0){output+=`
 ${t("Skills:")}`;extension.skills.forEach(skill=>{output+=`
  ${skill.name}`})}if(extension.agents&&extension.agents.length>0){output+=`
 ${t("Agents:")}`;extension.agents.forEach(agent=>{output+=`
  ${agent.name}`})}if(extension.workflows&&extension.workflows.length>0){output+=`
 ${t("Workflows:")}`;extension.workflows.forEach(workflow=>{output+=`
  /${workflow.name}`})}if(extension.config.mcpServers){output+=`
 ${t("MCP servers:")}`;Object.keys(extension.config.mcpServers).forEach(key=>{output+=`
  ${key}`})}return output}__name(extensionToOutputString,"extensionToOutputString");export{getExtensionManager,resolveExtensionCommandScope,extensionToOutputString};
/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */
