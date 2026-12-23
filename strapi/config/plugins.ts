export default () => ({
  // Local plugin with LaunchPad's own MCP tools and admin page (src/plugins/launchpad-insights).
  'launchpad-insights': {
    enabled: true,
    resolve: './src/plugins/launchpad-insights',
  },
});
