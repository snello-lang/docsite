---
title: "24.8. encoding/json"
description: "encoding/json, a library written with reflection: writing and reading JSON, its attributes, enum layouts, JSON without a type, and streams."
---
`encoding/json` writes any value of your program as JSON and reads it back, with reflection at compile time. This page shows how each type is written, how text is read and checked, the attributes that change the names and the layout, JSON without a type, and streams of values.

```snello
# package main
#
# import (
# 	"encoding/json"
# 	"fmt"
# )
#
# struct Point {
# 	X int
# 	Y int
# }
#
struct Server {
	Host string = "localhost"
	Port int = 8080
	Tags []string
	At   Point?
}

# func run() Result<(), json.Error> {
# 	server := Server{Host: "h", Port: 1, Tags: []string{"a"}}
text := json.Marshal(ref server)?             // {"Host":"h","Port":1,"Tags":["a"],"At":null}
back := json.Unmarshal<Server>(ref text)?
# 	fmt.Println(text)
# 	return Ok(())
# }
#
# func main() {
# 	run()
# }
```

```text
{"Host":"h","Port":1,"Tags":["a"],"At":null}
```

`Marshal` writes one line with no space between the parts, for a program to read.

`json.MarshalIndent(ref server, "", "  ")` writes the same JSON laid out for a person:

- each element and member is on a line of its own, begun with the prefix, `""` here, and the indent once for each level;
- a space follows each colon;
- an empty array or object is kept as `[]` or `{}`.

```snello
# package main
#
# import (
# 	"encoding/json"
# 	"fmt"
# )
#
# struct Point {
# 	X int
# 	Y int
# }
#
# struct Server {
# 	Host string = "localhost"
# 	Port int = 8080
# 	Tags []string
# 	At   Point?
# }
#
# func run() Result<(), json.Error> {
# 	server := Server{Host: "h", Port: 1, Tags: []string{"a"}}
pretty := json.MarshalIndent(ref server, "", "  ")?
// {
//   "Host": "h",
//   "Port": 1,
//   "Tags": [
//     "a"
//   ],
//   "At": null
// }
# 	fmt.Println(pretty)
# 	return Ok(())
# }
#
# func main() {
# 	run()
# }
```

```text
{
  "Host": "h",
  "Port": 1,
  "Tags": [
    "a"
  ],
  "At": null
}
```

`json.Indent(ref text, "", "\t")` lays out JSON text already written in the same way. It refuses text that is not one value, with its offset.

## How each type is written

| Type | JSON |
|---|---|
| a struct | an object of its fields, under the names they are declared with; a blank field is left out |
| an option | `null`, or its value |
| a slice | an array |
| a fixed array | an array too, though `Unmarshal` refuses one: it builds the values it reads, and reflection builds no array, so a struct that must round-trip keeps a slice |
| a map with string or integer keys | an object with its keys sorted; an integer key is its decimal in quotes, `{"2":true,"10":false}`, in the order of the values |
| an enum's variant | its name, `"Dot"`, or an object of one key: `{"Circle":{"r":1.5}}`, `{"Bool":true}` for one unnamed field, and `{"Pair":[1,2]}` for several |
| an owned pointer | the value it points at, so `struct Node { V int; Up *Node? }` round-trips |

Reading finds each field by its key, wherever the text puts it. It passes over a key the type has no field for, and gives a missing field its default or `None`.

Reading refuses, each with its offset:

- any other missing field: `json: missing field Tags at offset 0`;
- a number its field cannot hold;
- a key given twice;
- an integer key that is not written as JSON writes an integer, `"01"` or `"+1"`, or that its type cannot hold.

`Marshal` refuses a float JSON has no text for: a NaN or an infinity.

## Dates and times

A moment and a date of package `time` are strings:

| Type | Text |
|---|---|
| `time.Time` | RFC 3339's, `"2026-11-11T21:04:05Z"`, always written in UTC and read with any offset, `"2026-11-11T23:04:05+02:00"` |
| `time.PlainDate` | `"2026-11-11"` |
| `time.PlainTime` | `"21:04:05"` |
| `time.PlainDateTime`, which has no offset | `"2026-11-11T21:04:05"` |

Any other text is an error with its offset, `json: a date is a string like "2026-11-11" at offset 14`. A day its month does not have is told as one: `json: a date is a string like "2026-11-11": day out of range at offset 14`.

`Marshal` refuses a year past 9999, which those forms have no text for.

## What reading accepts

Reading holds the text to JSON's grammar. `01`, `+1`, `.5`, a member without its comma, a raw control character in a string, and text after the value are errors, with their offset.

Arrays and objects nest at most 128 deep, in a value read or in one passed over, since a task's stack does not grow. Ten thousand `[` are an error, `exceeded max depth`, not a crash.

Writing:

- a float is written by its shortest text, in plain decimals from `1e-6` up to `1e21` and with an exponent outside, and an `f32` by its own, `0.1`;
- a string is written with its quotes, backslashes and control characters escaped, invalid UTF-8 as `\ufffd`, and nothing escaped for HTML.

## Attributes and a type's own JSON

A field is written under its declared name unless an [attribute](/book/25-attributes/) says otherwise:

- `@json.Name("host")` renames a field, a variant or a variant's field;
- `@json.OmitEmpty` leaves a field out when it is `None`, `""`, `[]` or `{}`, and reads it back as empty;
- `@json.Skip` keeps a field out of the text both ways.

