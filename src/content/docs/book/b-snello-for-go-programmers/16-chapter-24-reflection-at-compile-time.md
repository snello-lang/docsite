---
title: "B.16. Chapter 24: Reflection at compile time"
description: "How Snello's compile-time reflection and encoding/json compare with Go's reflect package, struct tags and json encoders and decoders."
---
This page maps [Reflection at compile time](/book/24-reflection/) onto Go. Go's `reflect` asks about a type while the program runs. Snello asks when the program is compiled.

## Reflection

| In Go | In Snello |
|---|---|
| `reflect.TypeOf(v).Kind()` when the program runs | `match T { int => ..., struct => ... }`, decided when the program is compiled, with one arm kept per type ([Which type: match T](/book/24-reflection/02-which-type-match-t/)) |
| `for i := 0; i < t.NumField(); i++ { f := t.Field(i) }` | `for f := range fields(T) { ... v.[f] ... }`, written out once per field, with `f.name` a constant ([A struct's fields](/book/24-reflection/03-a-structs-fields/)) |
| `reflect.Value.Len()` and `Index(i)` on an array of any length | The arm `[N]E`, with `N` the length as an `int`, and `v[i]` each element, written out per type. A reflecting function fills an array its caller made and builds none, so `json.Unmarshal` refuses a fixed array, where Go's fills one |
| `encoding/json` skips unexported fields in silence | A field the function cannot reach is a compile error, unless the type lists `Reflect` ([What reflection reaches](/book/24-reflection/07-what-reflection-reaches/)) |
| A generic function finds a type it cannot handle when it runs, in a type switch on `any(v)`, and panics or returns an error | `refuse("...")`, in the arm that type takes, refuses the program when it is compiled, with the chain of calls and the message ([Refusing a type: refuse](/book/24-reflection/06-refusing-a-type-refuse/)) |
| `func ParsePoint(s string) Point`, a package function per type | `func Point.Parse(s ref string) Point?`, a function of the type, which a trait may require and a generic function may call, `T.Parse(s)` ([Functions of a type](/book/26-functions-of-a-type/)) |
| A blank field `_` is skipped by `encoding/json`, and is padding to `encoding/binary` | The same. Reflection reaches a blank field of another package's type, which holds only its zero. A struct has one blank field, where Go allows several |

## encoding/json

[encoding/json](/book/24-reflection/08-encodingjson/) has the full story.

| In Go | In Snello |
|---|---|
| `json.Marshaler` and `json.Unmarshaler`, the latter a pointer method that fills a value already made | The same traits. `UnmarshalJSON` is a function of the type that returns the value: `func Celsius.UnmarshalJSON(text ref string) Result<Celsius, json.Error>` |
| `json:"name,omitempty"` tags rename a field and leave it out | Typed attributes the compiler checks: `Host string @json.Name("host") @json.OmitEmpty`, and `@json.Skip` for `json:"-"` ([Attributes](/book/25-attributes/)) |
| `json.Marshal` of a channel field fails when it runs | Refused when the program is compiled, naming the type no arm takes |
| A `MarshalJSON` and an `UnmarshalJSON` written by hand to give a choice of shapes a `"type"` field | `@json.Tag("type")` on the enum, or `@json.Tag("t") @json.Content("c")`, or `@json.Untagged`. A layout JSON cannot write is refused when the program is compiled |
| A `map[int]V` written with its keys sorted by their text, `"10"` before `"2"`, and read from a key `"01"` or `"+1"` | Sorted by their values, `"2"` before `"10"`. A key is read only as JSON writes an integer, so `"01"` and `"+1"` are errors with their offset |
| `json.MarshalIndent(v, "", "  ")` and `json.Indent(&buf, src, "", "  ")` | The same layout: `json.MarshalIndent(ref v, "", "  ")` and `json.Indent(ref text, "", "  ")`, each returning the text. Space after the value is dropped, where Go's `Indent` copies it, and `Indent` refuses text that is not UTF-8, which Go's passes through |
| `json.NewDecoder(r)`; `dec.Decode(&v)` until `io.EOF`; and `dec.Token()` and `dec.More()` to read an array an element at a time | `json.NewDecoder(mut r)`, and `dec.Decode<T>()` until `None`. For an array or an object, `dec.BeginArray()`, `dec.BeginObject()`, `dec.Key()`, `dec.More()`, `dec.EndArray()`, `dec.EndObject()` and `dec.Peek()`, each saying what it reads, in place of one `Token` of any kind. A reader's failure is `dec.IoError()` |
| A Decoder buffers a value of any size; a bound on the input is an `io.LimitReader` or an `http.MaxBytesReader` around the reader | A value's text is bounded: 64 MiB by default, and `dec.SetLimit(n)` sets another. Past it, the value is refused with its offset, and every later call returns that error |
| `json.NewEncoder(w)`, `enc.Encode(v)` | `json.NewEncoder(mut w)`, `enc.Encode(ref v)`, with a line break after each value, as Go writes it. After a write fails, every later `Encode` returns the failure, as Go's does |
