---
title: "11.9. Traits as bounds"
description: "How a trait bounds a type parameter, what a call must satisfy, and how a generic type implements a trait through its bounds."
---
A type parameter may be bounded by a trait. Inside the function, a value of the parameter's type has the trait's methods, and nothing else:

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
# struct Circle impl Shape {
# 	r f64
# }
#
# func (c ref Circle) Area() f64    { return 3.0 * c.r * c.r }
# func (c ref Circle) Name() string { return "circle" }
#
func TotalArea<T: Shape>(xs ref []T) f64 {
	sum := 0.0
	for _, x := range xs {
		sum += x.Area()
	}

	return sum
}
#
# func main() {
# 	circles := []Circle{{r: 1}, {r: 2}}
# 	fmt.Println(TotalArea(ref circles))
# }
```

A call checks each type argument against the bounds of its parameter. The argument is found by inference, as [Generic functions](/book/12-generics/05-generic-functions/) describes, or written at the call. A type that does not implement the trait is refused with the parameter and the trait named:

```snello compile_fail title="blob.snello"
# package main
#
# trait Shape {
# 	func (s ref Self) Area() f64
# 	func (s ref Self) Name() string
# }
#
# struct Circle impl Shape {
# 	r f64
# }
#
# func (c ref Circle) Area() f64    { return 3.0 * c.r * c.r }
# func (c ref Circle) Name() string { return "circle" }
#
# struct Blob {}
#
# func TotalArea<T: Shape>(xs ref []T) f64 {
# 	sum := 0.0
# 	for _, x := range xs {
# 		sum += x.Area()
# 	}
# 	return sum
# }
#
# func main() {
# 	circles := []Circle{{r: 1}}
# 	blobs := []Blob{{}}
TotalArea(ref circles)                                    // fine: Circle implements Shape
TotalArea(ref blobs)                                      // ERROR "TotalArea asks for a type that implements Shape, and Blob does not"
# }
```

Without a bound, a type parameter has no methods, since the function must work for every type:

```snello compile_fail title="bad.snello"
# package main
#
func Bad<T>(x ref T) f64 { return x.Area() }              // ERROR "a T may be any type, and not every one has Area"
#
# func main() {}
```

- **Several bounds** are joined with `+`, `T: Shape + Named`, and the parameter has the methods of all of them.
- **A bound by a refining trait** brings the refined trait's methods: with `T: Solid`, both `x.Volume(h)` and `x.Area()` are there.
- **A generic function may pass its own parameter on** to another. Inside `TotalArea<T: Shape>`, a call of `Describe<U: Shape>` with a `T` is fine, since `T` implements `Shape`. A parameter without the bound is refused the same way a type would be.

## Bounds on a generic type

A generic type takes bounds the same way, and may itself implement a trait by using them:

```snello title="scaled.snello"
# package main
#
# import "fmt"
#
# trait Shape {
# 	func (s ref Self) Area() f64
# 	func (s ref Self) Name() string
# }
#
# struct Circle impl Shape {
# 	r f64
# }
#
# func (c ref Circle) Area() f64    { return 3.0 * c.r * c.r }
# func (c ref Circle) Name() string { return "circle" }
#
struct Scaled<T: Shape> impl Shape {
	inner T
	k     f64
}

func (s ref Scaled<T>) Area() f64    { return s.inner.Area() * s.k * s.k }
func (s ref Scaled<T>) Name() string { return "scaled " + s.inner.Name() }
#
# func main() {
# 	s := Scaled<Scaled<Circle>>{inner: Scaled<Circle>{inner: Circle{r: 1}, k: 2}, k: 3}
# 	fmt.Println(s.Name(), s.Area())
# }
```

`Scaled<Circle>` is a `Shape`, and so is `Scaled<Scaled<Circle>>`. `Scaled<Blob>` is refused at the type, since `Blob` does not implement `Shape`.
