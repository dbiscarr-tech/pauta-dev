# Security policy

## Reporting a vulnerability

Please do not open a public issue for a security problem. Use GitHub's private vulnerability reporting: on the repository page, go to **Security → Report a vulnerability**. Include what you found, the steps to reproduce it and the version of `pauta-dev` (`pauta-dev --version`).

## What counts

`pauta-dev` writes files into the configuration folders of code agents and ships rules those agents follow, so these are in scope:

- the installer writing, replacing or deleting files outside the folders it announces in its plan;
- a rule, skill or permission file that makes an agent run commands, leak credentials or trust third-party text that it should treat as data;
- a secret or personal data in the repository or in the published package.

Fixes are published as a new version; the release notes say what changed.
