import { ChartPie } from '@strapi/icons';

import { PERMISSIONS } from './permissions';

const PLUGIN_ID = 'launchpad-insights';

export default {
  register(app) {
    app.addMenuLink({
      to: `plugins/${PLUGIN_ID}`,
      icon: ChartPie,
      intlLabel: {
        id: `${PLUGIN_ID}.plugin.name`,
        defaultMessage: 'LaunchPad Insights',
      },
      Component: () => import('./pages/InsightsPage'),
      permissions: PERMISSIONS.read,
    });

    app.registerPlugin({
      id: PLUGIN_ID,
      name: 'LaunchPad Insights',
    });
  },
};
