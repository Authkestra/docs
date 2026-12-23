---
title: Re-Proof Gating
description: How ReproofRequirement guards Passkey, TOTP, and Recovery Code enrolment against stale sessions.
---

Enrolling a new authenticator changes who can access an account. Without a freshness check, a stolen session cookie lets an attacker add their own passkey or TOTP device and lock out the real owner.

## Re-proof gating (`ReproofRequirement`)

In Authkestra, all three enrolment APIs take `(&Identity, &ReproofRequirement, ...)` instead of a bare `user_id: &str`:

- `WebAuthnAuthMethod::start_register(&identity, &gate, username)` ([Passkeys](/providers/passkeys/))
- `TotpAuthMethod::register_totp(&identity, &gate, issuer, account_name)` ([TOTP](/providers/totp/))
- `RecoveryCodeAuthMethod::generate(&identity, &gate, count)` ([Recovery Codes](/providers/recovery-codes/))

This signature forces every caller to decide how fresh the session must be and whether a prior step-up is required before creating or replacing credentials. For WebAuthn, `start_register` also embeds the verified subject into `PasskeyEnrolment` so `finish_register(enrolment, reg_response)` cannot attach the credential to a different user.

:::caution[What `ReproofRequirement` actually checks]
`ReproofRequirement` checks the authentication timestamp (`auth_time`) and optional step-up attribute already recorded on the supplied `Identity`. It does **not** launch a new MFA or passkey ceremony on its own. Your application is responsible for prompting the user to re-authenticate when the gate rejects the current session (and ensuring stolen sessions cannot mint fresh `auth_time` or step-up values).
:::

## First-time enrolment vs. adding another factor

Drive `.require_step_up(...)` from whether the account already has an enrolled factor of that method. First-time enrolment succeeds with a freshly authenticated session, while adding or replacing a credential requires prior step-up proof:

```rust
use authkestra_engine::auth::{AuthMethod, ReproofRequirement};

// Require authentication within the last 300 seconds, plus step-up if already enrolled.
let gate = ReproofRequirement::new(300)
    .require_step_up(method.has_enrolled(&session.identity.external_id).await?);
```

- For **Passkeys**, `has_enrolled` returns `true` when at least one passkey is stored.
- For **TOTP**, `has_enrolled` returns `true` when an authenticator secret is enrolled.
- For **Recovery Codes**, `has_enrolled` returns `true` only when at least one **unredeemed** code remains, so an account that has exhausted every code drops back to freshness-only gating.

See [MCP Servers & Agent Auth](/guides/ai-agents/) for how `ReproofRequirement` also gates `McpSecurityTier::HumanApproved` tool execution.
