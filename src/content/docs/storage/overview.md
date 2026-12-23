---
title: Storage Overview
description: Understanding Authkestra's database-agnostic design and storage options.
---

Authkestra is entirely **Database Agnostic**. We never enforce database schemas, migrations, or ORM choices for the core library.

## The Trait-Based Approach

All data persistence is defined through simple Rust traits. For example, to manage sessions, the engine relies on the `SessionStore` trait:

```rust
#[async_trait]
pub trait SessionStore: Send + Sync + 'static {
    /// Load a session by its ID.
    async fn load_session(&self, id: &str) -> Result<Option<Session>, AuthError>;
    /// Save or update a session.
    async fn save_session(&self, session: &Session) -> Result<(), AuthError>;
    /// Delete a session by its ID.
    async fn delete_session(&self, id: &str) -> Result<(), AuthError>;
}
```

Because this is a trait, you can implement it using `sqlx`, `diesel`, `redis`, or a simple in-memory `HashMap`.

In practice you rarely implement it directly: `authkestra-engine` carries a blanket impl of
`SessionStore` for any `KvStore<Session>`, so implementing the smaller [`KvStore`](/storage/kv-store)
trait gets you a session store for free — which is exactly how `MemoryStore` and `RedisStore`
both qualify.

## Included Stores

Authkestra comes with a few generic implementations out of the box for convenience. To use them, you must enable the corresponding feature flags in your `Cargo.toml`.

There are two primary paradigms for built-in storage in Authkestra:

1. **[KV Stores](/storage/kv-store)**: General-purpose Key-Value persistence used by `authkestra-engine` (`MemoryStore` and `RedisStore`).
2. **[SQL Stores](/storage/sql-store)**: Relational SQLx implementations for credentials (`SqlxCredentialStore`), OpenID Provider entities (`SqlxOpStore`), and device-signature replay protection (`SqlxReplayStore`).

Continue reading to explore the [KV Store](/storage/kv-store), the [SQL Stores](/storage/sql-store), or how to [Implement Custom Stores](/storage/implementing-stores).
