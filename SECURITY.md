# Security policy

## Supported versions

Pane is in pre-release (`0.x`). Only the **latest released version** receives security fixes. From 1.0.0 on, the latest minor version of the current major version is supported.

| Version              | Supported |
| -------------------- | --------- |
| latest `0.x` release | ✅        |
| older `0.x` releases | ❌        |

## Reporting a vulnerability

Please **do not** open a public issue, discussion or pull request for a security problem.

Report it privately through GitHub: on the repository page, go to **Security → Report a vulnerability** (Private Vulnerability Reporting), or open <https://github.com/manni2805/pane/security/advisories/new>.

Please include:

- the affected version and component or file;
- a description of the problem and its impact;
- steps or a minimal example to reproduce it.

## What happens next

Pane is maintained by one person, so the timeline is a goal, not a guarantee:

1. **First answer:** we aim to reply within 14 days: the report is received, a question, or why it is not a vulnerability.
2. **Fix:** once the problem is confirmed, the fix is prepared in a temporary private fork of the security advisory, so it does not become public before the release.
3. **Release:** the fix ships as a hotfix release, and the advisory is published, with a CVE if it warrants one. Reporters are credited unless they prefer not to be.

Low-severity issues that do not affect the published package, for example in development-only dependencies, may be fixed in the open through a normal pull request.

Please give us time to release a fix before you disclose the problem publicly.

## Scope

Pane is a UI library without network access or data storage of its own. Relevant reports include, for example, cross-site scripting through component inputs, unsafe handling of icons or HTML content, and compromised or vulnerable dependencies in the published package.
