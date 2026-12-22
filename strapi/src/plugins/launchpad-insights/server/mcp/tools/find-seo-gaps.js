'use strict';

const { ai } = require('@strapi/strapi');
const { z } = require('@strapi/utils');

const { MCP_AUTH_ACTION, PLUGIN_ID } = require('../../constants');

const inputSchema = z.object({
  locale: z
    .string()
    .optional()
    .describe('A locale code, such as "en". Omit it to check every locale.'),
  limit: z
    .number()
    .int()
    .min(1)
    .max(100)
    .default(25)
    .describe('The most entries to return.'),
});

const outputSchema = z.object({
  checked: z.number(),
  withGaps: z.number(),
  entries: z.array(
    z.object({
      contentType: z.string(),
      documentId: z.string(),
      locale: z.string().nullable(),
      label: z.string(),
      issues: z.array(z.string()),
    })
  ),
});

// Way 2: ai.mcp.defineTool only adds types. The definition is registered in ../index.js.
const findSeoGapsTool = ai.mcp.defineTool({
  name: 'find_seo_gaps',
  title: 'Find SEO gaps',
  description:
    'Checks the SEO component of every entry that has one (articles, pages, the blog page, the product page and the global settings) and lists the entries with a problem. Issues: no_seo, no_meta_title, meta_title_too_long (over 60 characters), no_meta_description, meta_description_too_short (under 50 characters), no_meta_image. It reads the latest draft, which is what editors see in the admin. Fix an entry with its update tool, for example update_article.',
  auth: {
    policies: [{ action: MCP_AUTH_ACTION }],
  },
  resolveInputSchema: () => inputSchema,
  resolveOutputSchema: () => outputSchema,
  createHandler:
    (strapiInstance) =>
    async ({ args }) => {
      const result = await strapiInstance
        .plugin(PLUGIN_ID)
        .service('insights')
        .findSeoGaps({ locale: args.locale, limit: args.limit });

      return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        structuredContent: result,
      };
    },
});

module.exports = { findSeoGapsTool };
