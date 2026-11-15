---
slug: package-lock-and-npm-ci
title: "Deterministic Installs with npm ci"
topic: modules-packages
kind: tool
summary: "package-lock.json records exact dependency resolution trees, enabling reproducible builds via npm ci in CI pipelines."
tags: [package-lock, npm-ci, determinism, security]
related: [npm-init-and-package-json, dependencies-vs-dev-dependencies, semantic-versioning-rules]
---
> **In one line:** package-lock.json locks down the exact dependency tree, and npm ci guarantees fast, reproducible installs in automated pipelines.

## The idea

Because version ranges like `^1.2.0` allow updates, two developers running `npm install` on different days could end up with different sub-dependency versions installed on their machines. This inconsistency leads to the dreaded "works on my machine" bug.

To solve this, npm creates **`package-lock.json`**. This file records:
- The exact resolved version of every primary and transitive dependency.
- The cryptographic integrity hash (SHA-512) for every downloaded tarball.
- The complete hierarchical dependency tree.

In automated Continuous Integration (CI) and production deployment pipelines, you should run **`npm ci`** instead of `npm install`.

| Feature | `npm install` | `npm ci` |
|---|---|---|
| **Intended use** | Local development & adding packages | Automated CI/CD & production builds |
| **package-lock.json** | May modify or update the lockfile | Strictly read-only; never changes lockfile |
| **Existing node_modules** | Incremental update on top of existing files | Completely deletes `node_modules` first |
| **Execution speed** | Slower (evaluates version ranges) | Up to 2x–3x faster |
| **Mismatch behavior** | Overwrites lockfile to match package.json | Fails with exit code 1 if mismatch exists |

## See it

Notice the distinct workflows for local feature development versus production pipelines:

```bash
# LOCAL DEVELOPMENT: Adding a new package updates both files
npm install axios
git add package.json package-lock.json
git commit -m "Add axios dependency"

# CI / PRODUCTION PIPELINE: Clean, deterministic installation
npm ci --omit=dev
```

If someone modifies `package.json` without updating `package-lock.json`, `npm ci` immediately throws an error:

```text
npm error code EUSAGE
npm error `npm ci` can only install packages when your package.json and
package-lock.json or npm-shrinkwrap.json are in sync.
```

## Go deeper

Always commit `package-lock.json` to your Git repository. Without it, automated deployments download whatever happens to be the latest matching minor/patch release at deploy time, exposing your application to sudden unvetted upstream updates.

The package-lock.json file stores the entire resolved dependency tree along with cryptographic integrity hashes (SHA-512) for every downloaded tarball. This guarantees that every engineer, staging environment, and production server installs the exact bit-for-bit identical code, eliminating elusive "works on my machine" bugs. In modern continuous integration pipelines, always run npm ci instead of npm install. The ci command deletes existing node_modules, strictly validates package-lock against package.json, and installs dependencies up to twice as fast.

In enterprise CI pipelines, developers use npm audit in conjunction with npm ci to automatically scan installed dependencies against the advisory database. The lockfile format (version 3 in modern npm) includes nested peer dependencies and package integrity attributes, ensuring tamper-proof reproducible container builds that satisfy security compliance mandates across cloud environments.

## Watch out

- Never add `package-lock.json` to your `.gitignore` file.
- Do not manually edit `package-lock.json`; resolve conflicts by running `npm install`.

## Remember

- `package-lock.json` freezes exact dependency versions and cryptographic checksums.
- Always commit `package-lock.json` to source control.
- Use `npm ci` in automated CI/CD and Docker builds for fast, reproducible, and secure installs.
