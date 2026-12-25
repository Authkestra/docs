// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

// https://astro.build/config
export default defineConfig({
	site: 'https://docs.authkestra.com',

	integrations: [
		starlight({
			title: 'Authkestra',
			/*
			  The mark sits beside the title rather than replacing it: at the 24px
			  Starlight renders it, an A on its own is not a name. `replacesTitle`
			  would also drop the only text label in the header.

			  It is the explicit-ink copy, not the `currentColor` one: Starlight
			  emits the logo as an `<img>`, and `currentColor` inside an `<img>`
			  resolves to black — which on this ground is an invisible mark.
			*/
			logo: { src: './src/assets/logo.svg' },
			head: [
				{ tag: 'link', attrs: { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' } },
			],
			social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/Authkestra/authkestra' }],
			customCss: [
				'./src/styles/custom.css',
			],
			sidebar: [
				{
					label: 'Start Here',
					collapsed: false,
					items: [
						{ label: 'Introduction', slug: 'index' },
						{ label: 'CLI (ak)', slug: 'guides/cli', badge: { text: 'New', variant: 'tip' } },
						{ label: 'Quickstart', slug: 'guides/quickstart' },
						{ label: 'Architecture', slug: 'concepts/architecture' },
						{ label: 'Protocol Roadmap', slug: 'concepts/roadmap' },
						{ label: 'Typestate Builder', slug: 'concepts/typestate-builder' },
						{ label: 'Framework Integration', slug: 'guides/framework-integration' },
						{ label: 'Wired Endpoints', slug: 'guides/wired-endpoints' },
					],
				},
				{
					label: 'Sign-in & MFA',
					collapsed: true,
					items: [
						{
							label: 'OAuth2 & OIDC',
							collapsed: false,
							items: [
								{ label: 'Stateless OAuth2', slug: 'providers/oauth2' },
								{ label: 'OIDC Client', slug: 'providers/oidc' },
								{ label: 'Client Credentials', slug: 'providers/client-credentials' },
								{ label: 'Device Flow', slug: 'providers/device-flow' },
							],
						},
						{
							label: 'Passwordless & MFA',
							collapsed: false,
							items: [
								{ label: 'Passkeys (WebAuthn)', slug: 'providers/passkeys' },
								{ label: 'TOTP (Authenticator Apps)', slug: 'providers/totp' },
								{ label: 'Magic Link', slug: 'providers/magic-link' },
								{ label: 'Email/SMS One-Time Codes', slug: 'providers/otp' },
								{ label: 'Recovery Codes', slug: 'providers/recovery-codes' },
								{ label: 'Re-Proof Gating', slug: 'providers/reproof-gating' },
							],
						},
						{
							label: 'Hardening',
							collapsed: true,
							items: [
								{ label: 'Bot Protection (CAPTCHA)', slug: 'providers/bot-protection' },
							],
						},
					],
				},
				{
					label: 'Servers, Agents & Policy',
					collapsed: true,
					items: [
						{ label: 'MCP Servers & Agent Auth', slug: 'guides/ai-agents' },
						{ label: 'Resource Server (API)', slug: 'advanced/resource-server' },
						{ label: 'OpenID Provider (OP)', slug: 'advanced/op-server' },
						{ label: 'Policy Engine (Cedar)', slug: 'advanced/policy-engine' },
						{ label: 'Continuous Access Evaluation', slug: 'advanced/continuous-access-evaluation' },
						{ label: 'Device Signatures', slug: 'providers/device-signatures' },
						{ label: 'Device Attestation', slug: 'guides/device-attestation' },
					],
				},
				{
					label: 'Storage & Operations',
					collapsed: true,
					items: [
						{ label: 'Storage Overview', slug: 'storage/overview' },
						{ label: 'KV Stores', slug: 'storage/kv-store' },
						{ label: 'SQL Stores', slug: 'storage/sql-store' },
						{ label: 'Implementing Custom Stores', slug: 'storage/implementing-stores' },
						{ label: 'Instrumentation & Tracing', slug: 'advanced/instrumentation' },
					],
				},
				{
					label: 'Reference & Tools',
					collapsed: true,
					items: [
						{ label: 'FAQ & Security Posture', slug: 'concepts/faq' },
						{ label: 'Upgrading to v0.16', slug: 'guides/upgrading' },
						{ label: 'AI Coding Tools (llms.txt & Skills)', slug: 'guides/ai-coding-tools' },
						{
							label: 'Authkestra Vault (akv)',
							link: 'https://akv.authkestra.com',
							attrs: { target: '_blank', rel: 'noreferrer' },
						},
					],
				},
			],
		}),
	],
});
