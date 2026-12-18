---
title: "B.16. Chapter 24: Reflection at compile time"
description: "Chapter 24: Reflection at compile time, a section of Appendix B. Snello for Go programmers."
---
| In Go | In Snello |
|---|---|
| `reflect.TypeOf(v).Kind()` when the program runs | `match T { int => ..., struct => ... }`, decided when the program is compiled, one arm kept per type |
| `for i := 0; i < t.NumField(); i++ { f := t.Field(i) }` | `for f := range fields(T) { ... v.[f] ... }`, written out once per field, `f.name` a constant |
| `encoding/json` skips unexported fields in silence | a field the function cannot reach is a compile error, unless the type lists `Reflect` |
| `func ParsePoint(s string) Point`, a package function per type | `func Point.Parse(s ref string) Point?`, a function of the type, which a trait may require and a generic function call, `T.Parse(s)` (chapter 26) |
| `json.Marshaler` and `json.Unmarshaler`, the latter a pointer method that fills a value already made | the same traits, `UnmarshalJSON` a function of the type that returns the value: `func Celsius.UnmarshalJSON(text ref string) Result<Celsius, json.Error>` |
| `json:"name,omitempty"` tags rename a field and leave it out | typed attributes the compiler checks: `Host string @json.Name("host") @json.OmitEmpty`, and `@json.Skip` for `json:"-"` (chapter 25) |
| `json.Marshal` of a channel field fails when it runs | refused when the program is compiled, naming the type no arm takes |
| A `MarshalJSON` and an `UnmarshalJSON` written by hand to give a choice of shapes a `"type"` field | `@json.Tag("type")` on the enum, or `@json.Tag("t") @json.Content("c")`, or `@json.Untagged`; a layout json cannot write is refused when the program is compiled |
| A generic function finds a type it cannot handle when it runs, in a type switch on `any(v)`, and panics or returns an error | `refuse("...")` in the arm that type takes refuses the program when it is compiled, with the chain of calls and the message |
| a `map[int]V` written with its keys sorted by their text, `"10"` before `"2"`, and read from a key `"01"` or `"+1"` | sorted by their values, `"2"` before `"10"`; a key is read only as JSON writes an integer, so `"01"` and `"+1"` are errors with their offset |
| `json.MarshalIndent(v, "", "  ")` and `json.Indent(&buf, src, "", "  ")` | the same layout: `json.MarshalIndent(ref v, "", "  ")` and `json.Indent(ref text, "", "  ")`, each returning the text; space after the value is dropped, where Go's `Indent` copies it, and `Indent` refuses text that is not UTF-8, which Go's passes through |
| `json.NewDecoder(r)`, `dec.Decode(&v)` until `io.EOF`, and `dec.Token()` and `dec.More()` for an array read an element at a time | `json.NewDecoder(mut r)`, `dec.Decode<T>()` until `None`; for an array or object `dec.BeginArray()`, `dec.BeginObject()`, `dec.Key()`, `dec.More()`, `dec.EndArray()`, `dec.EndObject()` and `dec.Peek()`, each saying what it reads, in place of one `Token` of any kind; a reader's failure is `dec.IoError()` |
| A Decoder buffers a value of any size; a bound on the input is `io.LimitReader` or `http.MaxBytesReader` around the reader | A value's text is bounded, 64 MiB by default, `dec.SetLimit(n)` another; past it the value is refused with its offset and every later call returns that error |
| `json.NewEncoder(w)`, `enc.Encode(v)` | `json.NewEncoder(mut w)`, `enc.Encode(ref v)`, a line break after each value as Go writes it; after a write fails, every later `Encode` returns the failure, as Go's does |
| `reflect.Value.Len()` and `Index(i)` on an array of any length | the arm `[N]E`, `N` the length as an `int` and `v[i]` each element, written out per type; a reflecting function fills an array its caller made and builds none, so `json.Unmarshal` refuses a fixed array where Go's fills one |
| A blank field `_` is skipped by `encoding/json` and padding to `encoding/binary` | the same; reflection reaches a blank field of another package's type, which holds only its zero; a struct has one blank field, where Go allows several |
