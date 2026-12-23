import {
  Badge,
  Box,
  EmptyStateLayout,
  Flex,
  SingleSelect,
  SingleSelectOption,
  Table,
  Tbody,
  Td,
  Th,
  Thead,
  Tr,
  Typography,
} from '@strapi/design-system';
import { Layouts, Page, useFetchClient } from '@strapi/strapi/admin';
import { useEffect, useMemo, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';

// This page shows what the plugin's 3 MCP tools return. The admin routes and the
// tools call the same service, so a person sees what an AI agent sees.

const ALL_LOCALES = 'all';

const ISSUE_LABELS = {
  no_seo: 'No SEO component',
  no_meta_title: 'No meta title',
  meta_title_too_long: 'Meta title over 60 characters',
  no_meta_description: 'No meta description',
  meta_description_too_short: 'Meta description under 50 characters',
  no_meta_image: 'No meta image',
};

// Link to the entry in the Content Manager, in the right locale.
const editPath = (kind, uid, documentId, locale) => {
  const query = locale ? `?plugins[i18n][locale]=${locale}` : '';
  if (kind === 'singleType') {
    return `/content-manager/single-types/${uid}${query}`;
  }
  return `/content-manager/collection-types/${uid}/${documentId}${query}`;
};

function StatCard({ label, value, description }) {
  return (
    <Box
      background="neutral0"
      padding={5}
      hasRadius
      shadow="tableShadow"
      flex="1"
      minWidth="200px"
    >
      <Flex direction="column" alignItems="flex-start" gap={1}>
        <Typography variant="sigma" textColor="neutral600">
          {label}
        </Typography>
        <Typography variant="alpha">{value}</Typography>
        <Typography variant="pi" textColor="neutral600">
          {description}
        </Typography>
      </Flex>
    </Box>
  );
}

function Section({ title, tool, description, children }) {
  return (
    <Box background="neutral0" padding={6} hasRadius shadow="tableShadow">
      <Flex direction="column" alignItems="stretch" gap={4}>
        <Flex direction="column" alignItems="flex-start" gap={1}>
          <Flex gap={2}>
            <Typography variant="delta" tag="h2">
              {title}
            </Typography>
            <Badge>MCP tool: {tool}</Badge>
          </Flex>
          <Typography variant="omega" textColor="neutral600">
            {description}
          </Typography>
        </Flex>
        {children}
      </Flex>
    </Box>
  );
}

function EntryLink({ to, children }) {
  return (
    <RouterLink to={to} style={{ textDecoration: 'none' }}>
      <Typography textColor="primary600">{children}</Typography>
    </RouterLink>
  );
}

const InsightsPage = () => {
  const { get } = useFetchClient();
  const [locale, setLocale] = useState(ALL_LOCALES);
  const [state, setState] = useState({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    const params = locale === ALL_LOCALES ? {} : { locale };

    setState((previous) =>
      previous.status === 'ready' ? previous : { status: 'loading' }
    );

    Promise.all([
      get('/launchpad-insights/overview', { params }),
      get('/launchpad-insights/seo-gaps', { params }),
      get('/launchpad-insights/missing-translations'),
    ])
      .then(([overview, seoGaps, translations]) => {
        if (!cancelled) {
          setState({
            status: 'ready',
            overview: overview.data,
            seoGaps: seoGaps.data,
            translations: translations.data,
          });
        }
      })
      .catch(() => {
        if (!cancelled) setState({ status: 'error' });
      });

    return () => {
      cancelled = true;
    };
  }, [get, locale]);

  const kinds = useMemo(() => {
    const map = {};
    for (const contentType of state.overview?.contentTypes ?? []) {
      map[contentType.uid] = {
        kind: contentType.kind,
        displayName: contentType.displayName,
      };
    }
    return map;
  }, [state.overview]);

  if (state.status === 'loading') return <Page.Loading />;
  if (state.status === 'error') return <Page.Error />;

  const { overview, seoGaps, translations } = state;
  const rows = overview.contentTypes.flatMap((contentType) =>
    contentType.counts.map((count) => ({ ...contentType, ...count }))
  );
  const totals = rows.reduce(
    (sum, row) => ({
      total: sum.total + row.total,
      unpublished: sum.unpublished + row.unpublished,
    }),
    { total: 0, unpublished: 0 }
  );
  const typeName = (uid) => kinds[uid]?.displayName ?? uid;

  return (
    <Page.Main>
      <Page.Title>LaunchPad Insights</Page.Title>
      <Layouts.Header
        title="LaunchPad Insights"
        subtitle="What LaunchPad has, what is missing SEO and what is missing a translation. AI agents get the same answers from this plugin's MCP tools at /mcp."
      />
      <Layouts.Action
        endActions={
          <Box minWidth="200px">
            <SingleSelect
              aria-label="Locale"
              value={locale}
              onChange={(value) => setLocale(String(value))}
            >
              <SingleSelectOption value={ALL_LOCALES}>
                All locales
              </SingleSelectOption>
              {translations.locales.map((code) => (
                <SingleSelectOption key={code} value={code}>
                  {code}
                </SingleSelectOption>
              ))}
            </SingleSelect>
          </Box>
        }
      />
      <Layouts.Content>
        <Flex direction="column" alignItems="stretch" gap={6}>
          <Flex gap={4} wrap="wrap" alignItems="stretch">
            <StatCard
              label="Entries"
              value={totals.total}
              description={`Across ${overview.contentTypes.length} content types`}
            />
            <StatCard
              label="Drafts"
              value={totals.unpublished}
              description="Entries that are not published"
            />
            <StatCard
              label="SEO gaps"
              value={seoGaps.withGaps}
              description={`Of ${seoGaps.checked} entries with an SEO field`}
            />
            <StatCard
              label="Missing translations"
              value={translations.withMissing}
              description={`Locales: ${translations.locales.join(', ')}`}
            />
          </Flex>

          <Section
            title="Content overview"
            tool="get_content_overview"
            description="How many entries each content type has, and how many are published."
          >
            <Table colCount={5} rowCount={rows.length + 1}>
              <Thead>
                <Tr>
                  <Th>
                    <Typography variant="sigma">Content type</Typography>
                  </Th>
                  <Th>
                    <Typography variant="sigma">Locale</Typography>
                  </Th>
                  <Th>
                    <Typography variant="sigma">Entries</Typography>
                  </Th>
                  <Th>
                    <Typography variant="sigma">Published</Typography>
                  </Th>
                  <Th>
                    <Typography variant="sigma">Drafts</Typography>
                  </Th>
                </Tr>
              </Thead>
              <Tbody>
                {rows.map((row) => (
                  <Tr key={`${row.uid}-${row.locale}`}>
                    <Td>
                      <Typography>{row.displayName}</Typography>
                    </Td>
                    <Td>
                      <Typography textColor="neutral600">
                        {row.locale ?? 'not localized'}
                      </Typography>
                    </Td>
                    <Td>
                      <Typography>{row.total}</Typography>
                    </Td>
                    <Td>
                      <Typography>{row.published}</Typography>
                    </Td>
                    <Td>
                      <Typography>{row.unpublished}</Typography>
                    </Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          </Section>

          <Section
            title="SEO gaps"
            tool="find_seo_gaps"
            description="Entries with an SEO field that is empty or incomplete. Open an entry to fix it."
          >
            {seoGaps.entries.length === 0 ? (
              <EmptyStateLayout content="No SEO gaps in this locale." />
            ) : (
              <Table colCount={4} rowCount={seoGaps.entries.length + 1}>
                <Thead>
                  <Tr>
                    <Th>
                      <Typography variant="sigma">Entry</Typography>
                    </Th>
                    <Th>
                      <Typography variant="sigma">Content type</Typography>
                    </Th>
                    <Th>
                      <Typography variant="sigma">Locale</Typography>
                    </Th>
                    <Th>
                      <Typography variant="sigma">What is missing</Typography>
                    </Th>
                  </Tr>
                </Thead>
                <Tbody>
                  {seoGaps.entries.map((entry) => (
                    <Tr key={`${entry.documentId}-${entry.locale}`}>
                      <Td>
                        <EntryLink
                          to={editPath(
                            kinds[entry.contentType]?.kind,
                            entry.contentType,
                            entry.documentId,
                            entry.locale
                          )}
                        >
                          {entry.label}
                        </EntryLink>
                      </Td>
                      <Td>
                        <Typography>{typeName(entry.contentType)}</Typography>
                      </Td>
                      <Td>
                        <Typography textColor="neutral600">
                          {entry.locale ?? 'not localized'}
                        </Typography>
                      </Td>
                      <Td>
                        <Flex gap={1} wrap="wrap">
                          {entry.issues.map((issue) => (
                            <Badge key={issue}>
                              {ISSUE_LABELS[issue] ?? issue}
                            </Badge>
                          ))}
                        </Flex>
                      </Td>
                    </Tr>
                  ))}
                </Tbody>
              </Table>
            )}
          </Section>

          <Section
            title="Missing translations"
            tool="find_missing_translations"
            description="Entries that exist in some locales but not in all of them."
          >
            {translations.entries.length === 0 ? (
              <EmptyStateLayout content="Every entry exists in every locale." />
            ) : (
              <Table colCount={4} rowCount={translations.entries.length + 1}>
                <Thead>
                  <Tr>
                    <Th>
                      <Typography variant="sigma">Entry</Typography>
                    </Th>
                    <Th>
                      <Typography variant="sigma">Content type</Typography>
                    </Th>
                    <Th>
                      <Typography variant="sigma">Exists in</Typography>
                    </Th>
                    <Th>
                      <Typography variant="sigma">Missing in</Typography>
                    </Th>
                  </Tr>
                </Thead>
                <Tbody>
                  {translations.entries.map((entry) => (
                    <Tr key={entry.documentId}>
                      <Td>
                        <EntryLink
                          to={editPath(
                            kinds[entry.contentType]?.kind,
                            entry.contentType,
                            entry.documentId,
                            entry.locales[0]
                          )}
                        >
                          {entry.label}
                        </EntryLink>
                      </Td>
                      <Td>
                        <Typography>{typeName(entry.contentType)}</Typography>
                      </Td>
                      <Td>
                        <Typography>{entry.locales.join(', ')}</Typography>
                      </Td>
                      <Td>
                        <Flex gap={1}>
                          {entry.missingLocales.map((code) => (
                            <Badge key={code}>{code}</Badge>
                          ))}
                        </Flex>
                      </Td>
                    </Tr>
                  ))}
                </Tbody>
              </Table>
            )}
          </Section>
        </Flex>
      </Layouts.Content>
    </Page.Main>
  );
};

export default InsightsPage;
