export default ({ env }) => ({
  host: env('HOST', '0.0.0.0'),
  port: env.int('PORT', 1337),
  app: {
    keys: env.array('APP_KEYS') || ['tobemodified1', 'tobemodified2'],
  },
  // Strapi's MCP server, at /mcp. AI clients connect to it with an admin token.
  // Off by default. Set MCP_ENABLED=true in strapi/.env to turn it on.
  // https://docs.strapi.io/cms/features/strapi-mcp-server
  mcp: {
    enabled: env.bool('MCP_ENABLED', false),
  },
});
