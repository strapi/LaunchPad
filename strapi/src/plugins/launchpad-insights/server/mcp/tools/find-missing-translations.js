'use strict';

const { ai } = require('@strapi/strapi');
const { z } = require('@strapi/utils');

const { MCP_AUTH_ACTION, PLUGIN_ID } = require('../../constants');

const inputSchema = z.object({
  contentType: z
    .string()
    .optional()
    .describe(
      'A content type UID, such as "api::article.article". Omit it to check every localized type.'
    ),
  limit: z
    .number()
    .int()
    .min(1)
    .max(200)
    .default(50)
    .describe('The most entries to return.'),
});

const outputSchema = z.object({
  locales: z.array(z.string()),
  withMissing: z.number(),
  entries: z.array(
    z.object({
      contentType: z.string(),
      documentId: z.string(),
      label: z.string(),
      locales: z.array(z.string()),
      missingLocales: z.array(z.string()),
    })
  ),
});

const findMissingTranslationsTool = ai.mcp.defineTool({
  name: 'find_missing_translations',
  title: 'Find missing translations',
  description:
    'Lists the entries of localized content types that exist in some locales but not in others, with the locales each one is missing. Use it before translating content.',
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
        .findMissingTranslations({
          contentType: args.contentType,
          limit: args.limit,
        });

      return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        structuredContent: result,
      };
    },
});

module.exports = { findMissingTranslationsTool };
