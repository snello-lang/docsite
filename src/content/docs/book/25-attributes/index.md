---
title: "25. Attributes"
description: "An attribute is a typed constant written on a field, a variant or a type, for a reflecting function (chapter 24) to read while the program is compiled."
---
An attribute is a typed constant written on a field, a variant or a type, for a reflecting function (chapter 24) to read while the program is compiled. A program declares its own, and a library declares its own, side by side on one field:

```snello ignore
type Usage string impl Attribute                     // a line of help
struct Range impl Attribute { min int; max int }     // the bounds of a number
struct Secret impl Attribute {}                      // a value never printed

struct Options {
	Port    int = 8080   @Usage("the port to listen on") @Range{min: 1, max: 65535} @json.Name("port")
	Verbose bool         @Usage("print each request")
	Token   string       @Secret @json.Skip
}
```

The program's `usage<T>` reads `Usage` and `Secret` to print its help, its `check<T>` reads `Range` to refuse a value out of bounds, and `encoding/json` reads `json.Name` and `json.Skip`; none sees the others' attributes. Each is written once, as a generic function over any struct, and the compiler writes the help text and the bounds into the code it compiles for `Options` as constants. Nothing of an attribute is kept when the program runs:

```
  -Port  the port to listen on
  -Verbose  print each request
  -Token  (secret)

Some("Port")
Ok("{\"port\":70000,\"Verbose\":true}")
```

[`compiler/internal/backendtest/testdata/attrs-program.snello`](https://github.com/snello-lang/snello/blob/main/compiler/internal/backendtest/testdata/attrs-program.snello) is that program, and `attrs.snello` the one the rest of this chapter is cut from, both built in release and debug builds.
