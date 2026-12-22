export default () => ({
  // Local plugin with LaunchPad's own MCP tools (src/plugins/launchpad-insights).
  'launchpad-insights': {
    enabled: true,
    resolve: './src/plugins/launchpad-insights',
  },
});
