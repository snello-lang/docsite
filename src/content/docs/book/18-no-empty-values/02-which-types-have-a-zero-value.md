---
title: "18.2. Which types have a zero value"
description: "Which types have a zero value, what it is, and which types have none: pointers, channels, functions, trait values and owners of a resource."
---
A variable declared without a value gets its type's zero value, when the type has one:

```snello title="zero.snello"
# package main
#
# import "fmt"
#
# struct Point { x, y int }
#
# struct Node {
# 	name string
# 	next *Node?
# }
#
# func main() {
var n int
var s string
var p Point
var names []string
var next *Node?
fmt.Println(n, len(s), p, len(names), next.IsNone())
// 0 0 {0 0} 0 true
# }
```

```text
0 0 {0 0} 0 true
```

These types have a zero value:

| Type | Zero value |
|---|---|
| a number | `0` |
| `bool` | `false` |
| `string` | `""` |
| `T?` | `None`, whatever `T` is |
| `[]T`, `map[K]V` | empty, whatever the element |
| a struct, tuple or array | each part's zero value |
| an enum | its first variant, with each field's zero value |
| `Result<T, E>` | `Err` of `E`'s zero value |

These have none:

| Type | Why |
|---|---|
| `*T`, `chan T`, a function, a trait value | the zero would be a null that every use follows |
| a type that implements `Drop` | it owns something, a cell, a lock, a file; its zero would own nothing |
| a struct that implements `Opaque` | only its package makes one, and an empty one was never checked ([A value only your package makes](/book/27-writing-snello/08-a-value-only-your-package-makes/)) |
| a type parameter | the type argument may be any of these |
| a struct with a field that declares a default | its zero would skip the defaults the type chose; `T{}` is the value with every default, as [No zero value](/book/23-default-field-values/04-no-zero-value/) shows |
| a struct, tuple, array, enum or `Result` holding one of these | that part has no zero value |

An option has a zero value whatever it holds, `None`, and so does a slice or a map, empty. So `var next *Node?` and `var accounts map[string]Account` are fine.
