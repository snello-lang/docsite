---
title: "8.4. The methods"
description: "The methods of T? and Result<T, E>: opening them, testing them, mapping them, chaining steps, and which ones take their receiver."
---
Both types have these methods to open them:

| Method | Gives |
|---|---|
| `Expect(msg)` | the inside, or panics with the message |
| `Unwrap()` | the inside, or panics with a message of its own |
| `UnwrapOr(v)` | the inside, or `v` |

An optional answers `IsSome` and `IsNone`, a result `IsOk` and `IsErr`.

## Mapping

`Map(f)` applies a function to the present or successful case, and leaves the other as it is. So `half(8).Map(twiceText)` is `Some("8")`, and `half(3).Map(twiceText)` is `None`. A result also has `MapErr(f)`, which maps the error and leaves a success alone.

The function may be a closure, capturing what it needs, or a function's name. The result type of the method is whatever the function gives back:

```snello title="mapping.snello"
# package main
#
# import (
# 	"fmt"
# 	"strconv"
# )
#
func half(n int) int? {
	if n%2 != 0 {
		return None
	}
	return Some(n / 2)
}

func twiceText(v int) string {
	return fmt.Sprint(v * 2)
}
#
# func parse(s string) Result<int, string> {
# 	if s.Len() == 0 {
# 		return Err("empty")
# 	}
# 	return strconv.Atoi(ref s).MapErr(func(e strconv.Error) string { return "not a number" })
# }

func errorLength(s string) Result<int, int> {
	v := parse(s).MapErr(func(e string) int { return e.Len() })? // the mapped error passes up
	return Ok(v)
}

func main() {
	fmt.Println(half(8).Map(twiceText))
	fmt.Println(half(3).Map(twiceText))

	suffix := "!"
	fmt.Println(half(8).Map(func(v int) string { return fmt.Sprint(v) + suffix }))
	fmt.Println(parse("").MapErr(func(e string) int { return e.Len() }))
	fmt.Println(errorLength(""))
}
```

```text
Some("8")
None
Some("4!")
Err(5)
Err(5)
```

## Chaining

Four more chain one step after another:

- `AndThen(f)` calls `f` on the present or successful case, where `f` itself gives an optional or a result, so the two do not nest: `half(8).AndThen(half)` is `Some(2)`.
- `OrElse(f)`, on an optional, gives it back when it holds a value, and calls `f` for another when it does not.
- `Ok()` and `Err()`, on a result, give the half there is as an optional and drop the other.
- `UnwrapOrElse(f)`, on a result, gives the value or what `f` makes of the error.

```snello title="chaining.snello"
# package main
#
# import (
# 	"fmt"
# 	"strconv"
# )
#
# func half(n int) int? {
# 	if n%2 != 0 {
# 		return None
# 	}
# 	return Some(n / 2)
# }
#
# func parse(s string) Result<int, string> {
# 	if s.Len() == 0 {
# 		return Err("empty")
# 	}
# 	return strconv.Atoi(ref s).MapErr(func(e strconv.Error) string { return "not a number" })
# }
#
func main() {
	fmt.Println(half(8).AndThen(half))
	fmt.Println(half(3).OrElse(func() int? { return Some(0) }))
	fmt.Println(parse("").Ok()) // the error dropped
	fmt.Println(parse("").UnwrapOrElse(func(e string) int { return -e.Len() }))
}
```

```text
Some(2)
Some(0)
None
-5
```

## Which methods take the receiver

The methods that give the inside away take their receiver: the optional is moved into the call and cannot be used after. They are `Expect`, `Unwrap`, `UnwrapOr`, `UnwrapOrElse`, `Map`, `MapErr`, `AndThen`, `OrElse`, `Ok` and `Err`. The tests, `IsSome` and the rest, lend it.
