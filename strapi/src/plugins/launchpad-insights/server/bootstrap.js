'use strict';

const { PLUGIN_ID, READ_ACTION } = require('./constants');

// Registers the admin permission the MCP tools and the admin page check. It shows up under
// Settings > Roles > Plugins, and in the permissions of an admin token.
const bootstrap = async ({ strapi }) => {
  await strapi.service('admin::permission').actionProvider.registerMany([
    {
      section: 'plugins',
      displayName: 'Read content insights',
      uid: READ_ACTION,
      pluginName: PLUGIN_ID,
    },
  ]);
};

module.exports = { bootstrap };
