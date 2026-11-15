---
slug: lts-vs-current-releases
title: "LTS vs Current Release Schedule"
topic: runtime-architecture
kind: concept
summary: "Node releases follow a predictable cycle where even-numbered versions become Long-Term Support for production stability."
tags: [lts, releases, versioning, production]
related: [what-is-nodejs, running-node-scripts, node-vs-browser-runtimes]
---
> **In one line:** Node.js uses a predictable release schedule where even-numbered versions become stable Long-Term Support (LTS) releases for production.

## The idea

In enterprise environments, unexpected breaking changes can bring down critical infrastructure. Node.js manages stability and feature adoption through a structured release calendar maintained by the OpenJS Foundation Release Working Group.

Every six months, a new major version of Node is published:
- **Odd-numbered versions (e.g. 21, 23)**: Released in October. These are **Current** releases that receive cutting-edge features and experimental APIs. They have a short six-month lifecycle and are never promoted to LTS.
- **Even-numbered versions (e.g. 20, 22, 24)**: Released in April. In October of the same year, they transition into **Active LTS** status, receiving 30 months of active bug fixes, performance improvements, and critical security patches.

| Release Stage | Duration | Intended Audience |
|---|---|---|
| **Current** | 6 months | Early adopters testing cutting-edge features |
| **Active LTS** | 12 months | Production deployments and mainstream development |
| **Maintenance LTS** | 18 months | Mission-critical enterprise production (security fixes only) |
| **End-of-Life (EOL)** | Final | Obsolete; never use in any production environment |

Each LTS release undergoes rigorous compatibility testing and performance benchmarking. During the Active LTS phase, the release receives non-breaking new features backported from Current releases, critical bug fixes, and performance updates. Once a version transitions into Maintenance LTS, changes are strictly limited to critical security fixes and high-severity bug remedies.

## See it

Checking your active Node version and inspecting release details is straightforward:

```bash
node -v
# Output: v22.12.0

node -p "process.release"
# Output:
# {
#   name: 'node',
#   lts: 'Jod',
#   sourceUrl: 'https://nodejs.org/download/release/v22.12.0/node-v22.12.0.tar.gz',
#   headersUrl: 'https://nodejs.org/download/release/v22.12.0/node-v22.12.0-headers.tar.gz'
# }
```

Every LTS release series receives an official codename (e.g. 20 is "Iron", 22 is "Jod", 24 is "Krypton").

## Go deeper

Because different projects may require different Node versions, developers use version managers such as **nvm** (Node Version Manager), **fnm** (Fast Node Manager), or **volta**. These tools let you switch between LTS releases on demand:

```bash
# Switch to the latest LTS version instantly with fnm
fnm use --lts
```

Organizations often pin exact Node versions across engineering teams using `.nvmrc` or `.node-version` files placed at the repository root. Modern CI/CD pipelines in GitHub Actions or GitLab CI read these version files to guarantee that tests execute on the exact runtime deployed in production:
```bash
# .nvmrc file in repository root:
22.12.0
```
Running `nvm use` or `fnm use` automatically switches the developer's local shell to match the repository's specified version.

## Watch out

- Never deploy odd-numbered "Current" releases to production; their short support window will leave you vulnerable to unpatched security CVEs.
- Always upgrade before a major version reaches End-of-Life (EOL) to maintain compliance and security support.

## Remember

- Even-numbered releases (20, 22, 24) become Long-Term Support (LTS) versions.
- LTS releases guarantee 30 months of stability, security fixes, and backward compatibility.
- Production servers should always run an Active or Maintenance LTS release.
