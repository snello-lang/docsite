---
title: "35.1. Using a library"
description: "How snello add requires a library by its repository's address, how a program imports it, and how a repository's address is written."
---
In a module, `snello add` requires a library by its repository's address. [A first module](/book/02-getting-started/02-a-first-module/) starts a module with `snello new` or `snello init`. The library, versions and commits on this chapter's pages are examples; the commands print the same lines for your own.

```text
$ snello add https://github.com/snello-lang/regexp
required regexp https://github.com/snello-lang/regexp 0.2.0
```

`add` does four things:

1. It asks the repository for its releases, and takes the latest.
2. It fetches that release.
3. It reads the name the library gives itself in its own `snello.mod`: `module regexp`.
4. It writes one line into yours:

```toml
module app

snello 0.1.0

require regexp https://github.com/snello-lang/regexp 0.2.0
```

The program then imports the library by that name, and a package inside it by a path under the name:

```snello ignore
package main

import (
	"fmt"
	"regexp"
)

func main() {
	re := regexp.MustCompile(`a+b`)
	fmt.Println(re.MatchString("aaab"))
}
```

`snello build`, `run` and `test` work as before. The first build on a machine fetches what it lacks, and every build after finds it in the module cache.

You can also write the `require` line by hand. `add` is the way that checks for you:

- it checks the name, the address and the version before it asks the repository anything;
- it fetches and locks before it changes the file;
- it leaves `snello.mod` as it was when anything fails, or when you stop it part way.

## Another name

To import a library under another name, give the name before the address, `snello add re https://github.com/snello-lang/regexp`, and import `"re"`. Two libraries that call themselves by one name can then live in one program.

- A library with no `snello.mod` at all names itself nowhere, and `add` asks you for the name: `names itself nowhere, with no snello.mod: give the name to require it by`.
- A library whose `snello.mod` has no `module` line is refused, as every module file without one is.
- The name must not be a directory of your module, since `import "regexp"` would then name both.
- The name must not be your module's own name, which names your module's root.

## The address

The address is the repository's URL with its scheme: `https://` or `ssh://` and a host, or `file:///` and a path for a repository on your own disk. It is written one way, so that one repository is one module:

- the host in lower case;
- no `/` at the end;
- no `.` or `..` in the path;
- no password, which would end up in the lock file. Let git's own credentials hold it.
