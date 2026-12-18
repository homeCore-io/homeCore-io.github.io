import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

const config: Config = {
  title: 'homeCore.io',
  tagline: 'Home automation that runs on your own hardware',

  // Future flags, see https://docusaurus.io/docs/api/docusaurus-config#future
  // The two v4 flags that "v4: true" meant in 3.9. In 3.10 that shortcut
  // also turns on fasterByDefault (needs @docusaurus/faster, which this
  // site does not use), MDX for .md files (the blog's <!-- truncate -->
  // would break) and per-site storage keys (resets saved theme choices).
  future: {
    v4: {
      removeLegacyPostBuildHeadAttribute: true,
      useCssCascadeLayers: true,
    },
  },

  // The production url. This is the custom domain configured in the repo's
  // Pages settings; homeCore-io.github.io 301s here. It has to be the real
  // one or every canonical link, og: tag and sitemap entry points at the
  // redirect rather than the page.
  url: 'https://homecore.io',
  // Set the /<baseUrl>/ pathname under which your site is served
  // For GitHub pages deployment, it is often '/<projectName>/'
  baseUrl: '/',

  // GitHub pages deployment config.
  // If you aren't using GitHub pages, you don't need these.
  organizationName: 'homeCore-io', // Usually your GitHub org/user name.
  projectName: 'homeCore-io.github.io', // Usually your repo name.

  onBrokenLinks: 'throw',

  // Even if you don't use internationalization, you can use this field to set
  // useful metadata like html lang. For example, if your site is Chinese, you
  // may want to replace "en" with "zh-Hans".
  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  presets: [
    [
      'classic',
      {
        docs: {
          sidebarPath: './sidebars.ts',
          // Please change this to your repo.
          // Remove this to remove the "edit this page" links.
          //editUrl:
           // 'https://github.com/facebook/docusaurus/tree/main/packages/create-docusaurus/templates/shared/',
        },
        blog: {
          showReadingTime: true,
          feedOptions: {
            type: ['rss', 'atom'],
            xslt: true,
          },
          // Please change this to your repo.
          // Remove this to remove the "edit this page" links.
          //editUrl:
           // 'https://github.com/facebook/docusaurus/tree/main/packages/create-docusaurus/templates/shared/',
          // Useful options to enforce blogging best practices
          onInlineTags: 'warn',
          onInlineAuthors: 'warn',
          onUntruncatedBlogPosts: 'warn',
        },
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  // The app's type: Figtree for text, IBM Plex Mono for code and numbers.
  stylesheets: [
    {
      href: 'https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@400;500;600&display=swap',
      rel: 'stylesheet',
    },
  ],

  // Search built from the pages at build time; no account, works offline.
  themes: [
    [
      '@easyops-cn/docusaurus-search-local',
      {
        hashed: true,
        indexBlog: true,
        docsRouteBasePath: '/docs',
        highlightSearchTermsOnTargetPage: true,
        searchBarShortcutHint: true,
      },
    ],
  ],

  themeConfig: {
    image: 'img/social-card.png',
    colorMode: {
      respectPrefersColorScheme: true,
    },
    navbar: {
      title: '',
      logo: {
        alt: 'homeCore',
        src: 'img/homecore-wordmark.svg',
        srcDark: 'img/homecore-wordmark-dark.svg',
      },
      items: [
        {
          type: 'docSidebar',
          sidebarId: 'docs',
          position: 'left',
          label: 'Docs',
        },
        {to: '/docs/plugins/overview', label: 'Plugins', position: 'left'},
        {to: '/docs/release-notes', label: 'Release notes', position: 'left'},
        {to: '/blog', label: 'Blog', position: 'left'},
        {
          href: 'https://github.com/homeCore-io/homeCore',
          label: 'GitHub',
          position: 'right',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Docs',
          items: [
            {label: 'Install with Docker', to: '/docs/getting-started/docker'},
            {label: 'The app', to: '/docs/web-ui/overview'},
            {label: 'Automations', to: '/docs/rules/overview'},
            {label: 'Plugins', to: '/docs/plugins/overview'},
          ],
        },
        {
          title: 'Project',
          items: [
            {label: 'Release notes', to: '/docs/release-notes'},
            {label: 'Blog', to: '/blog'},
            {label: 'GitHub', href: 'https://github.com/homeCore-io'},
          ],
        },
        {
          title: 'Build',
          items: [
            {label: 'Write a plugin', to: '/docs/plugins/developing-plugins'},
            {label: 'UI extensions', to: '/docs/web-ui/making-extensions'},
            {label: 'Core development', to: '/docs/development/workspace'},
          ],
        },
      ],
      copyright: `homeCore is open source, MIT or Apache-2.0. © ${new Date().getFullYear()} homeCore.`,
    },
    prism: {
      theme: prismThemes.oneDark,
      darkTheme: prismThemes.oneDark,
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
