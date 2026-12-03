/*
 * Opts the application into registered server contracts
 * Generated because `typescript.strictTypes` is enabled; disabling it removes this file.
 */
import type {} from '@strapi/strapi/strict-types';

/*
 * License-gated contracts follow `typescript.licensedFeatures`: those of a listed feature are
 * typed as registered, the others as `undefined`. List the features of the license the
 * application boots with.
 */
declare global {
  namespace Strapi {
    namespace Registries {
      interface Settings {
        licenses: 'declared';
      }

      interface LicensedFeatures {}
    }
  }
}
