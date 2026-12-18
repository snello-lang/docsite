---
title: "24.2. Which type: match T"
description: "How a match on a type parameter chooses an arm by the type: single types, shapes, arrays, maps, struct and enum, traits, and declared types."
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

Inside an arm, `T` is what the arm matched. In the `int` arm, `v` of type `ref T` is a `ref int`. In a `[]E` arm, it is a `ref []E` whose elements are `E`.

A name a shape binds is a type parameter of the arm. A match on it, `match E { int => ..., _ => ... }`, is a match on a type too.

An arm takes no guard, since a type is matched by what it is.

## Arrays

An array's arm, `[N]E`, takes an array of any length. `N` is its length, an `int` that is the same everywhere in one instance. The compiler writes it as the number it is, so a loop over the elements costs what it would if written by hand:

```snello
# package main
#
# import "fmt"
#
func size<T>() int {
	return match T {
		u8 => 1,
		u32 => 4,
		[N]E => N * size<E>(), // [4]u8 is 4, [2][3]u32 is 24
		struct => {
			n := 0
			for f := range fields(T) {
				n += size<f.type>()
			}
			n
		},
	}
}
#
# func main() {
# 	fmt.Println(size<[4]u8>(), size<[2][3]u32>())
# }
```

```text
4 24
```

`N` is a value, not a constant. `const k = N` is refused, and so are assigning to it and lending it `mut`.

`N` gives an array its length, as a [length parameter](/book/48-lengths-as-parameters/04-using-one/) does: `var b [N]byte` in the arm is an array of the length the arm matched.

A reflecting function reads and writes an array's elements, `v[i]`, through the borrow it was lent. It builds no array of its own: a type parameter has [no zero value](/book/18-no-empty-values/02-which-types-have-a-zero-value/), so `var a [N]E` is refused. An array is filled where its caller made it, as [`encoding/binary`'s `Read`](/book/43-encodings/03-encodingbinary/) fills one.

## Traits

An arm may name a trait, `json.Marshaler => v.MarshalJSON()`, and takes any type that implements it. In the arm, `T` is bounded by the trait. So its methods are called on a value, and its functions on the type, `T.UnmarshalJSON(text)`, as [functions of a type in a trait](/book/26-functions-of-a-type/05-in-a-trait/) are.

Put first, a trait's arm lets a type with its own encoding be written its own way, and every other type by its fields.

A match inside that arm is on `T` so bounded. Its `struct` or `enum` arm reaches the type's parts as any does, with the trait's methods and functions still at hand: `Tag => match T { struct => { for f := range fields(T) { ... } }, _ => T.Tag() }`.

A name in an arm that names no type, trait or part of a shape is refused: `Shw names no type or trait: an arm for any type is _`. Otherwise, a misspelled `Show` would bind every type, and take every value the arms after it are written for.

## Declared types

An arm naming a type takes that type and no other. `type Celsius f64` is a type of its own, as it is when assigned. So a `Celsius` takes:

- an arm that names `Celsius`;
- its kind's arm, `struct` for a type declared over a struct;
- or `_`;

never the `f64` arm. Written as an `f64`, a temperature would lose what its name says. A `Celsius` that should be written as a number says so in its own arm, `Celsius => writeValue(ref f64(*v), mut out)`.

## Types no arm takes

The arms need not cover every type. A type that no arm takes is refused where the function is used with it, with the chain of calls that led there. For a `Server` whose field `Events` is a channel: `json.Marshal<Server>, json.writeValue<Server>, json.writeValue<chan int>: no arm of the match on T takes chan int`.
