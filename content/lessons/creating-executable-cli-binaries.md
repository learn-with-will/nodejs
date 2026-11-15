---
slug: creating-executable-cli-binaries
title: "Creating Executable CLI Binaries"
topic: testing-tooling-production
kind: tool
summary: "Add the #!/usr/bin/env node shebang, configure the bin field in package.json, and install CLI tools locally with npm link."
tags: [cli, bin, shebang, tooling]
related: [parsing-cli-flags-with-parseargs, environment-config-and-node-env, containerizing-node-with-docker]
---
> **In one line:** Add a shebang line to your entry file and configure the bin field in package.json to turn a script into an executable CLI command.

## The idea

Turning a Node.js script into a command-line tool executable directly from the shell (like `my-tool create` instead of `node path/to/script.js`) requires three steps:

1. **The Shebang Line**: The very first line of your executable file must be `#!/usr/bin/env node`. This tells the operating system's process launcher to execute this file using the `node` binary found on the user's `PATH`.
2. **The `bin` field in `package.json`**: Maps the CLI command name to the relative path of the executable file.
3. **Execution Permissions**: Marking the file as executable on Unix systems (`chmod +x bin/index.js`).

| Step | Configuration | Purpose |
|---|---|---|
| Shebang | `#!/usr/bin/env node` on Line 1 | Instructs shell to use Node runtime |
| `package.json` | `"bin": { "my-cli": "./bin/cli.js" }` | Defines the command name |
| Local Link | `npm link` | Creates global symlink for local testing |

## See it

Configuring a complete CLI executable package:

```json
{
  "name": "project-scaffolder",
  "version": "1.0.0",
  "type": "module",
  "bin": {
    "scaffold": "./bin/cli.js"
  }
}
```

The executable file (`bin/cli.js`):

```javascript
#!/usr/bin/env node

console.log('Project Scaffolder v1.0.0');
const projectName = process.argv[2] || 'my-app';
console.log(`Creating project template: ${projectName}...`);
```

Testing your CLI locally with `npm link`:

```bash
# Make file executable (POSIX)
chmod +x bin/cli.js

# Create local symlink in your global npm prefix
npm link

# Now run the command directly from ANY directory!
scaffold my-new-api
# Output:
# Project Scaffolder v1.0.0
# Creating project template: my-new-api...
```

## Go deeper

When someone installs your package globally via `npm install -g project-scaffolder` or runs it via `npx project-scaffolder`, npm reads the `bin` map and creates an executable symlink in the system's global `bin` folder (or generates `cmd` and PowerShell wrappers on Windows).

## Watch out

- The `#!/usr/bin/env node` shebang MUST be on line 1, column 1; even a single leading blank line or comment breaks OS shebang detection.
- Save executable files with Unix line endings (`LF`); Windows line endings (`CRLF`) cause Unix shells to fail with `env: node\r: No such file or directory`.

## Remember

- Start executable CLI files with `#!/usr/bin/env node`.
- Map command names to files using the `bin` field in `package.json`.
- Test local CLI tools in development using `npm link`.
