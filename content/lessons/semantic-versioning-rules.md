---
slug: semantic-versioning-rules
title: "Semantic Versioning and Version Ranges"
topic: modules-packages
kind: concept
summary: "Understand Major.Minor.Patch semver rules, the caret (^) and tilde (~) operators, and pin exact versions safely."
tags: [semver, versioning, npm, dependencies]
related: [dependencies-vs-dev-dependencies, package-lock-and-npm-ci, npm-init-and-package-json]
---
> **In one line:** Semantic Versioning (SemVer) communicates breaking changes, new features, and bug fixes using MAJOR.MINOR.PATCH version numbers.

## The idea

npm relies on **Semantic Versioning (SemVer 2.0.0)** to specify package versions and allowable upgrade ranges. A version string consists of three numeric identifiers: `MAJOR.MINOR.PATCH` (e.g. `2.4.1`).

```tree
SemVer Version Breakdown (2.4.1)
  [MAJOR: 2] Incompatible API changes | breaking changes @amber
  [MINOR: 4] Backwards-compatible features | new capabilities @blue
  [PATCH: 1] Backwards-compatible bug fixes | security & stability @green
```

- **MAJOR**: Incremented when backward-incompatible API changes are introduced.
- **MINOR**: Incremented when new functionality is added in a backward-compatible manner.
- **PATCH**: Incremented when backward-compatible bug fixes or security patches are applied.

In `package.json`, version numbers often include prefix operators specifying acceptable upgrade ranges:

| Prefix Operator | Behavior | Example Range for `^1.2.3` |
|---|---|---|
| **Caret (`^`)** | Allows MINOR and PATCH updates; blocks breaking MAJOR bumps | `>=1.2.3 <2.0.0` (Default in npm) |
| **Tilde (`~`)** | Allows only PATCH updates; locks down MINOR version | `>=1.2.3 <1.3.0` |
| **Exact (none)** | Locks strictly to the specified version; no automatic updates | Exactly `1.2.3` |

## See it

Notice how caret and tilde resolve different maximum versions:

```json
{
  "dependencies": {
    "framework": "^4.2.0",  
    "database": "~5.1.2",   
    "auth-lib": "3.0.1"     
  }
}
```

- `^4.2.0` will install `4.3.0` or `4.9.9`, but will NEVER install `5.0.0`.
- `~5.1.2` will install `5.1.3` or `5.1.9`, but will NEVER install `5.2.0`.
- `3.0.1` will install only version `3.0.1`.

## Go deeper

Pre-1.0.0 versions (`0.y.z`) are treated specially by SemVer. Because `0.x` represents initial development where anything may change, the caret operator locks down the first non-zero number. For example, `^0.2.3` only allows patch updates up to `<0.3.0`, because `0.3.0` is considered potentially breaking.

Semantic versioning acts as an explicit contract between library maintainers and consumers. In modern automated environments, tooling like Renovate Bot and Dependabot automatically parse semver ranges to open pull requests when new patch or minor versions are published. However, maintainers occasionally introduce accidental breaking changes in minor releases. For mission-critical enterprise applications, teams often pin exact versions in package.json or rely strictly on package-lock.json with automated integration test suites to prevent unexpected runtime regressions.

In addition to standard caret and tilde ranges, package.json supports advanced semver specifiers like comparison operators (>=1.2.0 <2.0.0), hyphen ranges (1.0.0 - 1.5.0), and wildcards (1.x). Running npm outdated checks your installed dependency versions against latest registry releases, highlighting current, wanted, and latest version numbers so you can plan upgrades deliberately without breaking compatibility.

## Watch out

- Never assume third-party library authors adhere strictly to SemVer; occasionally a minor release accidentally introduces a breaking change.
- Rely on `package-lock.json` to guarantee that all environments resolve identical package versions.

## Remember

- Semantic versions format: `MAJOR.MINOR.PATCH`.
- Caret (`^`) allows compatible minor and patch updates; Tilde (`~`) allows only patch updates.
- In pre-1.0 software (`0.x.y`), minor version bumps can contain breaking changes.
