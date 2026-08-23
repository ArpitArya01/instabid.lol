// @ts-check
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";

import cloudflare from "@astrojs/cloudflare";

// https://astro.build/config
export default defineConfig({
	site: "https://instabid.lol",
	integrations: [mdx(), sitemap()],
	markdown: {
		// Prism emits token *classes* instead of inline style attributes, which
		// keeps code blocks working under a CSP without 'unsafe-inline' styles.
		syntaxHighlight: "prism",
	},
	experimental: {
		// Emits a hash-based Content-Security-Policy so inline scripts/styles
		// generated at build time are allowed without 'unsafe-inline'.
		// script-src / style-src are managed by Astro.
		csp: {
			directives: [
				"default-src 'self'",
				"img-src 'self' data:",
				"font-src 'self'",
				"connect-src 'self'",
				"form-action 'self'",
				"base-uri 'none'",
				"object-src 'none'",
				"frame-ancestors 'none'",
			],
		},
	},
	adapter: cloudflare({
		platformProxy: {
			enabled: true,
		},
	}),
});
