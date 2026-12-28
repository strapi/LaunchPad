# LaunchPad - Official Strapi Demo

![LaunchPad](./LaunchPad.jpg)

Welcome aboard **LaunchPad**, the official Strapi demo application, where we launch your content into the stratosphere at the speed of _"we-can't-even-measure-it!"_.
This repository contains the following:

- A Strapi project with content-types and data already onboard
- A Next.js client that's primed and ready to fetch the content from Strapi faster than you can say "blast off!"
- Strapi's MCP server, ready to turn on, and a local plugin with MCP tools and an admin page, so AI agents can work with the content

## 🌌 Get started

Strap yourself in! You can get started with this project on your local machine by following the instructions below, or you can [request a private instance on our website](https://strapi.io/demo)

### Prerequisites

- **Node.js** v22.19 to v26 (the versions the Strapi app in `strapi/` supports)
- **Yarn** as your package manager (this project uses Yarn internally for its scripts)

> **Don't have Yarn installed?** You can enable it via Node.js Corepack:
>
> ```sh
> corepack enable
> ```
>
> Or install it globally via npm:
>
> ```sh
> npm install -g yarn
> ```

## 1. Clone and Install

To infinity and beyond! Clone the repo and install root dependencies:

```sh
git clone https://github.com/strapi/launchpad.git
cd launchpad
yarn install
```

## 2. Setup

Run the setup script to install dependencies in both projects (Strapi and Next.js) and copy the environment files:

```sh
yarn setup
```

## 3. Seed the Data

Populate your Strapi instance with demo content:

```sh
yarn seed
```

## 4. Start the Development Servers

LaunchPad ships four frontends against one Strapi backend. Each command
starts Strapi first, waits for it to be ready, then starts that frontend:

```sh
yarn dev             # Strapi + Next.js   (default)
yarn dev:astro       # Strapi + Astro
yarn dev:nuxt        # Strapi + Nuxt
yarn dev:tanstack    # Strapi + TanStack Start
```

| Frontend       | URL                         |
| -------------- | --------------------------- |
| Next.js        | http://localhost:3000       |
| Nuxt           | http://localhost:3001       |
| TanStack Start | http://localhost:3002       |
| Astro          | http://localhost:4321       |
| Strapi admin   | http://localhost:1337/admin |

Visit http://localhost:1337/admin to create your first Strapi user, then
open whichever frontend you started. You're now a spacefaring content master!

### Preview mode

The Strapi admin's Preview button opens one frontend at a time, because
Strapi's preview handler returns a single URL. Choose which:

```sh
yarn use nuxt        # Preview button now opens Nuxt
yarn use             # show the current target
```

`yarn dev:<framework>` sets this for you. Strapi reads the value at
startup, so switching while it is running requires a restart — `yarn use`
warns you when that is the case.

### Checking your environment

```sh
yarn check:env
```

Verifies that `PREVIEW_SECRET` matches between `strapi/.env` and every
frontend. A mismatch is the usual cause of preview coming back 401.

## 5. Connect an AI agent (MCP)

LaunchPad comes with Strapi's [MCP server](https://docs.strapi.io/cms/features/strapi-mcp-server) set up, but turned off. Once you turn it on, AI clients such as Claude Code and Cursor connect to it at http://localhost:1337/mcp with an admin token. The agent can then read, create, update and publish LaunchPad's content, within the permissions of its token.

LaunchPad also has a local plugin, **LaunchPad Insights**, in [`strapi/src/plugins/launchpad-insights`](./strapi/src/plugins/launchpad-insights). It adds 2 things:

- 3 MCP tools that answer questions about LaunchPad's content:

  | Tool                        | What it answers                                                                 |
  | --------------------------- | ------------------------------------------------------------------------------- |
  | `get_content_overview`      | How many entries each content type has, per locale, and how many are published. |
  | `find_seo_gaps`             | Which entries are missing SEO: a meta title, a meta description or an image.    |
  | `find_missing_translations` | Which entries exist in one locale but not in another.                           |

- A **LaunchPad Insights** page in the admin menu. It shows the same results as the 3 tools, with a link to each entry in the Content Manager.

To connect an agent:

1. In `strapi/.env`, set `MCP_ENABLED=true`.
2. Start Strapi (step 4). The log shows `[MCP] Server available at /mcp`. Sign in to the admin at http://localhost:1337/admin.
3. Go to **Settings → Administration panel → Admin Tokens** and create a token. Give it the content permissions the agent needs, and **Plugins → LaunchPad Insights → Read content insights** for the plugin's tools.
4. Add the server to your AI client. For Claude Code, run this with your token:

   ```sh
   claude mcp add strapi-launchpad --transport http http://localhost:1337/mcp -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
   ```

5. Ask the agent something, for example: "Which LaunchPad articles are missing SEO? Write a meta title and a meta description for the English ones, use each article's image as the meta image, and save them as drafts."

Open **LaunchPad Insights** in the admin before and after you ask: on the seeded data, the SEO gaps go down from 6 to 3.

The MCP server is off by default, so a LaunchPad instance only answers at `/mcp` when someone turns it on. [MCP.md](./MCP.md) has the Cursor setup, a longer agent session and what the MCP server can't do.

## Features Overview ✨

### User

<br />

- **An intuitive, minimal editor** The editor allows you to pull in dynamic blocks of content. It’s 100% open-source, and it’s fully extensible.<br />
- **Media Library** Upload images, video or any files and crop and optimize their sizes, without quality loss.<br />
- **Flexible content management** Build any type of category, section, format or flow to adapt to your needs. <br />
- **Sort and Filter** Built-in sorting and filtering: you can manage thousands of entries without effort.<br />
- **User-friendly interface** The most user-friendly open-source interface on the market.<br />
- **SEO optimized** Easily manage your SEO metadata with a repeatable field and use our Media Library to add captions, notes, and custom filenames to optimize the SEO of media assets.<br /><br />

### Global

<br />

- [Customizable API](https://strapi.io/features/customizable-api): Automatically build out the schema, models, controllers for your API from the editor. Get REST or GraphQL API out of the box without writing a single line of code.<br />
- [Media Library](https://strapi.io/features/media-library): The media library allows you to store your images, videos and files in your Strapi admin panel with many ways to visualize and manage them.<br />
- [Role-Based Access Control (RBAC)](https://strapi.io/features/custom-roles-and-permissions): Role-Based Access Control is a feature available in the Administration Panel settings that let your team members have access rights only to the information they need.<br />
- [Internationalization (i18n)](https://strapi.io/features/internationalization): Internationalization (i18n) lets you create many content versions, also called locales, in different languages and for different countries.<br />
- [Audit Logs](https://strapi.io/blog/reasons-and-best-practices-for-using-audit-logs-in-your-application): The Audit Logs section provides a searchable and filterable display of all activities performed by users of the Strapi application<br />
- [Data transfer](https://strapi.io/blog/importing-exporting-and-transferring-data-with-the-strapi-cli): Streams your data from one Strapi instance to another Strapi instance.<br />
- [MCP server](https://docs.strapi.io/cms/features/strapi-mcp-server): AI clients such as Claude Code and Cursor connect to Strapi with an admin token, then read and write content within the token's permissions.<br />
- [Review Worfklows](https://docs.strapi.io/user-docs/settings/review-workflows): Create and manage any desired review stages for your content, enabling your team to collaborate in the content creation flow from draft to publication. <br />

## Resources

[Docs](https://docs.strapi.io) • [Discord](https://discord.strapi.io) • [YouTube](https://www.youtube.com/c/Strapi/featured) • [Strapi Design System](https://design-system.strapi.io/) • [Marketplace](https://market.strapi.io/) • [Cloud Free Trial](https://cloud.strapi.io)

## Customization

- The Strapi application contains a custom population middlewares in every api route.

- The Strapi application contains a postinstall script that will regenerate an uuid for the project in order to get some anonymous usage information concerning this demo. You can disable it by removing the uuid inside the `./strapi/packages.json` file.

- The Strapi application contains a patch for the @strapi/admin package. It is only necessary for the hosted demos since we automatically create the Super Admin users for them when they request this demo on our website.
