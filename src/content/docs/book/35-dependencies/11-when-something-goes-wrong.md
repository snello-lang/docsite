---
title: "35.11. When something goes wrong"
description: "The messages the dependency commands and the build print, what each means, and what to do about it."
---
Each message below is what a dependency command or a build prints, with what it means and what to do about it.

| The message | What it means, and what to do |
|---|---|
| `fetching URL VERSION needs git, which is not found: install it with …`, or `listing the releases of URL needs git, …` | Install git with the command named; `snello doctor` checks it too |
| `fetching URL VERSION: …` with git's words | The repository or the tag cannot be reached: check the URL, the tag `vVERSION`, and your access |
| `listing the releases of URL: …` with git's words | `add` with no version, or `update`, cannot reach the repository: check the URL and your access |
| `malformed version "v1.0.0": a version is MAJOR.MINOR.PATCH, …` | Write the version without the `v`, `1.0.0`; the tag keeps it |
| `URL has no release tag, vMAJOR.MINOR.PATCH: name a version` | The repository has no release: name a version, a pre-release among them |
| `… was locked at commit A, … and the tag vVERSION now names commit B` | The tag was moved after you locked it: see [The lock file](/book/35-dependencies/03-the-lock-file/) |
| `… the commit's files now hash …: only two commits sharing one id make that` | The repository's history is not what it was; remove the line only if you trust it |
| `URL is required at V1 by X and at V2 by Y; a program builds against one` | Two incompatible versions: see [When two libraries want one library](/book/35-dependencies/07-when-two-libraries-want-one-library/) |
| `… requires NAME by a directory, …, which a module fetched by version cannot reach` | A published library requires a module on its author's disk: its author must require it by version |
| `… requires NAME from URL, a repository on its author's disk, which a module fetched from a host cannot reach` | A published library requires a `file:///` repository: its author must require one on a host |
| `NAME is still imported, at FILE:LINE: remove the imports first` | `snello remove` refuses while the library is used |
| `NAME is not required by snello.mod` | `snello remove` was given a name `snello.mod` has no line for |
| `NAME is not required by version in snello.mod` | `snello update` was given a name required by a directory, or not at all |
| `NAME is required already, from …: remove it first` | `snello add` will not replace a requirement from another repository or a directory |
| `NAME is a directory of the module, …: require it under another name` | An import of the name would mean both the directory and the library |
| `NAME is not a name snello.mod requires by version: give the module's URL, …` | `snello deps -why` takes a name your file requires, or a URL `snello deps` lists |
| `URL is not required by version` | `snello deps -why` was given a URL no module of the program reaches |
| `a repository is named by its URL, …` | The address breaks one of the rules in [The address](/book/35-dependencies/01-using-a-library/#the-address) |
