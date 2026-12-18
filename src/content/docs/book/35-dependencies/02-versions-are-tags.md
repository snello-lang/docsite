---
title: "35.2. Versions are tags"
description: "A version is a Semantic Versioning version that names a git tag, and how snello add chooses one or changes it."
---
A version is a Semantic Versioning version, `0.2.0`, and it names the repository's tag `v0.2.0`. That is the whole contract:

- a library's author releases a version by pushing a tag;
- a program builds against that tag and nothing else, never a branch, even one named like the tag.

`snello add URL` takes the latest release: the highest tag `vMAJOR.MINOR.PATCH` with no pre-release. A pre-release, `0.3.0-rc.1`, is never chosen for you. Name it to use it: `snello add regexp URL 0.3.0-rc.1`.

For a library required already, `add` with no version raises it to the latest release, whatever its major version, as asking for the latest means. It never lowers it: a requirement at the latest release, or at a pre-release above it, is kept:

```text
regexp https://github.com/snello-lang/regexp 0.2.0 is required already
```

Naming a version changes the version of a library required already, down as well as up:

```text
$ snello add regexp https://github.com/snello-lang/regexp 0.1.4
regexp https://github.com/snello-lang/regexp 0.2.0 -> 0.1.4
```
