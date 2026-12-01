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

You get a first answer within 14 days. Once the problem is confirmed, a fix is prepared in a private fork, released as a hotfix and published with a security advisory; reporters are credited unless they prefer not to be.

## Scope

Pane is a UI library without network access or data storage of its own. Relevant reports include, for example, cross-site scripting through component inputs, unsafe handling of icons or HTML content, and compromised or vulnerable dependencies in the published package.
