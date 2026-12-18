---
title: "37.2. Reading the documentation"
description: "A package is named as an import names it, strings, unicode/utf8, or a package of the program's module or a dependency's, or by its directory, ./geo."
---
```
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

A package is named as an import names it, `strings`, `unicode/utf8`, or a package of the program's module or a dependency's, or by its directory, `./geo`. An overview lists the package's constants and variables, its functions, and its types, each type with the functions that make it, its functions of the type and its methods under it:

```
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

A name's page prints its declaration, its comment under it, and what belongs to it. A struct shows its exported fields, with their comments, defaults and attributes, and says when it has others; an enum shows its variants; a trait shows its methods and lists the types that implement it, in the standard library and in the program's module, and for a predeclared trait the predeclared types too:

```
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

A function that returns a type, as `T`, `*T`, `T?` or `Result<T, E>`, is listed under that type, as the way to make one. A name with no package is looked for in the current directory's package, then in every standard package; when several have it, the command says which, `snello doc: Reader is in bufio, io and strings`, and a package and a dot settle it. A name or a package that is not found is said so, and the command exits 1.

The files of a package are chosen for the platform the command runs on, as a build for it chooses them.
