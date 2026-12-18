---
title: Install Snello
description: Install the snello command on Linux, macOS or Windows.
---

Snello is one program, `snello`, which carries the runtime and the standard library inside it, with clang beside it to compile what it writes.

## The one line

Linux and macOS:

```sh
curl -fsSL https://raw.githubusercontent.com/snello-lang/snello/main/release/install.sh | sh
```

Windows, in PowerShell 5.1 or later:

```powershell
irm https://raw.githubusercontent.com/snello-lang/snello/main/release/install.ps1 | iex
```

The installer selects the latest release, or the newest pre-release before the first stable release. It verifies the archive against the release checksums, verifies its provenance when the GitHub CLI is signed in, and runs `snello doctor`. If clang is missing, the installer can offer to install it.

## Your first program

```sh
snello new hello
cd hello
snello run .
```

[Getting started](/book/02-getting-started/) takes it from there, and [the `snello` command](/book/32-the-snello-command/) has every command.

## Other ways

- **Release archives:** every release, with its checksums, signatures and software bill of materials, is on the [releases page](https://github.com/snello-lang/snello/releases).
- **From source:** clone the [repository](https://github.com/snello-lang/snello) and run `go build -o bin/snello ./cmd/snello` with Go 1.27.2 or later.
- **Everything else:** upgrades, uninstalling, verifying a download and which releases are supported are in [Installing Snello](/book/38-installing/).

## Platforms

Linux, macOS and Windows, on x86-64 and arm64. [Platforms](/book/34-platforms/) lists what each guarantees and the Linux environments supported.

## Your editor

The [VS Code extension](https://github.com/snello-lang/vscode-extension) highlights Snello and starts `snello lsp`, the language server built into the `snello` command: errors as you type, checked quick fixes, hover, go to definition, references, rename, completion and formatting.
