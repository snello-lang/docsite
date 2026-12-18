---
title: "32.2. Dependencies"
description: "The commands that add, remove, update, list and fetch a module's dependencies: snello add, remove, update, deps and fetch."
---
Five commands work on the dependencies of the module in the current directory:

| Command | What it does |
|---|---|
| `snello add [NAME] URL [VERSION]` | requires a module from a git repository, at its latest release or at the version named; under the name given, or with none the name in the module's own `module` line |
| `snello remove NAME...` | takes requirements out, and refuses one that a file of the module still imports |
| `snello update [NAME...]` | raises dependencies to their latest compatible releases; with `-major`, past their major versions |
| `snello deps` | prints every dependency, with who requires which version; `snello deps -why NAME` prints the chain that brings one in |
| `snello fetch` | fills the module cache, so that a build needs no network |

Each changes `snello.mod` only when its dependencies still fetch, select and lock after the change. Otherwise it leaves the file as it was.

[Dependencies](/book/35-dependencies/) is the guide to all of them.
