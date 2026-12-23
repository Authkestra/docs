---
title: AI Coding Tools (llms.txt & Skills)
description: Connect Claude Code, Cursor, and Windsurf to Authkestra v0.16 using llms.txt, llms-full.txt, and the official skills pack.
---

Because `Authkestra::builder()` uses the [Typestate Builder Pattern](/concepts/typestate-builder/), missing stores, missing token-manager configuration, and wrong adapter traits fail at `cargo check` instead of shipping silent wiring bugs (while invalid runtime inputs such as an empty JWT secret return `Result` errors via `.jwt_secret(&secret)?`). Pairing those checks with machine-readable docs keeps coding assistants aligned with `authkestra` `v0.16.3`.

## `llms.txt` and `llms-full.txt`

Every deploy of `docs.authkestra.com` generates index files following the [llms.txt standard](https://llmstxt.org/):

- **[`https://docs.authkestra.com/llms.txt`](/llms.txt):** Concise summary of crates, Cargo feature rules, breaking changes, and page links.
- **[`https://docs.authkestra.com/llms-full.txt`](/llms-full.txt):** Complete single-file Markdown corpus for pasting into Claude, Cursor `@Docs`, Windsurf, or local RAG indexing.

## Official agent skill pack (`Authkestra/skills`)

The [`Authkestra/skills`](https://github.com/Authkestra/skills) repository tracks `authkestra` `0.16.x` (`0.16.3`) and `akv` `v0.1.2`. CI builds minimal `crates.io`-backed fixtures in `fixtures/` on every push so instructions stay aligned with published crates.

Install into Claude Code:

```bash
/plugin marketplace add Authkestra/skills
/plugin install authkestra@authkestra
```

| Skill | Scope (`v0.16.3`) |
| :--- | :--- |
| `authkestra-quickstart` | Axum/Actix setup, `ak` CLI note, TLS backend selection, typestate builder, store choice, and extractors. |
| `authkestra-features` | Diagnosing missing Cargo features vs. unmet typestate prerequisites, fallible `jwt_secret` (`0.16`), and `ak features` rules. |
| `authkestra-store` | Implementing `KvStore`, `SessionStore`, `CredentialStore`, `OpStore`, and `SqlxReplayStore` (`0.16.1`), tested with `authkestra-store-testsuite`. |
| `authkestra-social-login` | GitHub, Google, Discord, and OIDC providers plus stateless encrypted-cookie handshakes (`jwt_secret` returns `Result`). |
| `authkestra-mcp` | `authkestra-mcp` security tiers (`Public`, `Scoped`, `HumanApproved`), RFC 8785 JCS digests, JSON-RPC error codes, and `DownstreamTokenBroker`. |
| `authkestra-op` | Embedded OpenID Provider: PKCE, DPoP (`with_dpop_nonces`), `private_key_jwt`, Device Flow, RFC 8693 Token Exchange, and `KeyRole` attestation issuance. |
| `authkestra-resource-server` | `Guard`, multi-issuer JWKS, RFC 9449 DPoP, RFC 9470 `StepUpRequirement`, RFC 8705 mTLS, Cedar `PolicyGuard`, and CAEP/SSF `PushReceiver`. |
| `authkestra-mfa` | Passkeys, TOTP (`claim_totp_step`), Magic Links, OTP, Recovery Codes, `ReproofRequirement`, and `authkestra-devsig` profile v1 (`SqlxReplayStore`). |
| `authkestra-vault` | `akv` (`v0.1.2`) secret scanner for `.env` and agent configs (`.mcp.json`, `claude_desktop_config.json`), OS keyring migration, and `akv run`. |
| `authkestra-upgrade` | Upgrading through `0.16.3` (`jsonwebtoken 12`, fallible `jwt_secret`/`TokenManager::new`, `ed25519-dalek 3`, `SqlxReplayStore`, `ak` CLI), `0.15.x`, and pre-0.13 RFC-001 crates. |
| `authkestra-troubleshoot` | Fixing `rustls` CryptoProvider panics, ephemeral `SessionConfig::default()` keys, empty HMAC secret errors, MCP `-32602` consumption, and `devsig` mismatches. |
