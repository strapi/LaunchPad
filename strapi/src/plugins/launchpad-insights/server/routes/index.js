'use strict';

const { MCP_AUTH_ACTION } = require('../constants');

// Admin routes for the LaunchPad Insights page. They use the same permission as the
// MCP tools, so a person sees the page only if an agent with their rights could call
// the tools.
const policies = [
  'admin::isAuthenticatedAdmin',
  {
    name: 'admin::hasPermissions',
    config: { actions: [MCP_AUTH_ACTION] },
  },
];

const routes = {
  admin: {
    type: 'admin',
    routes: [
      {
        method: 'GET',
        path: '/overview',
        handler: 'insights.overview',
        config: { policies },
      },
      {
        method: 'GET',
        path: '/seo-gaps',
        handler: 'insights.seoGaps',
        config: { policies },
      },
      {
        method: 'GET',
        path: '/missing-translations',
        handler: 'insights.missingTranslations',
        config: { policies },
      },
    ],
  },
};

module.exports = { routes };
