---
title: "26.1. Why it is there"
description: "Why a type has functions: generic code, such as a JSON decoder, must ask for the parser of T before any value of T exists."
---
Go writes each of these functions as a package function named after the type: `time.ParseDuration`, `strconv.ParseInt`, `NewPoint`. That serves code that knows the type, but not generic code.

A JSON decoder written once for every type has to ask "make me a `T` from this text", and Go has no way to say "the parser of `T`". Go's `encoding/json` works around it: it makes a zero value first and calls a method on it, `var t T; t.UnmarshalJSON(b)`. Snello cannot do that, because many types have no zero value: a file, a lock, a type with a `Drop`, a struct whose fields have no defaults ([Which types have a zero value](/book/18-no-empty-values/02-which-types-have-a-zero-value/)).

A function of a type fills that gap. It belongs to the type, so a trait can require one, and a generic function then calls the one of the type it was given:

```snello
# package main
#
# import "fmt"
#
trait Parse { func Parse(s ref string) Self? }

struct Q impl Parse { n int }

func Q.Parse(s ref string) Q? { return Some(Q{n: len(s)}) }

func parsed<T: Parse>(s ref string) T? { return T.Parse(s) }   // the parser of T, whatever T is
# func main() {

parsed<Q>("abc")                          // Some({3})
# 	fmt.Println(parsed<Q>("abc"))
# }
```

This is how `encoding/json` lets a type read its own JSON. A type that lists `json.Unmarshaler` writes `func Celsius.UnmarshalJSON(text ref string) Result<Celsius, json.Error>`. json, compiled for `Celsius`, calls `T.UnmarshalJSON(raw)`.

Other languages have the same:

- Rust has associated functions, `T::parse(s)`, which a trait may require.
- C# 11 added static abstract interface members for the same reason.
- Swift's protocols require static functions.
