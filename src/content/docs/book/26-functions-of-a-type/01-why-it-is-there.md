---
title: "26.1. Why it is there"
description: "Go writes each of these functions as a package function named after the type: time.ParseDuration, strconv.ParseInt, NewPoint."
---
Go writes each of these functions as a package function named after the type: `time.ParseDuration`, `strconv.ParseInt`, `NewPoint`. That serves code that knows the type, but not generic code. A JSON decoder written once for every type has to ask "make me a `T` from this text", and Go has no way to say "the parser of `T`". Go's `encoding/json` works around it by making a zero value first and calling a method on it, `var t T; t.UnmarshalJSON(b)`, which Snello cannot do: many types have no zero value, a file, a lock, a type with a `Drop`, a struct whose fields have no defaults (chapter 18).

A function of a type is what fills that gap. Because it belongs to the type, a trait can require one, and a generic function then calls the one of the type it was given:

```snello ignore
trait Parse { func Parse(s ref string) Self? }

struct Q impl Parse { n int }

func Q.Parse(s ref string) Q? { return Some(Q{n: len(s)}) }

func parsed<T: Parse>(s ref string) T? { return T.Parse(s) }   // the parser of T, whatever T is

parsed<Q>("abc")                          // Some(Q{n: 3})
```

This is how `encoding/json` lets a type read its own JSON: a type that lists `json.Unmarshaler` writes `func Celsius.UnmarshalJSON(text ref string) Result<Celsius, json.Error>`, and json, compiled for `Celsius`, calls `T.UnmarshalJSON(raw)`. Rust has the same, associated functions, `T::parse(s)`, which a trait may require; C# 11 added static abstract interface members for the same reason, and Swift's protocols require static functions.
