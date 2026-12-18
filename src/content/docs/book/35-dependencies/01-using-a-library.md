---
title: "35.1. Using a library"
description: "In a module (chapter 2 starts one with snello new or snello init), snello add requires a library by its repository's address:"
---
In a module (chapter 2 starts one with `snello new` or `snello init`), `snello add` requires a library by its repository's address:

```
$ snello add https://github.com/snello-lang/regexp
required regexp https://github.com/snello-lang/regexp 0.2.0
```

`add` asks the repository for its releases, takes the latest, fetches it, reads the name the library gives itself in its own `snello.mod`, `module regexp`, and writes one line into yours:

```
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

`snello build`, `run` and `test` work as before. The first build on a machine fetches what it lacks; every build after finds it in the module cache. You can also write the `require` line by hand; `add` is the way that checks the name, the address and the version before it asks the repository anything, fetches and locks before it changes the file, and leaves `snello.mod` as it was when anything fails, or when you stop it part way.

To import a library under another name, give it before the address, `snello add re https://github.com/snello-lang/regexp`, and import `"re"`: two libraries that call themselves by one name can then live in one program. A library with no `snello.mod` at all names itself nowhere, and `add` asks you for the name, `names itself nowhere, with no snello.mod: give the name to require it by`; one whose `snello.mod` has no `module` line is refused, as every module file without one is. The name must not be a directory of your module, since `import "regexp"` would then name both, nor your module's own name, which names your module's root.

The address is the repository's URL with its scheme: `https://` or `ssh://` and a host, or `file:///` and a path for a repository on your own disk. It is written one way, so that one repository is one module: the host in lower case, no `/` at the end, no `.` or `..` in the path, and no password, which would end up in the lock file; let git's own credentials hold it.
