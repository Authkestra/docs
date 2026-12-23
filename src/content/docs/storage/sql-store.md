---
title: SQL Stores
description: SQLx-backed relational stores for OpenID Provider tables, MFA credentials, and device-signature replay protection.
---

Authkestra ships three SQLx-backed stores across PostgreSQL, MySQL, and SQLite. Every store provides an idempotent `migrate()` method you call once at startup, or you can manage the tables yourself with `sqlx-cli` or `refinery`.

## Credential store (`SqlxCredentialStore`)

`SqlxCredentialStore` lives in `authkestra-engine` (re-exported at `authkestra::store::sql::SqlxCredentialStore`) and implements `CredentialStore` for Passkeys, TOTP (including atomic `claim_totp_step`), and Recovery Codes. The default table name is `ak_credentials`.

```toml
[dependencies]
authkestra = { version = "0.16", features = ["sql-postgres", "webauthn", "totp"] }
sqlx = { version = "0.8", features = ["runtime-tokio", "postgres"] }
# or sql-mysql / mysql, sql-sqlite / sqlite
```

```rust
use authkestra::store::sql::SqlxCredentialStore;
use sqlx::postgres::PgPoolOptions;

let pool = PgPoolOptions::new().connect("postgres://user:pass@localhost/db").await?;

let cred_store = SqlxCredentialStore::<sqlx::Postgres>::new(pool.clone());
// Or use a custom table name:
// let cred_store = SqlxCredentialStore::<sqlx::Postgres>::with_table_name(pool.clone(), "my_credentials".into());

cred_store.migrate().await?;
```

## Device-signature replay store (`SqlxReplayStore`)

Added in `v0.16.1`, `SqlxReplayStore` lives in `authkestra-store-sqlx` behind the `devsig` feature. It implements `authkestra_devsig::ReplayStore` using a single `authkestra_devsig_replay` table so multiple verifier instances share `jti` replay state across restarts.

```toml
[dependencies]
authkestra-store-sqlx = { version = "0.16", features = ["devsig", "postgres"] }
sqlx = { version = "0.8", features = ["runtime-tokio", "postgres"] }
# or mysql, sqlite
```

```rust
use authkestra_store_sqlx::SqlxReplayStore;
use std::sync::Arc;

let replay_store = Arc::new(SqlxReplayStore::<sqlx::Postgres>::new(pool.clone()));
replay_store.migrate().await?;

// Pass Arc::clone(&replay_store) to DevSig::builder().replay_store(...)
// so you keep a handle for periodic pruning:
let deleted: u64 = replay_store.cleanup_expired().await?;
```

## OpenID Provider store (`SqlxOpStore`)

`SqlxOpStore` lives in the satellite crate `authkestra-store-sqlx` so `authkestra-op` carries zero `sqlx` dependency. It implements `ClientStore`, `AuthorizationCodeStore`, `RefreshTokenStore`, and `DeviceCodeStore` over normalized relational tables with foreign keys and `ON DELETE CASCADE` constraints, plus `begin_tx()` for composing OP writes with your own application SQL transaction.

```toml
[dependencies]
authkestra-store-sqlx = { version = "0.16", features = ["postgres"] }
sqlx = { version = "0.8", features = ["runtime-tokio", "postgres"] }
# or mysql, sqlite
```

### Initialization and migration

```rust
use authkestra_store_sqlx::SqlxOpStore;
use sqlx::postgres::PgPoolOptions;

let pool = PgPoolOptions::new().connect("postgres://user:pass@localhost/db").await?;

let op_store = SqlxOpStore::new(pool);

// Create the OP tables if they do not already exist. Idempotent.
op_store.migrate().await?;
```

Pass `op_store` to `Op::builder().store(...)` (see [OpenID Provider (OP) Server](/advanced/op-server)). A runnable example lives in the repository:

```bash
cargo run -p authkestra --example axum_op_server_sqlx --all-features
```

`SqlxOpStore::migrate()` does not track a schema version table of its own; it executes plain idempotent DDL statements. If you manage migrations manually, skip `migrate()` and maintain the tables yourself.

<details>
<summary>Legacy: Upgrading a hand-managed schema from pre-0.7</summary>

`authkestra-op` `0.7` added RFC 9449 DPoP refresh-token continuity and RFC 7523 `private_key_jwt` client authentication, requiring three nullable columns and one new table (`oauth_dpop_jti`). `SqlxOpStore::find_client` and `store_token` query these columns unconditionally. Calling `migrate()` adds them idempotently; apply the statements below only if you manage the schema manually.

```sql
-- Postgres
ALTER TABLE authkestra.oauth_refresh_tokens ADD COLUMN IF NOT EXISTS jkt VARCHAR(255);
ALTER TABLE authkestra.oauth_clients ADD COLUMN IF NOT EXISTS token_endpoint_auth_method JSONB;
ALTER TABLE authkestra.oauth_clients ADD COLUMN IF NOT EXISTS jwks JSONB;
```

```sql
-- SQLite (no ADD COLUMN IF NOT EXISTS — skip a statement if the column is already there)
ALTER TABLE authkestra_oauth_refresh_tokens ADD COLUMN jkt TEXT;
ALTER TABLE authkestra_oauth_clients ADD COLUMN token_endpoint_auth_method TEXT;
ALTER TABLE authkestra_oauth_clients ADD COLUMN jwks TEXT;
```

```sql
-- MySQL (no ADD COLUMN IF NOT EXISTS across commonly-deployed versions)
ALTER TABLE authkestra_oauth_refresh_tokens ADD COLUMN jkt VARCHAR(255);
ALTER TABLE authkestra_oauth_clients ADD COLUMN token_endpoint_auth_method JSON;
ALTER TABLE authkestra_oauth_clients ADD COLUMN jwks JSON;
```

The replay table has no foreign key to `oauth_clients` because a DPoP `jti` is checked before grant dispatch:

```sql
-- Postgres
CREATE TABLE IF NOT EXISTS authkestra.oauth_dpop_jti (
    jti VARCHAR(255) PRIMARY KEY,
    expires_at TIMESTAMPTZ NOT NULL
);

-- SQLite
CREATE TABLE IF NOT EXISTS authkestra_oauth_dpop_jti (
    jti TEXT PRIMARY KEY,
    expires_at DATETIME NOT NULL
);

-- MySQL: DATETIME(3) prevents rounding to whole seconds.
CREATE TABLE IF NOT EXISTS authkestra_oauth_dpop_jti (
    jti VARCHAR(255) PRIMARY KEY,
    expires_at DATETIME(3) NOT NULL
);
```

Prune expired rows periodically with `DELETE FROM ... WHERE expires_at <= now()`.

`token_endpoint_auth_method` and `jwks` store JSON, not bare strings. `find_client` rejects invalid non-`NULL` values instead of falling back to `None`:

```sql
-- correct
UPDATE authkestra_oauth_clients SET token_endpoint_auth_method = '"private_key_jwt"' WHERE client_id = 'my-client';
UPDATE authkestra_oauth_clients SET jwks = '{"keys":[{"kty":"EC","crv":"P-256","x":"...","y":"...","kid":"k1"}]}' WHERE client_id = 'my-client';
```

</details>
