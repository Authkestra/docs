---
title: Protocol Roadmap
description: "Where Authkestra is heading over the next five years: shipped v0.17 primitives, post-quantum crypto-agility, GNAP, verifiable credentials, continuous trust, and live-tested migration tooling."
---

Authkestra is an embedded protocol engine built to stay relevant over the next five years as static bearer tokens, passwords, and point-in-time sessions give way to passkeys, sender-constrained tokens, cryptographic agent approvals, and post-quantum signatures.

This page separates what ships today in `v0.17` from what belongs on the multi-year track, including upstream standards blockers.

## Shipped in v0.17

Everything below is already in the workspace (some capabilities require opt-in Cargo features, and the `ak` CLI is a separate executable):

- **OAuth 2.1 and embedded OpenID Provider**: Authorization Code with PKCE, Client Credentials (`private_key_jwt`, RFC 7523), Device Flow (RFC 8628), RFC 8693 Token Exchange, background-cached OIDC discovery, and stateless encrypted-cookie OAuth handshakes (`ak_state`).
- **Passwordless and MFA primitives**: Passkeys (WebAuthn), TOTP (RFC 6238) with atomic replay rejection, single-use magic links, email/SMS OTP with atomic attempt budgets, NIST SP 800-63B recovery codes, and method-agnostic re-proof gating (`ReproofRequirement`).
- **Resource server enforcement**: Multi-issuer JWKS validation, DPoP (RFC 9449), mTLS (RFC 8705), and RFC 9470 step-up challenges via `authkestra-resource`.
- **Selective disclosure and device proofs**: SD-JWT issuance and validation (`draft-ietf-oauth-selective-disclosure-jwt`), plus per-request device-bound signatures with body digest hashing and `SqlxReplayStore` (`authkestra-devsig`).
- **Policy and continuous signals**: AWS Cedar policy evaluation (`authkestra-policy`) wired into Axum/Actix route guards, resource servers, and MCP tools, alongside the OpenID Shared Signals / CAEP push receiver (`authkestra-ssf`) and `SessionRevocationHandler`.
- **AI agent and MCP tool security**: `authkestra-mcp` with `Public`, `Scoped`, and `HumanApproved` tiers, RFC 8785 JCS parameter binding, single-use `AtomicConsume` execution proofs, RFC 9728 metadata, and an AES-256-GCM downstream token vault.
- **Modular project scaffolding (`ak` CLI)**: `ak init`, `ak new`, `ak add`, and `ak features`, updated in `v0.17.0` to generate modular, pool-shared scaffolds.

## The five-year protocol track

### 1. Post-quantum crypto-agility (protocol layer)

Authkestra plans to rely on dedicated primitive crates (such as `RustCrypto` `ml-dsa`/`ml-kem`, `libcrux`, or `aws-lc-rs`) instead of re-implementing low-level lattice math. The goal here sits at the protocol layer: algorithm-agile token signing (ML-DSA JWT/JOSE/COSE `AKP` per RFC 9964) and post-quantum WebAuthn once upstream specifications settle.

Current upstream status matters. WebAuthn Level 3 reached W3C Recommendation without post-quantum algorithms, no browser or hardware authenticator emits ML-DSA WebAuthn credentials yet, and `webauthn-rs` currently has no ML-DSA extension point while migrating to `crypto-glue`. Authkestra tracks those upstream milestones rather than inventing a proprietary wire format.

### 2. GNAP (RFC 9635)

The Grant Negotiation and Authorization Protocol replaces rigid pre-registered client redirects with intent-driven JSON negotiations and dynamic key-bound client instances. The `Flow` trait shape in `authkestra-engine` already reflects this direction; full GNAP grant endpoints remain planned work.

### 3. Verifiable Credentials and privacy-preserving proofs

Building on shipped SD-JWT support, the roadmap covers W3C Verifiable Credentials, OpenID for Verifiable Presentations (OIDC4VP), eIDAS 2.0 wallet interoperability, and unlinkable BBS+ zero-knowledge proofs so holders can prove attributes without enabling cross-service tracking.

### 4. Continuous trust (full SSF/CAEP loop)

`authkestra-ssf` already receives and validates RFC 8417 Security Event Tokens and typed CAEP events, revoking matching sessions via `SessionRevocationHandler`. Next steps complete the loop by adding the SET transmitter side and risk-based session attenuation instead of binary revoke-only responses.

### 5. AI agent authorization

`authkestra-mcp` already guards tool calls with scope checks on middleware-verified identities and JCS-bound human approval (sender-constraining with DPoP or mTLS is opt-in in the authentication middleware). Planned additions follow evolving OAuth 2.1 and MCP specifications: Rich Authorization Requests (RFC 9396) for per-task least privilege, multi-hop identity chaining across delegated agents, and tighter Cedar policy integration.

### 6. High-assurance legacy migration engine (SAML and password hashes)

Authkestra is designed as neither an ongoing SAML 2.0 workforce IdP nor a password-first authentication library. For SAML assertions and legacy password hashes, the goal is a dedicated one-way migration engine: verify a legacy hash once or read a SAML assertion once to transition accounts onto passkeys and OIDC.

Reliability on migration paths matters as much as protocol correctness. The migration engine targets live, real database integration testing across PostgreSQL, MySQL, and SQLite rather than mock stores, matching the atomicity contracts already exercised by `authkestra-store-testsuite`.

## What stays out of scope

Some boundaries are deliberate so the core remains small and easy to audit:

- **No user table or `UserStore` trait**: Your application owns its account schema, domain relations, and database migrations.
- **No prebuilt login UI or admin console**: Render whatever frontend matches your product and connect it to the engine.
- **No hosted control plane**: Authkestra compiles directly into your Rust binary and runs against your existing SQL or Redis pool.
