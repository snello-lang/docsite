---
title: "26.5. In a trait"
description: "How a trait requires a function of the type, how a generic function or a default method calls it, and what a trait's function cannot have."
---
A trait declares a function without a receiver, `func Parse(s ref string) Self?`, with `Self` the type that implements it. That type writes it as its own, `func Q.Parse(...)`.

It is called in two ways:

- on a type parameter bounded by the trait, `T.Parse(s)`;
- in an arm naming the trait ([Which type: match T](/book/24-reflection/02-which-type-match-t/)).

Inside the trait, a default method calls it on `Self`, the type that inherits the default:

```snello
# package main
#
# import "fmt"
#
trait Named {
	func Count() int
	func (s ref Self) Twice() int { return Self.Count() * 2 }
}

struct A impl Named { n int }

func A.Count() int { return 3 }

// A{n: 1}.Twice() is 6, and so it is through a value of Named, var x Named = A{n: 1}
#
# func main() {
# 	var x Named = A{n: 1}
# 	fmt.Println(A{n: 1}.Twice(), x.Twice())
# }
```

```text
6 6
```

A trait's function has no default body in this version. A trait value has no type to call one on.
