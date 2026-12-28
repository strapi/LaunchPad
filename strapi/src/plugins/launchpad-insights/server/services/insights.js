'use strict';

const { errors } = require('@strapi/utils');

const {
  META_DESCRIPTION_MIN_LENGTH,
  META_TITLE_MAX_LENGTH,
  SEO_COMPONENT,
} = require('../constants');

// Fields tried, in order, to give each entry a readable name.
const LABEL_FIELDS = [
  'title',
  'name',
  'heading',
  'question',
  'text',
  'company',
  'source',
  'slug',
];
const LABEL_MAX_LENGTH = 80;

const isLocalized = (contentType) =>
  contentType.pluginOptions?.i18n?.localized === true;
const hasDraftAndPublish = (contentType) =>
  contentType.options?.draftAndPublish === true;

const getLabelField = (contentType) =>
  LABEL_FIELDS.find((field) => contentType.attributes[field] !== undefined) ??
  null;

const getLabel = (entry, labelField) => {
  if (
    labelField !== null &&
    typeof entry[labelField] === 'string' &&
    entry[labelField] !== ''
  ) {
    const label = entry[labelField];
    return label.length > LABEL_MAX_LENGTH
      ? `${label.slice(0, LABEL_MAX_LENGTH - 1)}…`
      : label;
  }
  return entry.documentId;
};

module.exports = ({ strapi }) => {
  // The content types of the app itself (src/api), not the ones of Strapi or plugins.
  const getApiContentTypes = () =>
    Object.values(strapi.contentTypes).filter((contentType) =>
      contentType.uid.startsWith('api::')
    );

  const getLocaleCodes = async () => {
    const locales = await strapi.plugin('i18n').service('locales').find();
    return locales.map((locale) => locale.code).sort();
  };

  const resolveLocales = async (locale) => {
    const all = await getLocaleCodes();
    if (locale === undefined) {
      return all;
    }
    if (all.includes(locale) === false) {
      throw new errors.ValidationError(
        `Unknown locale "${locale}". This project has: ${all.join(', ')}.`
      );
    }
    return [locale];
  };

  // With Draft & Publish, every document has a draft row, and a second row once it is
  // published. Counting draft rows counts documents. Without Draft & Publish, every row
  // is a document.
  const documentWhere = (contentType, locale) => {
    const where = {};
    if (hasDraftAndPublish(contentType)) {
      where.publishedAt = { $null: true };
    }
    if (locale !== null && isLocalized(contentType)) {
      where.locale = locale;
    }
    return where;
  };

  return {
    async getContentOverview({ locale } = {}) {
      const locales = await resolveLocales(locale);
      const contentTypes = [];

      for (const contentType of getApiContentTypes()) {
        const localized = isLocalized(contentType);
        const draftAndPublish = hasDraftAndPublish(contentType);
        const query = strapi.db.query(contentType.uid);
        const counts = [];

        for (const code of localized ? locales : [null]) {
          const total = await query.count({
            where: documentWhere(contentType, code),
          });
          let published = total;
          if (draftAndPublish) {
            const where = { publishedAt: { $notNull: true } };
            if (code !== null) {
              where.locale = code;
            }
            published = await query.count({ where });
          }
          counts.push({
            locale: code,
            total,
            published,
            unpublished: total - published,
          });
        }

        contentTypes.push({
          uid: contentType.uid,
          displayName: contentType.info.displayName,
          kind: contentType.kind,
          localized,
          draftAndPublish,
          counts,
        });
      }

      return { locales, contentTypes };
    },

    async findSeoGaps({ locale, limit = 25 } = {}) {
      const locales = await resolveLocales(locale);
      const seoContentTypes = getApiContentTypes().filter(
        (contentType) => contentType.attributes.seo?.component === SEO_COMPONENT
      );

      const entries = [];
      let checked = 0;

      for (const contentType of seoContentTypes) {
        const labelField = getLabelField(contentType);
        const rows = [];

        for (const code of isLocalized(contentType) ? locales : [null]) {
          const found = await strapi.db.query(contentType.uid).findMany({
            where: documentWhere(contentType, code),
            populate: { seo: { populate: { metaImage: true } } },
          });
          rows.push(...found);
        }

        for (const row of rows) {
          checked += 1;
          const issues = [];
          const seo = row.seo ?? null;

          if (seo === null) {
            issues.push('no_seo');
          } else {
            const metaTitle = seo.metaTitle ?? '';
            const metaDescription = seo.metaDescription ?? '';
            if (metaTitle === '') issues.push('no_meta_title');
            if (metaTitle.length > META_TITLE_MAX_LENGTH)
              issues.push('meta_title_too_long');
            if (metaDescription === '') issues.push('no_meta_description');
            if (
              metaDescription !== '' &&
              metaDescription.length < META_DESCRIPTION_MIN_LENGTH
            ) {
              issues.push('meta_description_too_short');
            }
            if (seo.metaImage === null || seo.metaImage === undefined)
              issues.push('no_meta_image');
          }

          if (issues.length > 0) {
            entries.push({
              contentType: contentType.uid,
              documentId: row.documentId,
              locale: row.locale ?? null,
              label: getLabel(row, labelField),
              issues,
            });
          }
        }
      }

      return {
        checked,
        withGaps: entries.length,
        entries: entries.slice(0, limit),
      };
    },

    async findMissingTranslations({ contentType: uid, limit = 50 } = {}) {
      const locales = await getLocaleCodes();
      const defaultLocale = await strapi
        .plugin('i18n')
        .service('locales')
        .getDefaultLocale();
      let contentTypes = getApiContentTypes().filter(isLocalized);

      if (uid !== undefined) {
        contentTypes = contentTypes.filter(
          (contentType) => contentType.uid === uid
        );
        if (contentTypes.length === 0) {
          throw new errors.ValidationError(
            `"${uid}" is not a localized content type of this project.`
          );
        }
      }

      const entries = [];

      for (const contentType of contentTypes) {
        const labelField = getLabelField(contentType);
        const rows = await strapi.db.query(contentType.uid).findMany({
          where: documentWhere(contentType, null),
          select: [
            'documentId',
            'locale',
            ...(labelField === null ? [] : [labelField]),
          ],
        });

        const byDocument = new Map();
        for (const row of rows) {
          const document = byDocument.get(row.documentId) ?? {
            label: null,
            locales: new Set(),
          };
          document.locales.add(row.locale);
          // Name each entry after its default-locale version when it has one.
          if (document.label === null || row.locale === defaultLocale) {
            document.label = getLabel(row, labelField);
          }
          byDocument.set(row.documentId, document);
        }

        for (const [documentId, document] of byDocument) {
          const missingLocales = locales.filter(
            (code) => document.locales.has(code) === false
          );
          if (missingLocales.length > 0) {
            entries.push({
              contentType: contentType.uid,
              documentId,
              label: document.label,
              locales: [...document.locales].sort(),
              missingLocales,
            });
          }
        }
      }

      return {
        locales,
        withMissing: entries.length,
        entries: entries.slice(0, limit),
      };
    },
  };
};
