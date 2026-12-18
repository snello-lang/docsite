---
title: "35.3. The lock file"
description: "snello.lock records the commit and hash of every library a program builds against, and stops a build when a release was replaced."
---
The build writes `snello.lock` beside `snello.mod`. It holds one line for every module the program reaches by version, the libraries your libraries require included:

```text
https://github.com/snello-lang/regexp 0.2.0 3f2a9c1d0b47e5f1a2c3d4e5f60718293a4b5c6d h1:5dHbI9mL3x2s8k4yVq0wQ2xR0Tn1v8dGJm1a0Lq9f3E=
```

Each line holds:

1. the repository;
2. the version;
3. the commit the tag named when it was first fetched;
4. a SHA-256 hash of the library's files.

Commit the file with `snello.mod`, for a program and for a library alike. You never edit it: the build adds a line for a new dependency, drops a line no longer needed, and leaves the file alone otherwise.

Every build checks each library against its line. A copy in your cache that changed, or that does not match the lock file, is fetched again. A tag that its author moved to other code stops the build, with both commits:

```text
snello.lock: https://github.com/snello-lang/regexp 0.2.0 was locked at commit 3f2a9c1d0b47, h1:5dHbI9mL3x2s8k4yVq0wQ2xR0Tn1v8dGJm1a0Lq9f3E=, and the tag v0.2.0 now names commit 8e01d77a52c9, h1:29B5NtbCer7WpvmUngwnOIx3H72d/VemNIfrDOt8rtE=:
the tag was moved to other code, or the repository rewritten; if the change is meant, remove the line and build again
```

That is the lock file doing its job: someone replaced the release you built against, and the build will not quietly build something else. Look at the two commits in the repository. If the change is meant, remove that one line from `snello.lock` and build again.
