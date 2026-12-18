---
title: "11.2. Implementing a trait"
description: "How a type implements a trait by listing it after impl, and what the compiler reports when a method is missing or does not match."
---
A type says what it implements on its declaration, after the word `impl`. Its methods are ordinary methods:

```snello
# package main
#
# import "fmt"
#
# trait Shape {
# 	func (s ref Self) Area() f64
# 	func (s ref Self) Name() string
# }
#
struct Circle impl Shape {
	r f64
}

func (c ref Circle) Area() f64    { return 3.0 * c.r * c.r }
func (c ref Circle) Name() string { return "circle" }
#
# func main() {
# 	c := Circle{r: 1}
# 	fmt.Println(c.Name(), c.Area())
# }
```

There is nothing else to write. The compiler reads `Self` as `Circle`. It checks that every method the trait requires is declared on `Circle` with the signature the trait gives it: the same receiver mode, the same parameters, the same results. An enum implements a trait the same way, `enum Kind impl Named { ... }`.

## The list is the implementation

A type implements exactly the traits it lists:

- A type with an `Area` and a `Name` method but no `impl Shape` is not a `Shape`, however its methods look. It cannot be passed where a `Shape` is asked for.
- Each trait in the list is a separate promise, and none brings another with it.
- The standard traits are no exception. A type that wants `+`, `==` and to be copied rather than moved lists `Add`, `Eq` and `Copy`, each on its own.

The declaration is the promise; the methods alone are not.

## What the compiler reports

A missing method is reported at the trait's name in the `impl` list, with the method as the trait wrote it:

```snello compile_fail
# package main
#
# trait Shape {
# 	func (s ref Self) Area() f64
# 	func (s ref Self) Name() string
# }
#
struct Tri impl Shape {}                                  // ERROR "Tri says it is a Shape, and lacks Name"
func (t ref Tri) Area() f64 { return 0.0 }
#
# func main() {}
```

A method that is there but does not match is reported at the method, with both signatures:

```snello compile_fail
# package main
#
# trait Named {
# 	func (n ref Self) Label() string
# }
#
struct Sq impl Named {}
func (s Sq) Label() int { return 0 }                      // ERROR "method Sq.Label has the wrong signature for Named: have (Sq) Label() int, want (ref Sq) Label() string"
#
# func main() {}
```

## A type and a trait of one name

A trait's name is looked up as a trait. A package may declare a type with the same name as a trait, as `io` declares its `Error` type, and still list that trait on the type. In an `impl` list or a bound, `Error` means the trait behind the type of that name, since a type cannot stand there.
