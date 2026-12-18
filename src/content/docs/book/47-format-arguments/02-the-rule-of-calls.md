---
title: "47.2. The rule of calls"
description: "A function whose last parameter is a fmt.Args is called with a checked format and its arguments, or with an Args it was given."
---
A function whose last parameter is of type `fmt.Args` is called in one of two ways:

- **With a format and its arguments** in that parameter's place, `info("%d items", n)`. The format is a string literal or a constant, as `Printf`'s is. It is checked against the arguments with `Printf`'s messages: each verb takes the types it prints, and there are as many arguments as verbs. The compiler builds the `Args` there.
- **With an `Args` it was given**, passed on, `info(a)`. A function that takes one hands it to another, as `Debug` hands it to `fmt.Printf`.

The parameters before it are passed as usual, `show(width, "%5.2f", x)`. Methods, closures and generic functions are called the same way:

```snello
# package main
#
# import "fmt"
#
# struct Logger {
# 	lines int
# }
#
# func (l mut Logger) Info(a fmt.Args) {
# 	l.lines++
# 	fmt.Println(fmt.Sprintf(a))
# }
#
# struct Request impl fmt.Stringer {
# 	path string
# }
#
# func (r ref Request) String() string {
# 	return "GET " + r.path
# }
#
func show(width int, a fmt.Args) { fmt.Printf(a) }

# func main() {
# 	log := Logger{}
# 	r := Request{path: "/"}
# 	n := 3
show(8, "%5.2f\n", 2.5)
log.Info("%v served", r)                       // a method
each := func(a fmt.Args) { fmt.Printf(a) }
each("closure %d\n", n)                        // a closure
# }
```

What the compiler refuses:

```snello ignore
func info(a fmt.Args) {}

info(format, n)             // info takes its format as a string literal or a constant
info("%d", "x")             // the format %d takes an integer, not string
info("%d %d", 1)            // info format %d reads argument 2, but the call has 1
info("%d", xs...)           // cannot use ... in a call of info
                            // why: it takes a format and its arguments, not a slice

func log(a fmt.Args, level int) {}   // fmt.Args is the last parameter of a function, once
```

A format the program builds when it runs cannot be checked, so it is not a format. Format it first with `fmt.Sprintf`, and pass the string as a value: `info("%s", text)`.
