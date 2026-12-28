'use strict';

const {
  findMissingTranslationsTool,
} = require('./tools/find-missing-translations');
const { findSeoGapsTool } = require('./tools/find-seo-gaps');
const {
  registerGetContentOverviewTool,
} = require('./tools/get-content-overview');

const registerMcpTools = (strapi) => {
  // Way 1: pass the tool definition straight to registerTool.
  registerGetContentOverviewTool(strapi);

  // Way 2: write the definition with ai.mcp.defineTool (it adds types),
  // then pass it to registerTool.
  strapi.ai.mcp.registerTool(findSeoGapsTool);
  strapi.ai.mcp.registerTool(findMissingTranslationsTool);
};

module.exports = { registerMcpTools };
