---
title: "35.7. When two libraries want one library"
description: "How the build chooses one version of a library that two modules require, and what it says when their versions are not compatible."
---
A program builds against one version of each repository. When two modules require it at different versions, the build takes the higher:

- each requirement is the oldest version its module was tested with;
- so the higher one is the oldest that every module accepts.

The choice depends only on what the modules require, never on what was released yesterday, so every machine makes the same one.

Two versions that are not compatible cannot both be met: `1.x` and `2.x`, `0.2.x` and `0.3.x`, or `0.0.3` and `0.0.4`. The build says who requires which:

```text
https://github.com/snello-lang/regexp is required at 0.2.1 by https://github.com/x/scan 1.0.0 and at 0.3.0 by the program; a program builds against one
```

Require the version the other module accepts, or update the other module to a release that accepts yours.

A version that lost the selection, an older release some library still names, is never built. So what it in turn requires never stops your build.
