---
title: "24.2. Which type: match T"
description: "A match on a type parameter chooses an arm by the type, the first that fits:"
---
A `match` on a type parameter chooses an arm by the type, the first that fits:

| Arm | Takes | In the arm |
|---|---|---|
| `int`, `string`, `f64` | that type alone | `T` is read as the arm's type |
| `i8 \| i16 \| i32` | any of them | the arm is checked once for each |
| `Point`, `Box<int>` | that declared type | `T` is read as it, its methods and fields too |
| `E?`, `[]E`, `*E`, `Box<E>` | a type of that form | `E` names what is inside |
| `[N]E` | an array of any length | `E` names the element, `N` the length, an `int` |
| `map[K]V` | a map | `K` and `V`, `K` with `Eq` and `Hash` |
| `struct`, `enum` | any struct, any enum | `fields(T)` or `variants(T)` |
| `_` | any other type | |

Inside an arm, `T` is what the arm matched: in the `int` arm, `v` of type `ref T` is a `ref int`, and in a `[]E` arm a `ref []E` whose elements are `E`. A name a shape binds is a type parameter of the arm, and a match on it, `match E { int => ..., _ => ... }`, is a match on a type too. An arm takes no guard, since a type is matched by what it is.

An array's arm, `[N]E`, takes an array of any length. `N` is its length, an `int` the same everywhere in one instance, which the compiler writes as the number it is, so a loop over the elements costs what it would written by hand:

```snello ignore
func size<T>() int {
	return match T {
		u8 => 1,
		u32 => 4,
		[N]E => N * size<E>(), // [4]u8 is 4, [2][3]u32 is 24
		struct => { ... },
	}
}
```

`N` is a value, not a constant: `const k = N` is refused, and so are assigning to it and lending it `mut`. It gives an array its length as a length parameter does (chapter 48): `var b [N]byte` in the arm is an array of the length the arm matched. A reflecting function reads and writes an array's elements, `v[i]`, through the borrow it was lent, but builds none of its own: a type parameter has no zero value (chapter 18), so `var a [N]E` is refused, and an array is filled where its caller made it, as `encoding/binary`'s `Read` fills one (chapter 43).

An arm may name a trait, `json.Marshaler => v.MarshalJSON()`, and takes any type that implements it; in the arm `T` is bounded by the trait, so its methods are called on a value and its functions on the type, `T.UnmarshalJSON(text)` (chapter 26). Put first, it lets a type with its own encoding be written its own way and every other by its fields. A match inside that arm is on `T` so bounded, and its `struct` or `enum` arm reaches the type's parts as any does, with the trait's methods and functions still at hand: `Tag => match T { struct => { for f := range fields(T) { ... } }, _ => T.Tag() }`.

A name in an arm that names no type, trait or shape's part is refused, `Shw names no type or trait: an arm for any type is _`, since a misspelled `Show` would otherwise bind every type and take every value the arms after it are written for.

An arm naming a type takes that type and no other. `type Celsius f64` is a type of its own, as it is when assigned, so it takes an arm that names `Celsius`, its kind's arm, `struct` for a type declared over a struct, or `_`, never the `f64` arm: written as an `f64`, a temperature would lose what its name says. A `Celsius` that should be written as a number says so in its own arm, `Celsius => writeValue(ref f64(*v), mut out)`.

The arms need not cover every type. A type that no arm takes is refused where the function is used with it, with the chain of calls that led there: `json.Marshal<Server>, json.writeValue<Server>, json.writeValue<chan int>: no arm of the match on T takes chan int`, the field `Events` of `Server` being a channel.
