# Use LaunchPad with an AI agent (Strapi MCP)

LaunchPad comes with Strapi's [MCP server](https://docs.strapi.io/cms/features/strapi-mcp-server) set up, but turned off. Once you turn it on, an AI client such as Claude Code or Cursor connects to it at `/mcp` with an admin token. The client can then read and write LaunchPad's content with the same permissions as the token.

This guide shows:

1. How to connect Claude Code or Cursor to LaunchPad.
2. What the `launchpad-insights` plugin adds: 3 MCP tools that answer questions about LaunchPad's content, and an admin page that shows the same answers.
3. A short agent session: add a content type, fill it with content through MCP, and fix missing SEO.

## What the agent can use

Strapi creates tools for every content type. For articles, they are `list_article`, `get_article`, `create_article`, `update_article`, `delete_article`, `publish_article`, `unpublish_article` and `discard_article_draft`. Single types such as `global` get `get_`, `write_` and `delete_` tools, plus the publish tools when Draft & Publish is on. Strapi also adds 10 Media Library tools.

The local plugin in [`strapi/src/plugins/launchpad-insights`](./strapi/src/plugins/launchpad-insights) adds 3 more:

| Tool                        | What it answers                                                                                                     |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `get_content_overview`      | How many entries each content type has, per locale, and how many are published.                                     |
| `find_seo_gaps`             | Which articles and pages have no SEO component, no meta title or description, a title that's too long, or no image. |
| `find_missing_translations` | Which entries exist in one locale but not in another.                                                               |

A token only sees the plugin's tools if it has the **Plugins → LaunchPad Insights → Read content insights** permission.

## The LaunchPad Insights admin page

The plugin also adds **LaunchPad Insights** to the admin menu. The page shows what the 3 tools return, so you can see in the admin what an agent sees through MCP:

- 4 totals: entries, drafts, SEO gaps and missing translations.
- The content overview, per content type and locale (`get_content_overview`).
- The SEO gaps, with what is missing for each entry (`find_seo_gaps`).
- The entries missing a translation (`find_missing_translations`).

Each entry links to the Content Manager in the right locale. A locale menu filters the overview and the SEO gaps. The page needs the same **Read content insights** permission as the tools.

A good way to demo it: open the page, ask the agent to fix the missing SEO, then reload the page and watch the SEO gaps go down.

## 1. Run LaunchPad

Follow the README: `yarn setup` and `yarn seed`. Then turn on the MCP server: in `strapi/.env`, set `MCP_ENABLED=true`. Run `yarn dev`. The Strapi log shows `[MCP] Server available at /mcp`.

The MCP server is off by default, so a LaunchPad instance only answers at `/mcp` when someone turns it on.

## 2. Create an admin token

1. Open http://localhost:1337/admin and log in.
2. Go to **Settings → Administration panel → Admin Tokens** and create a token.
3. Give it the permissions the agent needs: the content types it may read and write, and **Read content insights** for the plugin's tools.
4. Copy the token. Strapi shows it only once.

The token can never do more than the admin who created it.

## 3. Connect your AI client

**Claude Code:**

```sh
claude mcp add strapi-launchpad --transport http http://localhost:1337/mcp \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

**Cursor** (`.cursor/mcp.json`):

```json
{
  "mcpServers": {
    "strapi-launchpad": {
      "url": "http://localhost:1337/mcp",
      "headers": {
        "Authorization": "Bearer YOUR_ADMIN_TOKEN"
      }
    }
  }
}
```

For other clients, see [Strapi's MCP docs](https://docs.strapi.io/cms/features/strapi-mcp-server).

## 4. Try it: an agent session

Run Claude Code from the root of the LaunchPad repository, so the agent can read and write the project files.

**Ask about the content.** _"What content does LaunchPad have, and what is missing a French translation?"_

The agent calls `get_content_overview` and `find_missing_translations`. On freshly seeded data, the answers are:

- In English: 3 articles (2 published, 1 draft), 4 pages, 5 products, 7 FAQs and 7 testimonials.
- Every type has the same entries in French, except the testimonials: the 7 testimonials exist only in English.

**Add a content type.** _"Add a Case Study collection type with a title, slug, customer name, summary, body and the shared SEO component. Localize it like the articles."_

The agent writes the files in `strapi/src/api/case-study/`, and Strapi restarts. MCP can't change the schema: content types are code, so the agent writes them as files.

**Give the token access to the new type.** A token doesn't get permissions for content types created after it. Edit the token in **Settings → Administration panel → Admin Tokens** and add the Case Study permissions. The `create_case-study` tool and the other Case Study tools then appear.

**Create content.** _"Create two case studies from these notes, as drafts, with a slug for each: …"_

The agent calls `create_case-study`. Set the slug in the prompt or let the agent write it: the create tool doesn't fill it in from the title.

**Fix SEO.** _"Which articles are missing SEO? Write a meta title and description for each, from the article, use the article's image as the meta image, and save them as drafts."_

The agent calls `find_seo_gaps`. On freshly seeded data, it finds the 3 articles, in both locales, with no SEO component. Then it calls `get_article` and `update_article` for each one. The update tool needs the article's required fields again (`title`, `description` and `slug`), so the agent reads the article first.

`find_seo_gaps` also counts a missing meta image as a gap. The MCP server can't upload files, but `get_article` returns the article's image with its `id`. The agent passes that `id` as `seo.metaImage`, and the entry leaves the SEO gaps list.

**Review and publish.** Open the admin, check the drafts, and publish them yourself.

## What the MCP server can't do

From [Strapi's MCP docs](https://docs.strapi.io/cms/features/strapi-mcp-server):

- It can't upload files to the Media Library. An entry can still use a file that is already there, by its `id`.
- The list and get tools return each relation as a document ID and a locale, without the related entry's fields.
- The tool schemas don't describe what's inside a dynamic zone. LaunchPad builds its pages from dynamic zones, so it's best to let the agent edit flat content: articles, products, FAQs, testimonials and new types like Case Study.

## How the plugin registers its tools

The plugin follows the [Extend the MCP server](https://docs.strapi.io/cms/plugins-development/extend-mcp-server) guide:

- `server/register.js` registers the tools in the `register()` phase, before the MCP server starts.
- `server/bootstrap.js` registers the `plugin::launchpad-insights.read` permission. Every tool requires it.
- `server/services/insights.js` runs the queries. Each tool in `server/mcp/tools/` is a thin wrapper around the service.
- `server/routes/index.js` and `server/controllers/insights.js` give the admin page 3 routes that call the same service. They require the same permission.
- `admin/src/index.jsx` adds the menu link, and `admin/src/pages/InsightsPage.jsx` is the page.
- `get_content_overview` passes its definition straight to `strapi.ai.mcp.registerTool()`. The other two use `ai.mcp.defineTool()` from `@strapi/strapi`, then `registerTool()`.

The plugin is plain JavaScript, so its server code needs no build step. Strapi bundles the admin page with the rest of the admin panel. Strapi loads it from `strapi/src/plugins/launchpad-insights` in development and in production.
