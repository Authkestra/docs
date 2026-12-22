---
title: FAQ & Security Posture
description: Technical FAQ, v0.16 security posture, cryptographic dependencies, and architectural fit.
---

## Where Authkestra stands (`v0.16`)

Authkestra is currently **v0.16** (pre-1.0), so public APIs can still change before `1.0`. The workspace builds on established Rust cryptographic and policy crates:

- `ring`
- `webauthn-rs`
- `cedar-policy`
- `jsonwebtoken 12`
- `ed25519-dalek 3`

A third-party security audit is planned before `1.0`. See the repository [security policy](https://github.com/Authkestra/authkestra/blob/main/SECURITY.md) for vulnerability reporting and supported versions.

## When to embed Authkestra vs. running an IdP

Embed Authkestra in Rust APIs, web apps, and MCP servers when you want OAuth 2.1, Passkeys, Cedar policy, and tool guards running in-process without a sidecar cluster.

Pick **Keycloak**, **Zitadel**, or **Ory** if you need a turnkey admin console, SAML 2.0 federation, or workforce SSO across multiple languages. You can connect Authkestra to any of them over OIDC.

## Frequently Asked Questions

### How does `authkestra-mcp` keep AI agents from misusing tools?

Every MCP tool is placed in one of three tiers: `Public`, `Scoped` (OAuth 2.1 bearer token with RFC 9728 discovery and optional DPoP or mTLS binding), or `HumanApproved` (single-use WebAuthn passkey or TOTP step-up). `DownstreamTokenBroker` and `EncryptedKvTokenVault` encrypt third-party API credentials with AES-256-GCM so raw secrets stay out of the LLM context window.

### How does Authkestra prevent agents from tampering with approved arguments?

Step-up approval canonicalizes the tool arguments with RFC 8785 JSON Canonicalization Scheme (JCS) and computes a lowercase SHA-256 digest over `session_id:tool_name:jcs_arguments:expires_at`. Approval mints a single-use execution token consumed via `AtomicConsume`. If an agent alters any value before execution, the recomputed digest mismatches and the server returns JSON-RPC error `-32003` (`ParameterMismatch`). Arguments that fail JCS round-trip validation (for example, changing `{"x":1}` to `{"x":-0.0}`) return `-32602` (`InvalidArguments`) instead of `-32003`; because the router consumes the execution token before validating arguments, that failure also spends the token. Replaying a spent proof returns `-32004` (`TokenReplayOrExpired`).

### What is Re-Proof Gating and why does enrolment require it?

A stolen active session cookie normally lets an attacker register a new passkey or TOTP factor and lock out the real user. `TotpAuthMethod::register_totp`, `WebAuthnAuthMethod::start_register`, and `RecoveryCodeAuthMethod::generate` require a caller identity paired with `&ReproofRequirement`. `ReproofRequirement` checks the authentication timestamp and optional step-up attribute already recorded on the identity rather than running a new factor ceremony at enrolment, so a stolen session can still pass while those attributes satisfy the configured window.

### How does stateless OAuth work, and which frameworks and databases are supported?

OAuth `state` and PKCE code verifiers live inside AES-256-GCM encrypted cookies (`ak_state`), decrypted in memory on callback so horizontal scaling needs no session database. The engine core has zero framework dependencies, with first-party adapters for Axum (`authkestra-axum`) and Actix-web (`authkestra-actix`). Built-in stores cover Memory, Redis, PostgreSQL, MySQL, and SQLite via `SqlxOpStore` and `SqlxCredentialStore`, alongside open traits for custom backends.
