---
title: "32.8. The cache"
description: "What snello keeps in its cache directory, how it keeps the cache small without a command, and how builds share it."
---
`snello` keeps what it need not make twice in one directory, its cache: the one `SNELLO_CACHE` names, as [Environment](/book/32-the-snello-command/07-environment/) says. A build reads from it what an earlier build made, which is why the second build of a program is so much faster than the first. It holds:

- the runtime, compiled once for each compiler and set of options;
- each standard package, compiled and checked once;
- the optimized code of a release build's link, so that a build after an edit compiles again only what the edit changed;
- what `snello debug` gives the debugger, and the copies of the standard library's sources an editor opens when you go to a definition in it;
- a few small records, such as each compiler's version.

Each version of Snello keeps its own part, in a directory named after it. What one `snello` binary made for itself alone is under `builds/` there, in a directory named by a hash of the binary's path, size and time, because two binaries can have the same version and compile differently:

```text
snello/
  0.1.2/
    runtime/
    builds/776d701e61b70d78434126aad50317db/
    ...
```

Nothing in the cache is needed. Remove the directory whenever you like: the next build makes again what it uses, a little slower once. `SNELLO_CACHE=off` builds everything from source each time and keeps nothing.

The cache is kept for you, with no command to run and nothing to set:

- **What you use stays.** A build that reads an entry marks it as used.
- **A new version removes what the old one left.** The first command a new `snello` runs, even `snello version`, removes the directory of the version it replaced. The install script runs one, so an upgrade leaves nothing behind. A version still installed somewhere else on your machine keeps its directory. The first build with a new version takes a little longer, because it starts with an empty cache.
- **What you stopped using goes.** At most once an hour, as a build ends, `snello` looks the cache over and removes every entry no build has used for five days.
- **It does not grow without end.** Past 50 MB the look also removes the entries least recently used, until the cache is under it.

Builds running at the same time share the cache safely: a build finds an entry complete or not at all, and an entry removed while a build was about to read it is simply made again.

Give `SNELLO_CACHE` a directory that is for Snello alone. `snello` marks the cache it keeps with a file named `CACHEDIR.TAG`, which backup programs also read to leave a cache out of a backup. It cleans only its own directories in a directory it has marked. It never cleans a directory that held anything else when it first looked: there the cache still works, and only grows. So a variable set to the wrong directory by mistake costs you nothing of your own.
