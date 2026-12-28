'use strict';

const { PLUGIN_ID } = require('../constants');

// The admin page and the MCP tools call the same service, so both show the same results.
module.exports = ({ strapi }) => {
  const service = () => strapi.plugin(PLUGIN_ID).service('insights');

  // The service throws a ValidationError for an unknown locale or content type, which
  // Strapi returns as a 400 with its message. Any other error stays a 500.
  const respond = async (ctx, run) => {
    ctx.body = await run();
  };

  const optional = (value) =>
    typeof value === 'string' && value !== '' ? value : undefined;

  return {
    overview(ctx) {
      return respond(ctx, () =>
        service().getContentOverview({ locale: optional(ctx.query.locale) })
      );
    },

    seoGaps(ctx) {
      return respond(ctx, () =>
        service().findSeoGaps({
          locale: optional(ctx.query.locale),
          limit: 100,
        })
      );
    },

    missingTranslations(ctx) {
      return respond(ctx, () =>
        service().findMissingTranslations({ limit: 100 })
      );
    },
  };
};
