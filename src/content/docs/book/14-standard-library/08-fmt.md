---
title: "14.8. fmt"
description: "Printing with fmt: the verbs, widths, precisions and flags of a format, how a type prints with fmt.Stringer, and how fmt.Formatter takes the verb."
---
`fmt` is the one package the compiler writes itself. `Println` and its kin take arguments of any type, `func Println(args ...ref any)`, and the compiler chooses how to print each one from its type. So no formatting happens at run time, and the format of `Printf` is read when the program is compiled.

- **`...ref any`** is the library's spelling for that. A program's own variadic function takes arguments of the type it names, `...T` or `...ref T` ([Variadic functions](/book/22-variadic-functions/)).
- **`Printf`, `Sprintf` and `Fprintf` take a `fmt.Args`**, the format and its arguments the compiler builds at the call. A program's own function may take one too, a logger's, as [Format arguments](/book/47-format-arguments/) shows.
- **`Fprint`, `Fprintln` and `Fprintf` write where they are told**, to any value implementing `io.Writer`, lent `mut`:

```snello
# package main
#
# import (
# 	"fmt"
# 	"os"
# )
#
# func main() {
fmt.Fprintln(mut os.Stdout(), "to", "stdout", 1)                       // to stdout 1
fmt.Fprintf(mut os.Stdout(), "%5d|%-4s|%3s|%2.1f|\n", 42, "ab", "abcdef", 2.25)   // "   42|ab  |abcdef|2.2|"
fmt.Fprint(mut os.Stdout(), "n=", 1, 2, "\n")                          // n=1 2
# }
```

```text
to stdout 1
   42|ab  |abcdef|2.2|
n=1 2
```

A width pads with spaces to the left of the value, or to the right after a minus. It counts characters rather than bytes, so `é` is one. A value already wider is printed whole.

Each of the three writes its text with one call of the writer's `Write`, and says nothing about a failure, as Go programs rarely look at one. `Fprint` joins its arguments as `Sprint` does, with a space between two only when neither is a string, and adds no newline.

## The verbs

The verbs are Go's, and print what Go's print:

| Verb | Prints |
|---|---|
| `%v` | any value |
| `%d` | an integer |
| `%s` | a string, or a value that prints as its `Error` or `String` method, including a type parameter bounded by `Error` or `fmt.Stringer` and a trait value whose trait refines one |
| `%q` | a string quoted and escaped as Go's `strconv.Quote` escapes it, or an integer as its rune in single quotes |
| `%f` | a float |
| `%t` | a bool |
| `%x`, `%X`, `%o`, `%b` | an integer in base sixteen, with small letters or capitals, eight and two; a negative one as a minus sign and its digits, `-ff` |
| `%x`, `%X` | also the bytes of a string or a `[]u8`, two digits each, which is how a digest is printed |
| `%c` | an integer as the character it is, and U+FFFD for one that is no character |
| `%e` | a float with an exponent, `1.234568e+03` |
| `%g` | a float in the shortest form, as `%v` prints one |

The verbs a string takes, `%v`, `%s`, `%q`, `%x` and `%X`, print a value through its `Error` or `String` method, whatever its type is declared over, as Go's do. Every other verb prints the value itself. So `%g` of a temperature that prints as `21.5°C` is `21.5`, and `%d` of a level that prints as `low` is its number.

`%+v` prints an error's chain: its message, and then each source's after a colon and a space. The `+` flag goes nowhere else ([The cause](/book/17-errors/03-the-cause/)).

## Precision, width and zeros

A precision is:

- a float's digits after the point with `%f` and `%e`, and in all with `%g` and `%v`;
- a string's characters with `%s`, `%q` and `%v`;
- an integer's least digits with `%d`, `%x`, `%X`, `%o` and `%b`.

A zero before the width pads a number with zeros after its sign instead of spaces before it: `%05d`, `%02x` and `%08.3f`.

- The minus flag overrides it, and so does a precision on an integer, as in Go.
- An infinity or `NaN`, which has no digits to put zeros before, is padded with spaces.
- The zero flag goes with a number printed as one and nothing else: not with a string, and not with `%v`, `%x` or `%X` of a number whose type prints as its `String`.

A width and a precision are a million at most. That is the bound Go's `fmt` holds one to when it is passed as an argument, where a larger one prints `%!(BADWIDTH)`. Here it is written in the format, so a larger one is refused when the program is compiled.

## A format is checked

Since the format is read when the program is compiled, it is also checked then, as `go vet` checks Go's, but as an error. These are refused:

- a verb that does not fit its argument: `fmt.Printf format %d takes an integer, not string`;
- an argument the format does not read;
- a verb or flag `fmt` does not have;
- a format that is neither a string literal nor a constant declared as one, since its text must be known when the program is built.

## Floats

A float prints in the shortest form that reads back as it, with Go's rule for the exponent, and an `f32` with the digits an `f32` needs:

