# .kiro

Kiro configuration and development artifacts for **instabid.lol**.

This directory is intentionally committed to version control — it is not
ignored in `.gitignore`.

## Contents

| Path | What it is |
| --- | --- |
| `settings/cli.json` | Kiro CLI settings used in this workspace |
| `agents/instabid.json` | Project agent: tool permissions, context files and spawn hook |
| `steering/project-conventions.md` | Project rules Kiro loads on every session |
| `steering/security.md` | Security constraints Kiro must respect when editing this repo |
| `specs/security-hardening/` | Spec + record of the pre-public security audit session |

## Notes on how Kiro was used

`steering/` and `agents/` are **configuration** — they shape how Kiro behaves
in this repo going forward.

`specs/security-hardening/` is a **record of actual work**: the requirements,
design decisions and task outcomes from the security audit performed with Kiro
before the repository was made public. Task statuses reflect what really
happened, including one fix that was reverted at the owner's request.
