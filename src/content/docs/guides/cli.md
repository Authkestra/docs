---
title: CLI (ak)
description: Scaffold Authkestra projects, resolve Cargo feature flags, and add auth methods interactively with ak.
---

`ak` (`authkestra-cli`) is the command-line scaffolder and feature configurator for Authkestra. It writes modular `src/auth/` wiring, `.env.example`, and the exact Cargo features directly into your repository.

```sh
cargo install authkestra-cli
# or from source:
cargo install --git https://github.com/Authkestra/authkestra authkestra-cli --locked
```

## Subcommands

### `ak init`

Adds `src/auth/` modules (`mod.rs`, `config.rs`, `store.rs`, plus `routes.rs` when `--framework` is not `none`) and `.env.example` to an existing Rust project. When run in an interactive terminal with no flags, it opens a guided TUI wizard with `Backspace` back-navigation across up to 7 steps (skipping `CargoInit` if `Cargo.toml` already exists and `GitInit` if already inside a Git repository):

```text
[1] Cargo init?              (only when Cargo.toml is missing)
[2] HTTP framework           (axum, actix, none)
[3] Auth mode                (sessions, stateless, both)
[4] Storage backend          (memory, redis, postgres, sqlite, mysql)
[5] Auth methods & providers (github, google, discord, oidc, webauthn, totp, magic-link, otp, recovery-codes)
[6] Capabilities             (mcp, policy, op, ssf, devsig, captcha)
[7] Git init & .gitignore?   (only when outside a Git repo)
```

When stdin is a TTY but stdout is not (for example, inside a pipe), `ak` falls back to numbered stdin prompts.

Non-interactive example:

```sh
ak init --framework axum --mode sessions --store postgres --auth github,webauthn --cap mcp
```

Use `--dry-run` to preview planned files without writing, `--dir <path>` to target another directory, and `--force` to overwrite existing files.

### `ak new <name>`

Scaffolds a full runnable Cargo project (`Cargo.toml`, `src/main.rs`, `src/auth/{mod,config,store,routes}.rs`, `.env.example`, `README.md`):

```sh
ak new my-app --framework actix --mode sessions --store sqlite --auth google --cap mcp
cd my-app
cp .env.example .env
cargo run
```

### `ak add [items...]`

Adds auth methods, stores, or capabilities to an existing project and prints the exact `cargo add` commands, required `.env` variables, and wiring snippet. It auto-detects `axum`, `actix-web`, or engine-only from `Cargo.toml` dependencies (including workspace and target dependencies).

```sh
# Interactive selection
ak add

# Direct selection
ak add webauthn mcp --framework axum
```

### `ak features`

Prints only the exact `cargo add` commands for the chosen stack (including companion crates when required):

```sh
ak features --framework actix --mode sessions --store redis --auth google --cap mcp
# cargo add authkestra --features actix,macros,redis,memory,google,mcp
```

## Automatic feature rules

- **`actix`** automatically adds `macros` so `#[derive(ActixState)]` compiles.
- **`mcp`** with a non-memory store (`redis`, `postgres`, `sqlite`, `mysql`) automatically adds `memory` for `McpRouter`'s ephemeral step-up challenge and execution stores.
- **`policy`** automatically adds `resource` so `PolicyGuard` and `AuthPolicyGuard` resolve under `authkestra::resource`.
- **`op` + SQL backend** emits a companion `cargo add authkestra-store-sqlx --features <driver>` command.
- **`ssf`** emits a companion `cargo add jsonwebtoken --features rust_crypto` command.

## Flag reference

| Flag | Values | Applies to |
| :--- | :--- | :--- |
| `--framework` | `axum`, `actix`, `none` | `init`, `new`, `add`, `features` |
| `--mode` | `sessions`, `stateless`, `both` | `init`, `new`, `features` |
| `--store` | `memory`, `redis`, `postgres`, `sqlite`, `mysql` | `init`, `new`, `features` |
| `--auth` | Comma-separated: `github`, `google`, `discord`, `oidc`, `webauthn`, `totp`, `magic-link`, `otp`, `recovery-codes` | `init`, `new`, `features` |
| `--no-auth` | Configure with no default auth providers (conflicts with `--auth`) | `init`, `new`, `features` |
| `--cap` | Comma-separated: `mcp`, `policy`, `op`, `ssf`, `devsig`, `captcha` | `init`, `new`, `features` |
| `--dir <path>` | Target directory (default `.`) | `init`, `add` |
| `--dry-run` | Preview output without writing files | `init`, `new` |
| `--force` | Overwrite existing files | `init`, `new` |
| `--cargo-init` / `--no-cargo-init` | Scaffold `Cargo.toml`, `src/main.rs`, and `README.md` (or skip prompt) when `Cargo.toml` is missing | `init` |
| `--git` / `--no-git` | Run `git init` and write `.gitignore` (or skip prompt) when outside a Git repo | `init`, `new` |
| `--authkestra-path <path>` | Use a local path for the `authkestra` facade crate in generated `Cargo.toml` | `init`, `new` |
| `-y`, `--yes` | Skip interactive prompts and use defaults | `init`, `new`, `add`, `features` |

For keeping generated `.env` secrets off disk during local runs, see [Authkestra Vault (`akv`)](https://akv.authkestra.com).
