/* eslint-disable */
/* oxlint-disable */
export {};

/**
 * Type of the controller exposed by a controller module: the return type of its default export
 * when it is a factory, the default export itself otherwise.
 */
type ControllerInstance<TModule> = TModule extends {
    default: infer TExport;
} ? 0 extends 1 & TExport ? unknown : TExport extends (...args: any[]) => infer TInstance ? TInstance : TExport : unknown;

declare global {
    namespace Strapi {
        namespace Registries {
            interface AppControllers {
                'api::article.article': ControllerInstance<typeof import('../../src/api/article/controllers/article.js')>;
                'api::blog-page.blog-page': ControllerInstance<typeof import('../../src/api/blog-page/controllers/blog-page.js')>;
                'api::category.category': ControllerInstance<typeof import('../../src/api/category/controllers/category.js')>;
                'api::faq.faq': ControllerInstance<typeof import('../../src/api/faq/controllers/faq.js')>;
                'api::global.global': ControllerInstance<typeof import('../../src/api/global/controllers/global.js')>;
                'api::logo.logo': ControllerInstance<typeof import('../../src/api/logo/controllers/logo.js')>;
                'api::page.page': ControllerInstance<typeof import('../../src/api/page/controllers/page.js')>;
                'api::plan.plan': ControllerInstance<typeof import('../../src/api/plan/controllers/plan.js')>;
                'api::product-page.product-page': ControllerInstance<typeof import('../../src/api/product-page/controllers/product-page.js')>;
                'api::product.product': ControllerInstance<typeof import('../../src/api/product/controllers/product.js')>;
                'api::redirection.redirection': ControllerInstance<typeof import('../../src/api/redirection/controllers/redirection.js')>;
                'api::testimonial.testimonial': ControllerInstance<typeof import('../../src/api/testimonial/controllers/testimonial.js')>;
            }
            interface InferredControllers {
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
