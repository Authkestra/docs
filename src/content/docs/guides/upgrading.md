---
title: Upgrading to v0.16
description: Breaking changes and migration steps through authkestra v0.16.3.
---

Current workspace release: **`authkestra` `0.16.3`**.

## From `0.15` to `0.16` (`0.16.3`)

### `jsonwebtoken 12` and fallible HMAC keys (`0.16.0`, breaking)

`jsonwebtoken 12` rejects empty HMAC secrets, so `EncodingKey::from_secret` and `DecodingKey::from_secret` now return `Result`. Authkestra propagates those errors rather than panicking:

- **`EngineBuilder::jwt_secret(secret)`** now returns `Result<EngineBuilder<S, Configured<Arc<TokenManager>>>, AuthError>`. Chain `?` (or handle the error) before calling `.build()`:

  ```rust
  let engine = Authkestra::builder()
      .provider(OAuth2Flow::new(github))
      .jwt_secret(&secret)?
      .build();
  ```

- **`TokenManager::new(secret, issuer)`** now returns `Result<Self, AuthError>` (`AuthError::Token` on an empty secret).
- **`authkestra-ssf`** follows `jsonwebtoken 12` in `SetVerifier::builder(...).key(...)` and key resolvers. Bump direct `jsonwebtoken` dependencies from `"11"` to `"12"` and handle the `Result` returned by `from_secret`.

### `ed25519-dalek 3` (`0.16.0`)

Upgrades `ed25519-dalek` from `2` to `3` (`curve25519-dalek 5.1`) to resolve `RUSTSEC-2026-0620`. If your crate depends on `ed25519-dalek` directly, upgrade to `3` and enable `alloc` explicitly when using `pkcs8` (it no longer implies `alloc`).

### `SqlxReplayStore` for `authkestra-devsig` (`0.16.1`)

Adds a SQL-backed `ReplayStore` for multi-instance and restart-safe device-signature replay protection:

```toml
[dependencies]
authkestra-store-sqlx = { version = "0.16", features = ["devsig", "postgres"] }
# or "mysql", "sqlite"
```

Call `SqlxReplayStore::new(pool).migrate().await?` at startup and run `cleanup_expired().await` on a schedule. See [SQL Stores](/storage/sql-store/#device-signature-replay-store-sqlxreplaystore).

### `0.16.2` and `0.16.3`

- **`0.16.2`:** Migrated direct RSA key parsing in `authkestra-engine` to `rsa 0.10` and upgraded `cedar-policy` to `4.16` (no public API changes).
- **`0.16.3`:** Added `authkestra-cli` (`ak`), the interactive scaffolder and feature configurator. See [CLI (`ak`)](/guides/cli/).

## From `0.13` / `0.14` to `0.15`

Summary of key changes if you are skipping `0.15`:

- **Device signatures profile v1 (`0.15.0`, breaking):** Adapter refusals changed from plain text to JSON `{"error":"<code>"}` with `WWW-Authenticate: DeviceSignature error="<code>"`. Use `VerifierConfig::profile_v1(issuers, audience)` and optional `.with_device_algs(...)`.
- **`CredentialStore::claim_totp_step` (`0.15.0`):** Custom `CredentialStore` implementations serving TOTP must override `claim_totp_step` with atomic compare-and-advance (`matched_step > last_used_step`); the default returns `AuthError::Unsupported`.
- **`SessionConfig::default()` keys (`0.15.0`):** Generates a fresh random 32-byte key on every call. Call `SessionConfig::new(shared_key)` when running multiple replicas or keeping cookies valid across restarts.
- **`ClientRegistration::allowed_audiences` & `at+jwt` (`0.14.0`, breaking):** Populate `allowed_audiences: Vec<String>` on `ClientRegistration` struct literals. User access tokens now carry `typ: at+jwt` (RFC 9068).
- **Cedar principals (`0.15.0`) & MCP headers:** `PolicyGuard` formats principals as `User::"{provider}:{external_id}"` (`:` and `%` percent-encoded). `McpRouter` rejects `x-authkestra-identity` headers by default (`allow_unverified_identity_header(false)`).
- **`Guard` / `Auth<I>` refusals (`0.15.1`):** Returns RFC 6750/9449/9470 JSON `{"error": ...}` bodies with `WWW-Authenticate`, `DPoP-Nonce`, and `Cache-Control: no-store`.

## Pre-`0.13` and RFC-001

- The `session` and `token` Cargo features were removed in `0.13`; session and token code is always compiled into `authkestra-engine`. Pick a storage feature (`memory`, `redis`, `sql-postgres`, `sql-mysql`, `sql-sqlite`) instead.
- `authkestra-core`, `authkestra-flow`, `authkestra-session`, and `authkestra-token` were merged into `authkestra-engine` (re-exported under `authkestra::core` and `authkestra::store`).
- Generic `SqlKvStore` was removed in favor of `MemoryStore`/`RedisStore` for KV sessions, `SqlxCredentialStore` for credentials, and `authkestra_store_sqlx::SqlxOpStore` for OpenID Provider tables.
- Enrolment APIs (`register_totp`, `start_register`, `generate`) moved to [`ReproofRequirement`](/providers/reproof-gating/) in `0.13`.
