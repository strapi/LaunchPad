/* eslint-disable */
/* oxlint-disable */
export {};

/**
 * Config a middleware factory accepts: its first parameter, `undefined` when it has none,
 * `unknown` when it is untyped, `never` when the function is not a factory (a Koa handler).
 */
type MiddlewareFactoryConfig<TFactory> = TFactory extends (...args: infer TArgs) => unknown ? TFactory extends (config: never, ctx: {
    strapi: never;
}) => unknown ? TArgs['length'] extends 0 ? undefined : 0 extends 1 & TArgs[0] ? unknown : TArgs[0] extends {
    request: unknown;
    response: unknown;
    app: unknown;
} ? never : TArgs[0] : never : unknown;
/**
 * Config accepted by the factory a middleware module exports.
 */
type MiddlewareConfig<TModule> = TModule extends {
    default: infer TExport;
} ? MiddlewareFactoryConfig<TExport> : unknown;

declare global {
    namespace Strapi {
        namespace Registries {
            interface AppMiddlewares {
                'api::article.article-populate': MiddlewareConfig<typeof import('../../src/api/article/middlewares/article-populate.js')>;
                'api::blog-page.blog-page-populate': MiddlewareConfig<typeof import('../../src/api/blog-page/middlewares/blog-page-populate.js')>;
                'api::global.global-populate': MiddlewareConfig<typeof import('../../src/api/global/middlewares/global-populate.js')>;
                'api::page.page-populate': MiddlewareConfig<typeof import('../../src/api/page/middlewares/page-populate.js')>;
                'api::product-page.product-page-populate': MiddlewareConfig<typeof import('../../src/api/product-page/middlewares/product-page-populate.js')>;
                'api::product.product-populate': MiddlewareConfig<typeof import('../../src/api/product/middlewares/product-populate.js')>;
            }
        }
    }
}
