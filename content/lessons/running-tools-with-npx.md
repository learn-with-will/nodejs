---
slug: running-tools-with-npx
title: "Executing Packages with npx"
topic: modules-packages
kind: tool
summary: "Run local node_modules binaries and one-off remote packages without global installations using npx."
tags: [npx, cli, npm, tooling]
related: [npm-scripts-automation, npm-init-and-package-json, package-lock-and-npm-ci]
---
> **In one line:** npx executes local project binaries or one-off packages directly from the npm registry without permanent global installation.

## The idea

Historically, when developers wanted to run a command-line tool (such as `create-react-app`, `prisma`, or `typescript`), they either:
1. Installed the tool globally (`npm install -g <package>`), polluting their system and causing version drift across projects.
2. Wrote tedious relative paths to project binaries: `./node_modules/.bin/tsc`.

Bundled with npm since version 5.2, **`npx`** (**N**ode **P**ackage e**X**ecute) provides a smarter CLI runner that resolves commands through a two-step lookup:

1. **Local lookup**: It first checks if the requested command exists inside your current project's `./node_modules/.bin`. If found, it runs the locally installed project version.
2. **Registry lookup**: If the binary is not installed locally, npx downloads the package to a temporary cache, executes the binary, and discards it when finished.

| Scenario | Command | What happens |
|---|---|---|
| Project CLI execution | `npx eslint src/` | Runs the exact `eslint` version locked in `package.json` |
| Interactive scaffolding | `npx create-next-app@latest` | Downloads latest generator once, runs it, keeps no leftover files |
| Inspecting license info | `npx license-checker` | Runs temporary utility without installing it as a dependency |

## See it

Invoking local and remote CLI tools using npx:

```bash
# 1. Run local project TypeScript compiler without global install
npx tsc --version
# Output: Version 5.7.2 (from local node_modules)

# 2. Run a one-off scaffolding tool without global install
npx degit user/template-repo my-new-project

# 3. Test a specific Node/package version on demand
npx cowsay "Hello from npx!"
```

## Go deeper

Because npx defaults to running the local project version if one exists, it ensures every engineer on your team runs the exact same locked binary version defined in `package-lock.json`, preventing subtle bugs caused by differing global software versions.

To specify an explicit version with npx for one-off commands, append the version tag to the package name:
```bash
npx prettier@3.2.0 --check src/
```

Under the hood, npx queries the npm registry, downloads the package tarball into a local user cache directory (such as ~/.npm/_npx), extracts the executable binary, runs it with the supplied arguments, and preserves system cleanliness. Because it does not modify the global PATH or package.json, npx is ideal for executing one-off database migrations, scaffolding templates, or inspecting outdated packages with npm-check-updates. When running pinned versions in scripts, pass explicit version tags like npx prisma@5.18.0 migrate deploy to prevent surprise upstream updates.

## Watch out

- Running untrusted package commands via `npx <pkg>` executes arbitrary code downloaded from the web; always verify package names carefully.
- If you run npx in an offline environment, remote downloads will fail; ensure packages you depend on daily are added to `devDependencies`.

## Remember

- `npx` executes local project binaries before checking the global npm registry.
- It eliminates the need for global package installations (`npm install -g`).
- One-off generator and scaffolding tools can be executed on demand without cluttering your machine.
