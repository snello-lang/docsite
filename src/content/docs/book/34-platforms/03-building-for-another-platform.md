---
title: "34.3. Building for another platform"
description: "snello build -target builds a program for a platform other than the one you are on."
---
`-target` builds a program for a platform other than the one you are on:

```sh
snello build -target windows/amd64 hello.snello
```

A program built for Windows, from any system, is named with `.exe`: `hello.exe`. It carries Microsoft's C runtime inside it, so it needs nothing installed beside it.

What each pair of systems needs, the linker and the target's system files, is in [Building for another platform](/book/02-getting-started/05-building-for-another-platform/), and the variables that name them in [Environment](/book/32-the-snello-command/07-environment/).
