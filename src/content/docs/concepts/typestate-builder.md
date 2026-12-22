---
title: Typestate Builder Pattern
description: Learn how Authkestra leverages the typestate pattern for compile-time safety.
---

Authkestra relies heavily on Rust's **Typestate Pattern** through the `Authkestra::builder()` API. This design pattern ensures that your authentication stack is configured correctly *at compile-time*, completely eliminating an entire class of runtime panics and misconfigurations.

:::tip[Authkestra is an Alias]
When you use the `authkestra` facade crate, `Authkestra` is exposed as a type alias for `authkestra_engine::Engine`. This means `Authkestra::builder()` is exactly the same as `Engine::builder()`, but we use the `Authkestra` name at the highest level for better semantic alignment.
:::

## What is the Typestate Pattern?

In Rust, the typestate pattern is used to encode a state machine into the type system. Methods return new types representing the transitioned state, meaning certain methods simply do not exist unless the builder is in the correct state.

For Authkestra, this means that the builder structurally guarantees you cannot use a feature if you haven't provided its prerequisite configuration.

## How Authkestra Uses It

When you call `Authkestra::builder()`, it starts in an empty state. As you append configuration options (like providing an OAuth flow or a session store), the builder transitions through defined types.

### Example: Enforcing Session Configuration

Consider building an engine that issues sessions. If you attempt to invoke session-related handler generation without first providing a `SessionStore`, the compiler will reject it.

```rust
use authkestra::Authkestra;
use authkestra::core::{OAuth2Flow, SessionStore};
use authkestra::providers::github::GithubProvider;
use authkestra::store::memory::MemoryStore;
use std::sync::Arc;

// 1. Initialize a Provider
let github_provider = GithubProvider::new(
    "CLIENT_ID".to_string(),
    "SECRET".to_string(),
    "URI".to_string(),
);

let session_store: Arc<dyn SessionStore> = Arc::new(MemoryStore::default());

// 2. Build the Engine
let auth_engine = Authkestra::builder()
    .provider(OAuth2Flow::new(github_provider))
    // If you omit this line, methods reliant on a session store won't exist!
    .session_store(session_store)
    .build();
```

### Example: Compile-time `error[E0599]` diagnostic

Omitting `.jwt_secret(&token_secret)?` leaves the token-manager slot as `Missing`. Calling `issue_token()` is rejected by `rustc` before your binary ever runs:

```rust
let engine = Authkestra::builder()
    .provider(OAuth2Flow::new(github))
    // .jwt_secret(&token_secret)?  <-- omitted
    .build();

// Requires Engine<S, Configured<Arc<TokenManager>>>
let token = engine.issue_token(&identity)?;
```

```text
error[E0599]: no method named `issue_token` found for struct
  `Engine<Missing, Missing>` in the current scope
note: the method is implemented for
  `Engine<S, Configured<Arc<TokenManager>>>`
```

Supplying `.jwt_secret(&token_secret)?` transitions `T` to `Configured<Arc<TokenManager>>` and unlocks `issue_token()`.

The typestate lives in the two generic parameters of `Engine<S, T>` — the session-store slot and
the token-manager slot — each of which is either `Missing` or `Configured<_>`. The aliases
`AkWebAppEngine` (sessions), `AkApiEngine` (tokens) and `AkEngine` (both) name the combinations
you are most likely to store in your application state, and are far more readable in a compiler
error than the expanded generics.

By leveraging this pattern, Authkestra provides an incredibly robust Developer Experience (DX). You can confidently rely on cargo and rust-analyzer to guide you through a correct, secure authentication setup.