```snello
# package main
#
# import (
# 	"fmt"
# 	"math"
# )
#
# func main() {
# 	inf := math.Inf(1)
# 	nan := math.NaN()
fmt.Println(0.1, 1.0/3, 5e-324, 1e21, 1e20, 123456789.0, 1e6, 123456.0)
// 0.1 0.3333333333333333 5e-324 1e+21 1e+20 1.23456789e+08 1e+06 123456
fmt.Println(inf, -inf, nan, 9007199254740993.0, Some(inf), []f64{nan, 1})
// +Inf -Inf NaN 9.007199254740992e+15 Some(+Inf) [NaN 1]
fmt.Printf("[%.3d] [%8.3d] [%.3d] [%.0d] [%-5d|] [%t]\n", 7, 7, -7, 0, 42, false)
// [007] [     007] [-007] [] [42   |] [false]
fmt.Printf("[%x] [%X] [%o] [%b] [%c] [%x] [%x]\n", 255, 255, 8, 5, 'é', -255, "hi")
// [ff] [FF] [10] [101] [é] [-ff] [6869]
fmt.Printf("[%e] [%.2e] [%g] [%.3g]\n", 1234.5678, 1234.5678, 1e21, 1234.5678)
// [1.234568e+03] [1.23e+03] [1e+21] [1.23e+03]
fmt.Printf("[%05d] [%05d] [%02x] [%08b] [%08.3f] [%-05d] [%06.3d]\n", 42, -42, 7, 5, 3.14159, 42, 42)
// [00042] [-0042] [07] [00000101] [0003.142] [42   ] [   042]
# }
```

```text
0.1 0.3333333333333333 5e-324 1e+21 1e+20 1.23456789e+08 1e+06 123456
+Inf -Inf NaN 9.007199254740992e+15 Some(+Inf) [NaN 1]
[007] [     007] [-007] [] [42   |] [false]
[ff] [FF] [10] [101] [é] [-ff] [6869]
[1.234568e+03] [1.23e+03] [1e+21] [1.23e+03]
[00042] [-0042] [07] [00000101] [0003.142] [42   ] [   042]
```

## fmt.Stringer

A type that implements `fmt.Stringer`, listed after `impl` with a `String` method returning a string, prints as what that method returns. It does so by `Println`, `%v`, `%s` and `%q`, and inside a struct or a slice too, as a type implementing `Error` prints as its message:

```snello
# package main
#
# import "fmt"
#
struct Celsius impl fmt.Stringer {
	deg f64
}

func (c ref Celsius) String() string { return fmt.Sprintf("%.1f°C", c.deg) }
#
# struct Reading {
# 	place string
# 	temp  Celsius
# }
#
# func main() {
# 	c := Celsius{deg: 21.5}
# 	fmt.Println(c, Reading{place: "attic", temp: Celsius{deg: -3}})
# }
```

```text
21.5°C {attic -3.0°C}
```

`fmt.Println(c, Reading{place: "attic", temp: Celsius{deg: -3}})` then prints `21.5°C {attic -3.0°C}`.

The trait is named, as every Snello trait is. A type with a `String` method that does not list `fmt.Stringer` prints as its fields or, declared over a number, as its number. `time.Duration` lists it, `type Duration i64 impl fmt.Stringer`, and prints as `1h30m0s`.

## fmt.Formatter

A `String` gives one text, whatever the verb. A type that wants to honour the verb, the width, the precision and the flags lists `fmt.Formatter` instead, and writes `Format`. `Format` is given the verb and a `fmt.State`, which:

- holds the verb's width and precision as `Width()` and `Precision()`, each an `int?`;
- holds its flags as `Minus()` and `Zero()`;
- takes the text as an `io.Writer` that `Fprintf` writes into;
- or takes it through `Pad`, which adds a text as `%s` would under the width, the precision and the minus flag, and `PadNumber`, which adds a number's text as `%d` would, with zeros after its sign under the zero flag.

`fmt` pads nothing a `Format` writes, so a `Format` that only writes ignores the width:

```snello
# package main
#
# import (
# 	"fmt"
# 	"strconv"
# )
#
struct Money impl fmt.Formatter {
	cents int
}

func (m ref Money) Format(f mut fmt.State, verb rune) {
	if verb == 'd' {
		f.PadNumber(ref strconv.Itoa(m.cents))
		return
	}

	f.Pad(ref fmt.Sprintf("$%d.%02d", m.cents/100, m.cents%100))
}
#
# func main() {
# 	m := Money{cents: 150}
# 	fmt.Printf("[%8v] [%-8v] [%d] [%08d]\n", m, m, m, m)
# }
```

```text
[   $1.50] [$1.50   ] [150] [00000150]
```

`fmt.Printf("[%8v] [%-8v] [%d] [%08d]", m, m, m, m)` prints `[   $1.50] [$1.50   ] [150] [00000150]`.

- `Format` is called ahead of `String` or `Error`, for every verb.
- The compiler lets a `Formatter` take any verb, since the type decides what each prints. The count of arguments is checked as for any type, and `%+v` stays an error's chain.
- `Println`, `Sprint` and a value inside a struct, a slice or an option call `Format` with `v` and no width.
- A trait value of `fmt.Formatter` prints through its table, as one of `fmt.Stringer` does.

There is one `Format` for every verb, as Go's `Formatter` has, where Rust has a trait per verb, `Display`, `LowerHex` and the rest.
