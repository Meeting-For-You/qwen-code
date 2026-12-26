// Force strict mode and setup for ESM
"use strict";
import{init_esbuild_shims}from"./chunk-VKDAXTCZ.js";import{__name}from"./chunk-KBWJGX7I.js";init_esbuild_shims();var CREDENTIAL_WORDS=/(^|_)(TOKEN|SECRET|API_KEY|ACCESS_KEY|PRIVATE_KEY|CREDENTIAL|PASSWORD|PASSWD|PASSPHRASE|BASIC_AUTH|AUTH_TOKEN|AUTHORIZATION|SESSION_SECRET|SESSION_TOKEN|SESSION_KEY|SESSION_COOKIE|DSN|CONNECTION_STRING)($|_)/i;function isCredentialName(name){return CREDENTIAL_WORDS.test(name)||CREDENTIAL_WORDS.test(name.replace(/([a-z0-9])([A-Z])/g,"$1_$2").replace(/[-.\s]/g,"_"))}__name(isCredentialName,"isCredentialName");export{isCredentialName};
/**
 * @license
 * Copyright 2026 Qwen Team
 * SPDX-License-Identifier: Apache-2.0
 */
