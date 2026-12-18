---
title: "35.10. Publishing a library"
description: "A library is a module like any other: a directory with snello.mod and its packages, in a git repository."
---
A library is a module like any other: a directory with `snello.mod` and its packages, in a git repository. Its `module` line is the name a program requires it by when `snello add` is given none, and the name your README tells your users to import; a library of one package keeps it at the root, which that name imports. To release a version, tag a commit and push the tag:

```
$ git tag v0.2.0
$ git push origin v0.2.0
```

Three rules keep your users' builds working:

- **Never move a tag.** A release is the tag's commit forever; every program that built against it has its commit and hash in its lock file and will refuse the moved tag. Release a new version instead.
- **Require by version.** A library fetched by version cannot require a module by a directory, which exists only on your disk; and a library published on a host cannot require a `file:///` repository.
- **Mind Semantic Versioning.** A change that breaks your API takes a new major version, and before `1.0.0` a new minor version, so that `snello update` never raises a program into a break.
