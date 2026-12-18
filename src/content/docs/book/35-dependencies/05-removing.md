---
title: "35.5. Removing"
description: "snello remove takes a library out of snello.mod and the lock file, once no file of the module imports it."
---
`snello remove NAME...` takes requirements out of `snello.mod` and the lock file:

```text
$ snello remove regexp
snello remove: regexp is still imported, at /home/me/app/main.snello:5: remove the imports first
```

It refuses while any file under the module imports the library, so removing never leaves a program that does not build. It looks wider than a build reaches, not narrower. These all count:

- test files;
- files for every platform;
- a directory under `_`;
- a module nested in yours;
- a file with a syntax error.

So at worst it asks you to look at an import a build would not have used. Once nothing imports the library:

```text
$ snello remove regexp
removed regexp
```
