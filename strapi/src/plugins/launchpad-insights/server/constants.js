'use strict';

const PLUGIN_ID = 'launchpad-insights';

// One admin permission gates every MCP tool of this plugin and its admin page.
const READ_ACTION = 'read';
const MCP_AUTH_ACTION = `plugin::${PLUGIN_ID}.${READ_ACTION}`;

// The SEO component LaunchPad uses on articles, pages and the single types.
const SEO_COMPONENT = 'shared.seo';
const META_TITLE_MAX_LENGTH = 60;
const META_DESCRIPTION_MIN_LENGTH = 50;

module.exports = {
  PLUGIN_ID,
  READ_ACTION,
  MCP_AUTH_ACTION,
  SEO_COMPONENT,
  META_TITLE_MAX_LENGTH,
  META_DESCRIPTION_MIN_LENGTH,
};
