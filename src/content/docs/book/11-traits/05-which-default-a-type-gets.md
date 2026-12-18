---
title: "11.5. Which default a type gets"
description: "When several traits give a type a default for one method, the order that decides which one it gets, and what to write when none wins."
---
A type may implement several traits, and more than one of them may provide a default for the same method. The compiler settles it when the program is compiled, in an order the declaration fixes:

1. **The type's own methods come first.** A declared method overrides every default, except one another package keeps unexported, which it may not override.
2. **Then the traits of the `impl` list, from right to left**, each trait followed by the traits it refines. A trait reached more than once is consulted where it was reached last. So a trait always comes before the traits it refines, wherever the list names them.

A refining trait may override a default of the trait it refines. It may override one of another package only when its name is exported:

```snello
# package main
#
# import "fmt"
#
# trait Shape {
# 	func (s ref Self) Area() f64
# 	func (s ref Self) Name() string
# 	func (s ref Self) Describe() string {
# 		name := s.Name()
# 		return fmt.Sprint(name, " with area ", s.Area())
# 	}
# }
#
trait Loud: Shape {
	func (s ref Self) Describe() string {
		name := s.Name()
		return fmt.Sprint("A ", name, "!")
	}
}

struct Square impl Shape, Loud { s f64 }
#
# func (q ref Square) Area() f64    { return q.s * q.s }
# func (q ref Square) Name() string { return "square" }
#
# func main() {
# 	sq := Square{s: 3}
# 	fmt.Println(sq.Describe())
# }
```

```text
A square!
```

`Square` gets `Loud`'s `Describe`, since `Loud` refines `Shape` and so comes before it. `impl Loud, Shape` would give the same answer. The call `sq.Describe()` prints `A square!`.

Two traits may both provide a default for a method, where neither refines the other. That leaves the choice open, and the compiler refuses to make it:

```snello compile_fail
# package main
#
# trait Greeter {
# 	func (g ref Self) Greet() string { return "hello" }
# }
#
# trait Waver {
# 	func (w ref Self) Greet() string { return "wave" }
# }
#
struct G impl Greeter, Waver {}                           // ERROR "G inherits Greet from both Waver and Greeter: declare G.Greet to choose"
#
# func main() {}
```

Declaring `G.Greet` settles it.

Every definition a type sees for one method, required or default, must have the same signature once `Self` is read as the type. A disagreement is reported with both.

A default is compiled once per type that takes it, with `Self` read as that type, exactly as a generic function is compiled once per type argument. Each call of `Describe` on a `Circle` is a direct call of `Circle`'s copy. A `Scaled<Circle>` that inherits the default gets a copy of its own.
