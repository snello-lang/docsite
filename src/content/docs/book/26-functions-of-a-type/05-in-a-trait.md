---
title: "26.5. In a trait"
description: "A trait declares a function without a receiver, func Parse(s ref string) Self?, with Self the type that implements it, and that type writes it as its own,…"
---
A trait declares a function without a receiver, `func Parse(s ref string) Self?`, with `Self` the type that implements it, and that type writes it as its own, `func Q.Parse(...)`. It is called on a type parameter bounded by the trait, `T.Parse(s)`, or matched by an arm naming the trait (chapter 24). Inside the trait, a default method calls it on `Self`, the type that inherits the default:

```snello ignore
trait Named {
	func Count() int
	func (s ref Self) Twice() int { return Self.Count() * 2 }
}

struct A impl Named { n int }

func A.Count() int { return 3 }

// A{n: 1}.Twice() is 6, and so it is through a value of Named, var x Named = A{n: 1}
```

A trait's function has no default body in this version, and a trait value has no type to call one on.
