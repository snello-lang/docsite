---
title: "37.2. Reading the documentation"
description: "How snello doc names a package or a name in it, and what a package's overview and a name's page print."
---
`snello doc` prints the documentation of a package, of a name in it, or of a member of a type:

```text
snello doc                      the package in the current directory
snello doc strings              a package: its comment, and a line for each exported name
snello doc json                 a package by the last element of its path, encoding/json, when one package has it
snello doc strings.Builder      a name: its declaration and comment, its methods, the functions that make one
snello doc strings.Builder.Len  a method, a field, a variant, or a function of the type
snello doc Builder              a name looked for in the current package, then in the standard library
snello doc builtin.Option       a predeclared name
snello doc builtin.map          a form the language writes with its own syntax, or a keyword: map, slice, ref, try, spawn, match
snello doc -all strings         every exported name with its comment
snello doc -u strings           the unexported names too
```

You name a package as an import names it: `strings`, `unicode/utf8`, or a package of your module or of a dependency. You can also name it by its directory, `./geo`.

An overview lists the package's constants and variables, its functions, and its types. Under each type it lists the functions that make one, its functions of the type and its methods:

```text
$ snello doc strings
package strings // import "strings"

Package strings builds and transforms text.
...

func Join(parts ref []string, sep ref string) string
func Repeat(s ref string, n int) string?
...

struct Builder { ... }
    func (b ref Builder) Len() int
    func (b mut Builder) WriteString(s ref string)
    ...

struct Reader impl io.Reader { ... }
    func NewReader(s string) Reader
    func (r mut Reader) Read(buf mut []byte) Result<int, io.Error>
```

A name's page prints its declaration, its comment under it, and what belongs to it:

- A struct shows its exported fields, with their comments, defaults and attributes, and says when it has others.
- An enum shows its variants.
- A trait shows its methods and lists the types that implement it, in the standard library and in your module. For a predeclared trait, it lists the predeclared types too.

Here are a struct's page and a trait's:

```text
$ snello doc strings.Builder
struct Builder {
    // Has unexported fields.
}
    A Builder accumulates text piece by piece and gives it back as one
    string, ...

func (b ref Builder) Len() int
func (b mut Builder) WriteString(s ref string)
...

$ snello doc io.Reader
trait Reader {
    func (r mut Self) Read(buf mut []byte) Result<int, Error>
}
    A Reader is a source of bytes: ...

Implemented by:
    bufio.Reader, bytes.Buffer, net.Conn, os.File, os/exec.Pipe, strings.Reader
```

A function that returns a type, as `T`, `*T`, `T?` or `Result<T, E>`, is listed under that type, as the way to make one.

A name with no package is looked for in the current directory's package, then in every standard package. When several packages have it, the command says which: `snello doc: Reader is in bufio, io and strings`. A package and a dot settle it.

When a name or a package is not found, the command says so and exits 1.

The files of a package are chosen for the platform the command runs on, as a build for it chooses them.
