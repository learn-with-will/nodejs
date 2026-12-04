---
slug: creating-executable-cli-binaries
title: "Executable CLI binaries"
topic: cli-tools
kind: task
summary: "Turn a Node.js script into a global or npx-runnable command using a #!/usr/bin/env node shebang and package.json bin."
goal: "Configure a #!/usr/bin/env node shebang and package.json bin mapping to publish and run an executable Node.js CLI."
requires: [parsing-cli-flags-with-parseargs]
aliases: []
api: ["#!/usr/bin/env node", "package.json bin", "npm link"]
tags: [cli, bin, shebang, npm]
related: [parsing-cli-flags-with-parseargs, npm-scripts-and-lockfiles]
---
## Why you need it

> **Key idea:** Adding a **`#!/usr/bin/env node`** shebang and a **`"bin"`** field in `package.json` turns `node cafe-cli.js` into a real `cafe` command.

Baristas should not need to remember where `cafe-cli.js` lives on disk or type `node path/to/cafe-cli.js` every morning. Packaging the script as an executable binary lets anyone run `cafe "Oat Latte" --oat` from any directory.

> **Shebang:** the `#!/usr/bin/env node` line at row 1 of a script telling POSIX shells which interpreter should execute the file.

## Adding the shebang and `"bin"` mapping

> **Key idea:** Place `#!/usr/bin/env node` on **line 1** (with LF line endings), mark the file executable on POSIX, and declare `"bin"` in `package.json`.

```javascript
// bin/cafe.js
#!/usr/bin/env node
import { parseArgs } from "node:util";

const { positionals, values } = parseArgs({
  options: { oat: { type: "boolean", default: false } },
  allowPositionals: true,
});

console.log(`Order: ${positionals[0] || "Espresso"}${values.oat ? " (oat)" : ""}`);
```

```json
// package.json
{
  "name": "corner-cafe-cli",
  "version": "1.0.0",
  "type": "module",
  "bin": {
    "cafe": "./bin/cafe.js"
  }
}
```

When npm installs a package with `"bin"`, it symlinks `./bin/cafe.js` into `node_modules/.bin/cafe` on Linux/macOS and automatically generates a `.cmd` / PowerShell shim on Windows so `cafe` works cross-platform.

## Testing locally with `npm link`

> **You might think:** You have to publish a CLI to the public npm registry before testing the `cafe` command name locally.
>
> **Actually:** Running **`npm link`** inside your project folder symlinks your local CLI globally so you can invoke `cafe` from any terminal directory right away.

| Platform / Step | Command | Purpose |
|---|---|---|
| Make script executable (macOS/Linux) | `chmod +x bin/cafe.js` | Grants execute permission |
| Link locally during development | `npm link` | Installs `cafe` command globally pointing to your local folder |
| Remove local link later | `npm unlink -g corner-cafe-cli` | Cleans up the global symlink |

## Try it

Inside a test CLI folder with `bin/cafe.js` and `package.json`, run `npx . "Mocha" --oat` (or `npm link` followed by `cafe "Mocha" --oat`):

```bash
node ./bin/cafe.js "Mocha" --oat
```

Verify the script runs with zero errors and prints `Order: Mocha (oat)`.

## Common mistakes

- **Saving `bin/cafe.js` with CRLF (`\r\n`) line endings:** Linux fails with `/usr/bin/env: 'node\r': No such file or directory`; always use LF (`\n`) for bin files.
- **Putting comments or blank lines above `#!/usr/bin/env node`:** the shebang must be the very first two bytes (`#!`) on line 1.
- **Forgetting `chmod +x` before publishing:** npm warns or installs a non-executable binary on Unix systems if execute bits are missing.

## Recap

- Start CLI entry files with `#!/usr/bin/env node` on line 1 using LF (`\n`) line endings.
- Map command names to files under `"bin"` in `package.json` so npm sets up cross-platform shims automatically.
- Use `npm link` (or `npx .`) to test your executable CLI command locally before publishing.

**You have finished chapter 13.** Next, chapter 14 covers automated testing with Node.js's built-in `node:test` runner and `node:assert`.
