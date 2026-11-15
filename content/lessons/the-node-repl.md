---
slug: the-node-repl
title: "The Node.js REPL"
topic: runtime-architecture
kind: tool
summary: "The interactive Read-Eval-Print Loop allows instant JavaScript evaluation, debugging, and experimentation in the terminal."
tags: [repl, terminal, cli, debugging]
related: [running-node-scripts, what-is-nodejs, lts-vs-current-releases]
---
> **In one line:** The Node.js REPL is an interactive command-line environment for testing JavaScript snippets, evaluating expressions, and inspecting APIs.

## The idea

When experimenting with a new standard library method or testing a regular expression, creating a new file, saving it, and running it can feel cumbersome.

Node includes a built-in **REPL** (**R**ead-**E**val-**P**rint **L**oop). When you run `node` with no arguments in your terminal, it opens an interactive prompt. Every line you type is:
1. **Read**: parsed as JavaScript code.
2. **Evaluated**: executed within the current V8 context.
3. **Printed**: formatted and displayed with colorized output.
4. **Looped**: returns to wait for your next command.

| REPL Command | Purpose |
|---|---|
| `.help` | Displays a list of all available dot commands |
| `.break` / `.clear` | Exits multi-line entry mode without executing |
| `.editor` | Opens multi-line editor mode for pasting code blocks |
| `.exit` | Closes the REPL session (or press Ctrl+C twice) |
| `_` (underscore) | Holds the result of the previously evaluated expression |

The REPL is an essential tool for rapid prototyping, inspecting unfamiliar third-party libraries, verifying date parsing edge cases, and testing cryptographic hash outputs without creating disposable throwaway files on disk.

## See it

Open the REPL by typing `node` in your terminal:

```bash
$ node
Welcome to Node.js v22.12.0.
Type ".help" for more information.
> 2 ** 8
256
> _ + 4
260
> const greeting = 'Hello, Node!';
undefined
> greeting.toUpperCase()
'HELLO, NODE!'
> .exit
```

The special variable `_` (underscore) captures the result of the last evaluated expression, making iterative calculations seamless.

## Go deeper

The REPL supports top-level `await` automatically. You can directly fetch web endpoints or inspect asynchronous file operations without wrapping your code in an asynchronous function:

```javascript
// Inside the Node.js REPL prompt:
> const res = await fetch('https://api.github.com/zen');
> const quote = await res.text();
> console.log(quote);
```

Tab completion is also supported: pressing Tab twice on any object displays all available methods, properties, and prototype functions.

You can customize the REPL programmatically using the built-in `node:repl` module. You can instantiate custom REPL servers, pre-populate global variables with database connection pools, define custom prompt strings, and attach custom dot-commands via `replServer.defineCommand('status', { ... })`. History is automatically preserved across sessions in `~/.node_repl_history`, allowing you to use the up and down arrow keys to recall past commands across different terminal launches.

## Watch out

- Variables declared with `const` or `let` cannot be re-declared within the same REPL session unless you clear context.
- The REPL evaluates code in a shared global scope; test code here before committing it to production files.

## Remember

- Start the interactive REPL anytime by typing `node` with no arguments.
- The underscore variable `_` automatically stores the return value of the previous command.
- Top-level `await` and tab completion work out of the box in the REPL.