A type that lists `json.Marshaler` writes its own JSON, `func (c ref Celsius) MarshalJSON() Result<string, json.Error>`. `Marshal` checks that it is one JSON value.

A type that lists `json.Unmarshaler` reads its own, `func Celsius.UnmarshalJSON(text ref string) Result<Celsius, json.Error>`, given the raw text of its value. An offset in its error, made with `json.Error.At`, counts from where that value began.

## The layout of an enum

An enum is written by default as its variant's name, alone or as an object's one key. Three attributes on the enum choose another layout, as Rust's `serde` names them:

| Attributes | Written as |
|---|---|
| `@json.Tag("type")` | the name under the key `type`, beside the variant's fields: `{"type":"Circle","r":1.5}`, `{"type":"Dot"}`, as most web APIs write a choice of shapes |
| `@json.Tag("t") @json.Content("c")` | the variant's value under a key of its own: `{"t":"Pair","c":[1,2]}`, `{"t":"Dot"}` |
| `@json.Untagged` | the value alone: `{"r":1.5}`, `[1,2]`, `null` for a variant without fields; reading takes the first variant, in the order declared, whose value the text is |

Reading finds the tag wherever the object puts it.

What json cannot write is refused where the program is compiled:

- `json.Content` without `json.Tag`;
- `json.Untagged` with either;
- a layout written on a struct;
- `json.Tag` alone on an enum with a variant whose field has no name, which has nothing to put beside the name: `json.Marshal<Shape>, json.writeValue<Shape>, json.checkLayout<Shape>: json.Tag writes a variant's fields beside its name, and Pair has an unnamed one: name it, or add json.Content`.

## JSON without a type

JSON without a type has two readers.

`json.Parse(ref text)` checks the text once and indexes it into a `json.Doc`, which reads in place:

- `doc.Get(n, "servers")` and `doc.At(n, "/servers/0/port")` find a part;
- `doc.Int(n)` reads a number, and `doc.StringInPlace(n)` a string with nothing copied;
- `doc.Decode<Server>(n)` reads one part as a type.

`json.Unmarshal<json.Value>(text)` reads an owned tree instead, which outlives the text:

- a number keeps its text, `json.Number("9007199254740993")`;
- an object keeps its members in order, each key once;
- `Marshal` writes it back compacted, its numbers and its members' order kept.

A field of type `json.Text` passes its part of the input through unread.

## Streams

A stream of values, from a file or a connection, is read and written a value at a time.

`json.NewEncoder(mut w)` writes to any `io.Writer`. `enc.Encode(ref v)` writes the value and a line break after it, in one write, so the stream has one value to a line. `enc.SetIndent("", "  ")` lays each value out.

`json.NewDecoder(mut r)` reads from any `io.Reader`. `dec.Decode<T>()` returns the next value, or `None` at the end of the input, whatever the space between the values, and however the reads cut their text.

```snello ignore
enc := json.NewEncoder(mut conn)
enc.Encode(ref event)?

dec := json.NewDecoder(mut conn)
for {
	ev := dec.Decode<Event>()? ?? break
	handle(ev)
}
```

One large array or object is read a piece at a time, so it is never held whole:

- `BeginArray` reads its `[`, `Decode` reads an element while `More` says one comes, and `EndArray` reads its `]`;
- in an object, `Key` reads each member's key before `Decode` reads its value;
- `Peek` tells the kind of what comes next, so a program can walk JSON it knows nothing of.

```snello
# package main
#
# import (
# 	"encoding/json"
# 	"fmt"
# 	"strings"
# )
#
# struct Record {
# 	Amount int
# }
#
# func run() Result<(), json.Error> {
# 	r := strings.NewReader("[{\"Amount\":3},{\"Amount\":4}]")
# 	dec := json.NewDecoder(mut r)
# 	total := 0
dec.BeginArray()?
for dec.More()? {
	rec := dec.Decode<Record>()? ?? break
	total += rec.Amount
}
dec.EndArray()?
# 	fmt.Println(total)
# 	return Ok(())
# }
#
# func main() {
# 	run()
# }
```

A value's text may take at most 64 MiB. So a stream that never ends a string, or sends one endless array, cannot make the Decoder hold more than that and one block of 4 KiB. Past the limit, the value is refused with its offset, `value longer than 67108864 bytes, the Decoder's limit`, and every later call returns the same error.

`dec.SetLimit(n)` sets another bound, and zero or less removes it:

```snello ignore
dec := json.NewDecoder(mut conn)
dec.SetLimit(1 << 20) // one MiB a message
```

A key read with `Key` is held to the limit. So is each element of an array read a piece at a time, so a long array of small records streams under a small limit. Arrays and objects opened a piece at a time nest at most 128 deep, as `Unmarshal` reads them, so a stream of opening brackets is refused too.

A value is read by `Unmarshal`'s rules, and an error's offset counts from the start of the input:

- a value its type refuses is passed, so the next `Decode` reads the one after it;
- text cut off by the end of the input is `unexpected end of input`, again at each call;
- when the reader fails, every later call returns its failure, which `dec.IoError()` gives, so the program can tell an `io.TimedOut` from an `io.Reset`;
- an Encoder whose writer failed does the same, since the writer may hold part of a value.

`dec.Offset()` is where the next byte lies in the input. `dec.Buffered()` lends the bytes read past the JSON, for an input that goes on in another form.
