---
title: CLI (ak)
description: Scaffold Authkestra projects, resolve Cargo feature flags, and add auth methods interactively with ak.
---

`ak` (`authkestra-cli`) is the command-line scaffolder and feature configurator for Authkestra. Because Authkestra is an embedded Rust library rather than a hosted service, `ak` puts the exact Cargo features, `src/auth.rs` wiring, and `.env.example` directly into your repository.

```sh
cargo install authkestra-cli
```

## Subcommands

### `ak init`

Adds `src/auth.rs` and `.env.example` to an existing Rust project. When run without flags in an interactive terminal, it walks through a 5-step wizard:

```text
[1/5] HTTP framework            (axum, actix, none)
[2/5] Auth mode                 (sessions, stateless, both)
[3/5] Storage backend           (memory, redis, postgres, sqlite, mysql)
[4/5] Auth methods & providers  (github, google, discord, oidc, webauthn, totp, magic-link, otp, recovery-codes)
[5/5] Capabilities              (mcp, policy, op, ssf, devsig, captcha)
```

Non-interactive example:

```sh
ak init --framework axum --mode sessions --store postgres --auth github,webauthn --cap mcp
```

Use `--dry-run` to preview planned files without writing, `--dir <path>` to target another directory, and `--force` to overwrite existing files.

### `ak new <name>`

Scaffolds a full runnable Cargo project (`Cargo.toml`, `src/main.rs`, `src/auth.rs`, `.env.example`, `README.md`):

```sh
ak new my-app --framework actix --mode sessions --store sqlite --auth google --cap mcp
cd my-app
cp .env.example .env
cargo run
```

### `ak add [items...]`

Adds auth methods, stores, or capabilities to an existing project and prints the exact `cargo add` command, required `.env` variables, and `src/auth.rs` wiring snippet. It auto-detects `axum` vs. `actix-web` from `Cargo.toml`.

Run interactively (2 steps: choose items, confirm HTTP adapter):

```sh
ak add
```

Or pass items directly:

```sh
ak add webauthn mcp --framework axum
```

### `ak features`

Prints only the exact `cargo add authkestra --features ...` command (plus `authkestra-store-sqlx` when `op` is combined with a SQL backend):

```sh
ak features --framework actix --mode sessions --store redis --auth google --cap mcp
# cargo add authkestra --features actix,macros,redis,memory,google,mcp
```

## Automatic feature rules

- Selecting `actix` automatically includes `macros` so `#[derive(ActixState)]` compiles.
- Selecting `mcp` with a non-memory store (`redis`, `postgres`, `sqlite`, `mysql`) automatically includes `memory` for `McpRouter`'s ephemeral step-up challenge and execution stores.
- Selecting `op` with a SQL backend emits a companion `cargo add authkestra-store-sqlx --features <driver>` command.

## Flag reference

| Flag | Values | Applies to |
| :--- | :--- | :--- |
| `--framework` | `axum`, `actix`, `none` | `init`, `new`, `add`, `features` |
| `--mode` | `sessions`, `stateless`, `both` | `init`, `new`, `features` |
| `--store` | `memory`, `redis`, `postgres`, `sqlite`, `mysql` | `init`, `new`, `features` |
| `--auth` | Comma-separated: `github`, `google`, `discord`, `oidc`, `webauthn`, `totp`, `magic-link`, `otp`, `recovery-codes` | `init`, `new`, `features` |
| `--cap` | Comma-separated: `mcp`, `policy`, `op`, `ssf`, `devsig`, `captcha` | `init`, `new`, `features` |
| `--dir <path>` | Target directory (default `.`) | `init`, `add` |
| `--dry-run` | Preview output without writing files | `init`, `new` |
| `--force` | Overwrite existing files | `init`, `new` |
| `-y`, `--yes` | Skip interactive prompts and use defaults | `init`, `new`, `add`, `features` |
