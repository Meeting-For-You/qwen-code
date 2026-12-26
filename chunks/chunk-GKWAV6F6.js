// Force strict mode and setup for ESM
"use strict";
import{isContainedRelative}from"./chunk-ZLXFOKTI.js";import{init_esbuild_shims}from"./chunk-VKDAXTCZ.js";import{__name}from"./chunk-KBWJGX7I.js";init_esbuild_shims();import*as fs from"node:fs";import*as path from"node:path";init_esbuild_shims();function isWithinRoot(childPath,parentPath){return isContainedRelative(path.relative(parentPath,childPath))}__name(isWithinRoot,"isWithinRoot");function getPathComparisonVariants(rawPath){const variants=new Set([path.normalize(path.resolve(rawPath))]);try{variants.add(path.normalize(fs.realpathSync(rawPath)))}catch{}return variants}__name(getPathComparisonVariants,"getPathComparisonVariants");function arePathsEquivalent(left,right){const rightVariants=getPathComparisonVariants(right);for(const leftVariant of getPathComparisonVariants(left)){if(rightVariants.has(leftVariant)){return true}}return false}__name(arePathsEquivalent,"arePathsEquivalent");export{isWithinRoot,getPathComparisonVariants,arePathsEquivalent};
/**
 * @license
 * Copyright 2026 Qwen Team
 * SPDX-License-Identifier: Apache-2.0
 */
/**
 * @license
 * Copyright 2025 Qwen Team
 * SPDX-License-Identifier: Apache-2.0
 */
