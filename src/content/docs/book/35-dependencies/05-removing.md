---
title: "35.5. Removing"
description: "snello remove NAME..."
---
`snello remove NAME...` takes requirements out of `snello.mod` and the lock file:

```
$ snello remove regexp
snello remove: regexp is still imported, at /home/me/app/main.snello:5: remove the imports first
```

It refuses while any file under the module imports the library, so that removing never leaves a program that does not build. It looks wider than a build reaches rather than narrower: test files, files for every platform, a directory under `_`, a module nested in yours and a file with a syntax error all count, so at worst it asks you to look at an import a build would not have used. Once nothing imports it:

```
$ snello remove regexp
removed regexp
```
