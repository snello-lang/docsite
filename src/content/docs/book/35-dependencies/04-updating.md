---
title: "35.4. Updating"
description: "snello update raises dependencies to their latest compatible releases, and what compatible means before and after 1.0.0."
---
`snello update` raises every dependency the module requires by version to its latest compatible release:

```text
$ snello update
regexp https://github.com/snello-lang/regexp 0.2.0 -> 0.2.3
```

Compatible means what Semantic Versioning promises, which the first number that is not zero carries:

| Version | Stays within | Example |
|---|---|---|
| from `1.0.0` | the same major version | `1.4.0` may become `1.6.2`, but not `2.0.0` |
| before `1.0.0`, where a minor release may break things | the same minor version | `0.2.0` may become `0.2.3`, but not `0.3.0` |
| before `0.1.0` | the same patch version | `0.0.3` is never raised |

`snello update NAME...` raises only the dependencies named. `snello update -major` takes the latest release whatever its major version. Do that on purpose, since the library's API may have changed.

`update` raises what your `snello.mod` requires. A library that one of your libraries requires is raised by raising that library, or by requiring it yourself at a higher version, which the build then takes.
