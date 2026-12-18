---
title: "11.1. Declaring a trait"
description: "How to declare a trait: its methods without bodies, with Self standing for the type that implements it."
---
A trait lists its methods as method declarations without bodies. The receiver's type is `Self`, which stands for whatever type implements the trait:

```snello
# package main
#
trait Shape {
	func (s ref Self) Area() f64
	func (s ref Self) Name() string
}
#
# func main() {}
```

The receiver is written as any receiver is: `Self`, `ref Self` or `mut Self`. It says how the method borrows or takes the value it is called on, exactly as it would on a struct. A trait method with another receiver type is refused: the receiver of a trait method is `Self`.
