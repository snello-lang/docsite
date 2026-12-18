---
title: "23. Default field values"
description: "Default field values in Snello: a struct field declares the value a literal that leaves it out takes, which is how a function takes settings."
---
A struct field may declare a default after its type. A literal that leaves the field out takes it:

```snello
# package main
#
# import "fmt"
#
struct Server {
	host    string = "localhost"
	port    int = 8080
	backlog int
	verbose bool = true
}

# func main() {
s := Server{backlog: 16}     // localhost, 8080, 16, true
t := Server{port: 9000}      // localhost, 9000, 0, true
# 	fmt.Println(s.host, s.port, s.backlog, s.verbose)
# 	fmt.Println(t.host, t.port, t.backlog, t.verbose)
# }
```

```text
localhost 8080 16 true
localhost 9000 0 true
```

A setting left out is then a value the type chose, not the zero Go would give: `verbose` above is `true` unless a literal says otherwise.

This is how a Snello function takes settings. It takes them as such a struct, every setting named, in any order, any of them skipped. There are no default parameters, no overloads and no builder:

```snello no_run
# package main
#
# import (
# 	"io"
# 	"os"
# )
#
# func run() Result<(), io.Error> {
# 	path := "log.txt"
f := os.OpenOptions{Write: true, Append: true, Create: true}.Open(ref path)?
# 	return Ok(())
# }
#
# func main() {
# 	run()
# }
```

This chapter shows what a default may be, which value a field left out takes, why a struct with defaults has no zero value, and what defaults cost. By its end you can declare a struct of settings whose fields a caller sets only when it wants something other than the default.

The reasoning behind default field values is in the design note [Syntax conventions](https://github.com/snello-lang/snello/blob/main/_docs/design/00-syntax-conventions.md#default-field-values).
