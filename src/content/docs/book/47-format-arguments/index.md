---
title: "47. Format arguments: fmt.Args"
description: "fmt.Printf(\"%s has %d items\\n\", name, n) takes a format and its arguments, and the compiler checks the format against them where the call is written."
---
`fmt.Printf("%s has %d items\n", name, n)` takes a format and its arguments, and the compiler checks the format against them where the call is written. A function of your own can be called the same way: give it a last parameter of type `fmt.Args`.

```snello ignore
struct Logger {
	verbose bool
}

func (l ref Logger) Debug(a fmt.Args) {
	if l.verbose {
		fmt.Printf(a)
	}
}

l.Debug("%s has %d items\n", name, n)    // checked here, as Printf is
l.Debug("%s has %d items\n", n, name)    // l.Debug format %s takes a string, not int
```

[`examples/logging/`](https://github.com/snello-lang/snello/tree/main/examples/logging) is a logger with levels written this way, and [`compiler/internal/backendtest/testdata/format-args.snello`](https://github.com/snello-lang/snello/blob/main/compiler/internal/backendtest/testdata/format-args.snello) runs every form of call this chapter shows, in release and debug builds.
