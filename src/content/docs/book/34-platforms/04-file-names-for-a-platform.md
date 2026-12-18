---
title: "34.4. File names for a platform"
description: "A package keeps code for one system in a file named for it, poll_linux.snello, which is built for that system only."
---
A package that does something differently on each system writes a file for each, and names it for its platform. A file without a platform in its name is built for every platform, and `_unix` names Linux and macOS together:

```text
poll/
	poll.snello            every platform
	poll_unix.snello       Linux and macOS
	poll_windows.snello    Windows
```

`poll_linux.snello` and `poll_darwin.snello` would each be built for that system alone. A file named for a system Snello does not build for, `poll_freebsd.snello`, is left out.

The same names choose a package's C files, as [C that differs between systems](/book/15-binding-c/05-c-that-differs-between-systems/) shows. The full rule, with a processor in the name, is in [Packages](/book/02-getting-started/08-packages/).
