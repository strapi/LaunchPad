/* eslint-disable */
/* oxlint-disable */
export {};

/**
 * Type of the service instance exposed by a service module: the return type of its default
 * export when it is a factory, the default export itself otherwise.
 */
type ServiceInstance<TModule> = TModule extends {
    default: infer TExport;
} ? 0 extends 1 & TExport ? unknown : TExport extends (...args: any[]) => infer TInstance ? TInstance : TExport : unknown;

declare global {
    namespace Strapi {
        namespace Registries {
            interface AppServices {
                'api::article.article': ServiceInstance<typeof import('../../src/api/article/services/article.js')>;
                'api::blog-page.blog-page': ServiceInstance<typeof import('../../src/api/blog-page/services/blog-page.js')>;
                'api::category.category': ServiceInstance<typeof import('../../src/api/category/services/category.js')>;
                'api::faq.faq': ServiceInstance<typeof import('../../src/api/faq/services/faq.js')>;
                'api::global.global': ServiceInstance<typeof import('../../src/api/global/services/global.js')>;
                'api::logo.logo': ServiceInstance<typeof import('../../src/api/logo/services/logo.js')>;
                'api::page.page': ServiceInstance<typeof import('../../src/api/page/services/page.js')>;
                'api::plan.plan': ServiceInstance<typeof import('../../src/api/plan/services/plan.js')>;
                'api::product-page.product-page': ServiceInstance<typeof import('../../src/api/product-page/services/product-page.js')>;
                'api::product.product': ServiceInstance<typeof import('../../src/api/product/services/product.js')>;
                'api::redirection.redirection': ServiceInstance<typeof import('../../src/api/redirection/services/redirection.js')>;
                'api::testimonial.testimonial': ServiceInstance<typeof import('../../src/api/testimonial/services/testimonial.js')>;
            }
            interface InferredServices {
                'api::article.article': true;
                'api::blog-page.blog-page': true;
                'api::category.category': true;
                'api::faq.faq': true;
                'api::global.global': true;
                'api::logo.logo': true;
                'api::page.page': true;
                'api::plan.plan': true;
                'api::product-page.product-page': true;
                'api::product.product': true;
                'api::redirection.redirection': true;
                'api::testimonial.testimonial': true;
            }
        }
    }
}
