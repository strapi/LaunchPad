'use strict';

const { z } = require('@strapi/utils');

const { MCP_AUTH_ACTION, PLUGIN_ID } = require('../../constants');

const inputSchema = z.object({
  locale: z
    .string()
    .optional()
    .describe('A locale code, such as "en". Omit it to count every locale.'),
});

const outputSchema = z.object({
  locales: z.array(z.string()),
  contentTypes: z.array(
    z.object({
      uid: z.string(),
      displayName: z.string(),
      kind: z.string(),
      localized: z.boolean(),
      draftAndPublish: z.boolean(),
      counts: z.array(
        z.object({
          locale: z.string().nullable(),
          total: z.number(),
          published: z.number(),
          unpublished: z.number(),
        })
      ),
    })
  ),
});

// Way 1: the whole definition is passed to strapi.ai.mcp.registerTool.
const registerGetContentOverviewTool = (strapi) => {
  strapi.ai.mcp.registerTool({
    name: 'get_content_overview',
    title: 'Get content overview',
    description:
      'Counts the entries of each LaunchPad content type, per locale: how many exist, how many are published and how many are not. Use it to answer "what content do we have?".',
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
          .getContentOverview({ locale: args.locale });

        return {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
          structuredContent: result,
        };
      },
  });
};

module.exports = { registerGetContentOverviewTool };
