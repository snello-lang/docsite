---
title: "23. Default field values"
description: "A struct field may declare a default after its type."
---
A struct field may declare a default after its type. A literal that leaves the field out takes it:

```snello ignore
struct Server {
	host    string = "localhost"
	port    int = 8080
	backlog int
	verbose bool = true
}

s := Server{backlog: 16}     // localhost, 8080, 16, true
t := Server{port: 9000}      // localhost, 9000, 0, true
```

A setting left out is then a value the type chose, not the zero Go would give: `verbose` above is `true` unless a literal says otherwise. This is how a Snello function takes settings. It takes them as such a struct, every setting named, in any order, any of them skipped. There are no default parameters, no overloads and no builder:

```snello ignore
f := os.OpenOptions{Write: true, Append: true, Create: true}.Open(ref path)?
```

[`compiler/internal/backendtest/testdata/defaults.snello`](https://github.com/snello-lang/snello/blob/main/compiler/internal/backendtest/testdata/defaults.snello) is the program this chapter is cut from, run in release and debug builds.
