---
title: "44.3. What a field reads"
description: "What each type of field reads from the command line, how a flag given twice is read, and how a type of your own reads itself through cli.Value."
---
A field's type says what its word must be:

| Type | Read from |
|---|---|
| `string` | the word as it is |
| `bool` | no value: `--name` is `true`, `--no-name` `false` |
| `int`, `i8` … `u64` | decimal, or `0x1f`, `0o755`, `0b101`, with `_` between digits; out of the type's range is an error |
| `f32`, `f64` | a decimal or an exponent, `1.5`, `2e3` |
| `time.Duration` | `30s`, `1m30s`, `250ms` |
| an enum whose variants hold nothing | a variant's name in kebab case, `json` for `JSON`; the help lists them |
| `T?` | `None` when the flag is not given, `Some` of what it reads when it is |
| `[]T` | one element for each use of the flag, `-I a -I b` |
| a type that implements `cli.Value` | whatever its `Parse` reads |

## A flag given more than once

`@cli.Count` makes an integer field count its flag's uses: `-vvv` is 3. A count holds no more uses than its type does: 128 uses of `-v` into an `i8` is an error.

Any other flag given twice keeps its last value:

- `serve --port 80 --port 90` serves on 90, which lets a script's flags be overridden by one written after them.
- Every value given is still read, so `--port abc --port 90` reports `abc`.

## A type of your own

A type of your own reads itself by implementing `cli.Value`. Here a struct with a field `Color Color` is given `--color pink`, which `Parse` refuses with the type's own reason:

```snello title="color.snello"
# package main
#
# import (
# 	"cli"
# 	"fmt"
# )
#
struct Color impl cli.Value {
	name string
}

func Color.Parse(text ref string) Result<Color, string> {
	return match text {
		"red" | "green" | "blue" => Ok(Color{name: text.Clone()}),
		_ => Err("not a color"),
	}
}
#
# struct Paint {
# 	Color Color
# }
#
# func main() {
# 	match cli.Parse<Paint>(ref []string{"paint", "--color", "pink"}) {
# 		Ok(p) => fmt.Println(p.Color.name),
# 		Err(e) => fmt.Println(e),
# 	}
# }
```

```text
invalid value "pink" for --color: not a color
```
