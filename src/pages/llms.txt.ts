import type { APIRoute } from 'astro';

const LLMS_TXT = `# Authkestra (v0.16)

> Authkestra is a modular, framework-agnostic authentication and authorization orchestration engine for Rust. It combines an OAuth2/OIDC client, stateless/stateful session orchestrator, passwordless & MFA engine (Passkeys/WebAuthn, TOTP, Magic Links, Email/SMS OTP, Recovery Codes, Re-proof gating), Resource Server (JWT/JWKS/DPoP/mTLS/RFC 9470 step-up), OpenID Connect Provider (OP with RFC 8693 Token Exchange & Device Flow), Model Context Protocol (MCP) tool security (\`authkestra-mcp\`), Device-Bound Signatures (\`authkestra-devsig\`), AWS Cedar Policy Engine (\`authkestra-policy\`), and OpenID Shared Signals / CAEP receiver (\`authkestra-ssf\`) with a typestate builder (\`Authkestra::builder()\`) that tracks session-store and token-manager wiring in \`Engine<S, T>\`.

## Critical Rules for AI Coding Assistants

- **Target Version**: \`authkestra = "0.16"\` (\`0.16.3\`).
- **\`jsonwebtoken 12\` & Fallible HMAC Keys (\`0.16.0+\`)**: \`EngineBuilder::jwt_secret(secret)\` and \`TokenManager::new(secret, issuer)\` return \`Result<..., AuthError>\` because \`jsonwebtoken 12\` rejects empty HMAC keys. Chain \`?\` before \`.build()\`. Direct \`jsonwebtoken\` dependencies (e.g. with \`authkestra-ssf\`) use version \`"12"\`.
- **\`ed25519-dalek 3\` & \`SqlxReplayStore\` (\`0.16.0\` / \`0.16.1\`)**: Workspace uses \`ed25519-dalek 3\` (\`curve25519-dalek 5.1\`) and \`authkestra-store-sqlx\` exposes \`SqlxReplayStore\` behind the \`devsig\` feature.
- **\`ak\` CLI (\`0.16.3\`)**: Install with \`cargo install authkestra-cli\`, then run \`ak init\` (writes \`src/auth.rs\` and \`.env.example\` into an existing crate) or \`ak new <name>\` (scaffolds a runnable project) via a 7-step TUI or flags. \`ak features\` resolves feature rules (\`actix\` -> \`macros\`, \`mcp\` + non-memory -> \`memory\`, \`op\` + SQL -> \`authkestra-store-sqlx\`).
- **RFC-001 Architecture Consolidation**: \`authkestra-core\`, \`authkestra-flow\`, \`authkestra-token\`, and \`authkestra-session\` no longer exist: they were merged into \`authkestra-engine\` (re-exported via \`authkestra::core\` and \`authkestra::store\`).
- **Removed Facade Features**: There is NO \`session\` or \`token\` feature on \`authkestra\` or \`authkestra-engine\`. Session and token machinery are always compiled into \`authkestra-engine\`. Pick a storage backend feature instead: \`memory\`, \`redis\`, \`sql-postgres\`, \`sql-mysql\`, or \`sql-sqlite\`. Use \`webauthn\` (not \`passkeys\`) for passkey support.
- **TLS Backend**: \`rustls-aws-lc-rs\` is enabled by default. If using \`default-features = false\` with \`rustls-no-provider\`, you MUST install a \`rustls::crypto::CryptoProvider\` before constructing any Authkestra client or \`reqwest\` will panic at runtime.
- **Typestate Builder**: \`Authkestra::builder()\` returns \`Engine<S, T>\` where \`S\` (session store) and \`T\` (token manager) start as \`Missing\`. Use the aliases \`AkWebAppEngine\` (sessions), \`AkApiEngine\` (tokens), or \`AkEngine\` (both) in your router state (\`#[derive(AxumState)]\` / \`#[derive(ActixState)]\`).
- **Session Keys & TOTP Replay (\`0.15+\`)**: \`SessionConfig::default()\` generates a fresh CSPRNG 32-byte key per call (use \`SessionConfig::new\` for shared keys across replicas), and \`CredentialStore::claim_totp_step\` provides atomic TOTP replay rejection.
- **Stateless OAuth**: OAuth \`state\` and \`nonce\` live in encrypted cookies, never in the database.
- **No User Table**: Authkestra deliberately has no \`UserStore\` trait. Your application owns user/account records; Authkestra provides traits for protocol state (\`KvStore\`, \`SessionStore\`, \`CredentialStore\`, \`OpStore\`).
- **Re-Proof Gated Enrolment**: \`TotpAuthMethod::register_totp\`, \`WebAuthnAuthMethod::start_register\`, and \`RecoveryCodeAuthMethod::generate\` require \`(&Identity, &ReproofRequirement, ...)\` rather than a bare \`user_id: &str\` to prevent confused-deputy and stale-session escalation attacks.
- **Production Cedar Policy Wiring (\`policy\`)**: \`CedarPolicyEngine\` (\`authkestra-policy\`) evaluates declarative AWS Cedar policies. The engine does zero I/O and fetches entities through \`ResourceLoader\`. An erroring forbid policy fails closed with \`PolicyError::UnreliableDecision\`. Wired into \`authkestra-resource\` (\`PolicyGuard\` with \`User::"{provider}:{external_id}"\` principals), \`authkestra-axum\`/\`authkestra-actix\` (\`AuthPolicyGuard\`), and \`authkestra-mcp\`.
- **Production Shared Signals / CAEP Wiring (\`ssf\`)**: \`PushReceiver\` (\`authkestra-ssf\`) ingests RFC 8417 Security Event Tokens and OpenID CAEP events. Mount push endpoints via \`ssf_axum_router\` / \`ssf_actix_scope\` (\`POST /.well-known/ssf/events\` and \`POST /ssf/events\`). \`SessionRevocationHandler\` automatically revokes matching sessions in \`SessionStore\` upon receiving \`SessionRevoked\` or \`CredentialChange\` events.

## Full Documentation Corpus

- [Complete Single-File Documentation (llms-full.txt)](https://docs.authkestra.com/llms-full.txt): Full Markdown documentation and code examples for all Authkestra crates and flows.
- [Official Agent Skills Pack](https://github.com/Authkestra/skills): Install via \`/plugin marketplace add Authkestra/skills\`.

## Getting Started & Core Concepts

- [Introduction](https://docs.authkestra.com/): Overview of the embedded Rust identity engine.
- [Architecture](https://docs.authkestra.com/concepts/architecture/): The three-layer design (Engine, Extensions, Adapters).
- [Protocol Roadmap](https://docs.authkestra.com/concepts/roadmap/): Shipped \`v0.17\` primitives and five-year protocol track (post-quantum crypto-agility, GNAP, verifiable credentials, continuous trust, and live-tested legacy migration).
- [Typestate Builder Pattern](https://docs.authkestra.com/concepts/typestate-builder/): Compile-time session-store and token-manager wiring with \`Engine<S, T>\`, \`AkWebAppEngine\`, \`AkApiEngine\`, and \`AkEngine\`.
- [Quickstart](https://docs.authkestra.com/guides/quickstart/): Working GitHub OAuth2 login in Axum and Actix-web.
- [Framework Integration](https://docs.authkestra.com/guides/framework-integration/): \`AuthSession\`, \`AuthToken\`, \`AxumExt\`, \`AxumStatelessExt\`, \`ActixExt\`, and \`ActixStatelessExt\`.
- [Wired Endpoints](https://docs.authkestra.com/guides/wired-endpoints/): Automatic vs. manual route wiring for \`/auth/login/{provider}\`, \`/auth/callback/{provider}\`, and \`/auth/logout\`.
- [CLI (ak)](https://docs.authkestra.com/guides/cli/): Interactive scaffolder (\`ak init\`, \`ak new\`, \`ak add\`, \`ak features\`).
- [Upgrading to v0.16](https://docs.authkestra.com/guides/upgrading/): Breaking changes through \`v0.16.3\` (\`jsonwebtoken 12\`, fallible \`jwt_secret\`, \`ed25519-dalek 3\`, \`SqlxReplayStore\`, \`ak\` CLI).
- [FAQ & Security Posture](https://docs.authkestra.com/concepts/faq/): Cryptographic dependencies, pre-1.0 posture, MCP error codes, and architectural fit.
- [MCP Servers & Agent Auth](https://docs.authkestra.com/guides/ai-agents/): Securing AI agents & MCP servers with \`authkestra-mcp\` (\`McpRouter\`, \`McpSecurityTier\`, RFC 8785 JCS parameter-bound step-up approval, and AES-256-GCM \`EncryptedKvTokenVault\`).
- [AI Coding Tools (llms.txt & Skills)](https://docs.authkestra.com/guides/ai-coding-tools/): Using \`llms.txt\`, \`llms-full.txt\`, and the 11-skill \`Authkestra/skills\` pack (\`v0.16.3\`).

## Authentication Flows

- [Stateless OAuth2](https://docs.authkestra.com/providers/oauth2/): Encrypted-cookie OAuth2 with JWT issuance (\`AxumStatelessExt\`).
- [OIDC Client](https://docs.authkestra.com/providers/oidc/): Background-cached OIDC discovery (\`OidcProvider::discover\`).
- [Client Credentials](https://docs.authkestra.com/providers/client-credentials/): Machine-to-machine OAuth2 and \`private_key_jwt\` (RFC 7523).
- [Device Flow](https://docs.authkestra.com/providers/device-flow/): RFC 8628 Device Authorization Grant for CLIs and headless agents.
- [Passkeys (WebAuthn)](https://docs.authkestra.com/providers/passkeys/): \`WebAuthnAuthMethod\`, \`ReproofRequirement\`, \`PasskeyEnrolment\`, and stable UUIDv5 user handles.
- [TOTP (Authenticator Apps)](https://docs.authkestra.com/providers/totp/): RFC 6238 TOTP enrolment and step-up MFA challenges with replay tracking.
- [Magic Link](https://docs.authkestra.com/providers/magic-link/): Single-use email magic links (\`MagicLinkAuthMethod\`) with \`AtomicConsume\`.
- [Email/SMS One-Time Codes](https://docs.authkestra.com/providers/otp/): Short numeric one-time codes (\`OtpAuthMethod\`) with per-challenge attempt budgets (\`AtomicDecrement\`).
- [Recovery Codes](https://docs.authkestra.com/providers/recovery-codes/): Single-use backup authenticators (\`RecoveryCodeAuthMethod\`) with SHA-256 hashing and \`ReproofRequirement\`.
- [Re-Proof Gating](https://docs.authkestra.com/providers/reproof-gating/): \`ReproofRequirement\` freshness and step-up checks on Passkey, TOTP, and Recovery Code enrolment.
- [Bot Protection (CAPTCHA)](https://docs.authkestra.com/providers/bot-protection/): Fail-closed Cloudflare Turnstile and hCaptcha verification.
- [Device Signatures](https://docs.authkestra.com/providers/device-signatures/): Per-request proof-of-possession (\`X-Signature\` + \`X-Attestation\`) with body digest hashing (\`bdh\`) via \`authkestra-devsig\`.

## Building Servers & Policy

- [Resource Server (API)](https://docs.authkestra.com/advanced/resource-server/): \`Guard\`, \`JwtStrategy\`, multi-issuer JWKS, DPoP (RFC 9449), and mTLS (RFC 8705).
- [OpenID Provider (OP)](https://docs.authkestra.com/advanced/op-server/): Full OIDC Provider (\`authkestra-op\`), \`OpStore\`, RFC 8693 Token Exchange, Device Code grant, and attestation issuance.
- [Device Attestation](https://docs.authkestra.com/guides/device-attestation/): Enrolling and re-issuing hardware/service keys against \`authkestra-op\`.
- [Policy Engine (Cedar)](https://docs.authkestra.com/advanced/policy-engine/): Declarative authorization with AWS Cedar (\`authkestra-policy\` / \`CedarPolicyEngine\`) wired into Axum/Actix (\`PolicyGuard\`), resource servers, and MCP tool execution.
- [Continuous Access Evaluation (SSF/CAEP)](https://docs.authkestra.com/advanced/continuous-access-evaluation/): OpenID CAEP / RFC 8417 Security Event Token push receiver (\`authkestra-ssf\`) wired to \`POST /.well-known/ssf/events\` and \`POST /ssf/events\` with automated \`SessionRevocationHandler\`.
- [Instrumentation & Tracing](https://docs.authkestra.com/advanced/instrumentation/): Production observability with \`tracing\`.

## Data & Storage

- [Storage Overview](https://docs.authkestra.com/storage/overview/): Database-agnostic trait architecture.
- [KV Stores](https://docs.authkestra.com/storage/kv-store/): \`MemoryStore\` and \`RedisStore\`.
- [SQL Stores](https://docs.authkestra.com/storage/sql-store/): SQLx stores for credentials (\`SqlxCredentialStore\`), device-signature replay state (\`SqlxReplayStore\`), and OpenID Provider entities (\`SqlxOpStore\`).
- [Implementing Custom Stores](https://docs.authkestra.com/storage/implementing-stores/): Implementing \`KvStore\`, \`AtomicConsume\`, \`AtomicDecrement\`, and \`IndexedKvStore\` without TOCTOU races.
`;

export const GET: APIRoute = async () => {
	return new Response(LLMS_TXT, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
		},
	});
};
