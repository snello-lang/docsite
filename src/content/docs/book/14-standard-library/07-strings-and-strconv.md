---
title: "14.7. strings and strconv"
description: "The strings package for building and reading strings, and strconv for reading numbers, bools and quoted strings from text and writing them back."
---
What a string can do on its own is a method of the string ([Strings](/book/09-collections/02-strings/)): `s.Len()`, `s.Fields()`, `s.ToLower()`. The `strings` package has what works on more than one string or builds a new one piece by piece. It also has the same transformations as functions, for a call that reads better that way or a function value to pass along.

- **A `Builder`** copies each string it is given in one piece.
- **`Repeat` and `Join`** work out the length of their result and allocate it once.
- **`Repeat` gives a `string?`:** `None` for a negative count, or one whose result an `int` could not count. So the caller decides, `strings.Repeat(s, n) ?? ""`, where Go stops the program.
- **A search for a string**, `Contains`, `Index`, `LastIndex`, `Count`, `Replace`, `Split`, `SplitN` or `SplitOnce`, takes time in proportion to the text and the string sought, however close that string comes to matching everywhere. Go's `Index` can take a second on 20 MB.

```snello
# package main
#
# import (
# 	"fmt"
# 	"strings"
# )
#
# func main() {
# 	parts := []string{"x", "y", "z"}
var b strings.Builder
b.WriteString("tea")
b.WriteByte('k')
fmt.Println(b.String(), b.Len())                          // teak 4
fmt.Println(strings.Repeat("ab", 3) ?? "", strings.Join(ref parts, ", "))   // ababab x, y, z
# }
```

```text
teak 4
ababab x, y, z
```

## Builder

A `Builder` accumulates bytes. Its zero value is ready to use.

- `String()` gives the text so far as a new string, and `Reset()` empties it.
- `Println` and `%v` print it as its text so far.
- `Grow(n)` makes room for `n` more bytes in at most one allocation, for a builder whose final length is known. A count of zero or less, or one too large to add, does nothing.
- A `Builder` is an `io.Writer`. So `fmt.Fprintf(mut b, "%d", n)` writes into it, and `io.Copy(mut b, mut r)` fills it, each byte appended once.

`Join` takes a borrowed slice of strings and a separator. A `strings.Replacer` makes several replacements in one pass ([Searching and splitting by rune](/book/19-text/06-searching-and-splitting-by-rune/)).

## Reader

`strings.NewReader(s)` gives a string to whatever reads bytes, `bufio` or `io.Copy`, as an `io.Reader`. It owns the string, so that a `bufio.Scanner` can hold it, which a borrow could not. A literal moves in with nothing copied.

- Each `Read` copies what fits, and a read at the end gives zero.
- `ReadByte` and `ReadRune` give one at a time, as `byte?` and `(rune, int)?`, and `None` at the end, since reading a string cannot fail.
- `UnreadByte` and `UnreadRune` step back over the last one read.
- `Seek` moves to a position from the start, the current one or the end, as `io.Seeker` says.

## strconv

`strconv` reads numbers, bools and quoted strings from text and writes them back. It writes as a new string or, by the `Append` functions, after the bytes of a `mut []byte`, so that a line of numbers is built with no string between:

- `strconv.AppendInt(mut line, n, 10)` writes what `FormatInt(n, 10)` returns. It reports `false`, writing nothing, for a base outside 2 to 36.
- `AppendFloat(mut line, f, 2)`, `AppendBool` and `AppendQuote` write what their `Format` functions and `Quote` return.

Reading can fail, so every function that reads returns a `Result` whose error is a `strconv.Error`. It holds the function, the text and the reason, and prints as `strconv.Atoi: parsing "4x": invalid syntax`. Writing cannot fail, and no function of the package panics on what it is given.

```snello
# package main
#
# import (
# 	"fmt"
# 	"strconv"
# )
#
# func main() {
fmt.Println(strconv.Atoi("42"), strconv.Atoi("4x"))
// Ok(42) Err("strconv.Atoi: parsing \"4x\": invalid syntax")
match strconv.Atoi("x") {
	Ok(n) => fmt.Println(n),
	Err(e) => fmt.Println(e.Func, e.Text, e.Msg),            // Atoi x invalid syntax
}
# }
```

```text
Ok(42) Err("strconv.Atoi: parsing \"4x\": invalid syntax")
Atoi x invalid syntax
```

An error's `Kind()` says which failure it is, as Go's `ErrSyntax` and `ErrRange` do, so a program tells them apart without reading the message:

| Kind | The failure |
|---|---|
| `strconv.Syntax` | text that is not of the kind asked for |
| `strconv.Range` | a number the type does not hold |
| `strconv.Base` | a base that is none |

A range is a number's. Text that is no number is a syntax error however large the digits it starts with, so `Atoi("99999999999999999999x")` is `Syntax`; Go and Rust report the range as soon as the digits pass it. A program that clamps on `Range` therefore never clamps on text that was no number.

### Integers

`Atoi` and `Itoa` are base ten. `ParseInt(s, base)` and `ParseUint(s, base)` read an `int` and a `uint` in a base from 2 to 36, the letters `a` to `z` in either case standing for ten to thirty-five.

A base of 0 reads the base from the text, as an integer is written in a program: `0x` for sixteen, `0o` or a leading `0` for eight, `0b` for two, and ten without one. Only then may an underscore stand between two digits or after the prefix.

`FormatInt(n, base)` and `FormatUint(n, base)` write in a base, and return a `string?`. It is `None` for a base below 2 or above 36, where Go's `FormatInt` stops the program, so the caller decides, `strconv.FormatInt(n, base) ?? ""`. The base read from the text is for reading only, so `FormatInt(n, 0)` is `None`.

```snello
# package main
#
# import (
# 	"fmt"
# 	"strconv"
# )
#
# func main() {
fmt.Println(strconv.ParseInt("ff", 16), strconv.ParseInt("-0x_1F", 0), strconv.ParseInt("0755", 0))
// Ok(255) Ok(-31) Ok(493)
fmt.Println(strconv.ParseInt("12", 37), strconv.ParseUint("-1", 10))
// Err("strconv.ParseInt: parsing \"12\": invalid base 37") Err("strconv.ParseUint: parsing \"-1\": invalid syntax")
fmt.Println(strconv.FormatInt(-255, 16), strconv.FormatUint(255, 2), strconv.FormatInt(255, 1))
// Some("-ff") Some("11111111") None
# }
```

```text
Ok(255) Ok(-31) Ok(493)
Err("strconv.ParseInt: parsing \"12\": invalid base 37") Err("strconv.ParseUint: parsing \"-1\": invalid syntax")
Some("-ff") Some("11111111") None
```

A number in base sixteen, eight or two is more often printed with a verb, `%x`, `%o` and `%b` ([fmt](/book/14-standard-library/08-fmt/)), which take no base that could be wrong. `FormatInt` is for a base known only when the program runs.

### Floats

`ParseFloat` reads what Go's `ParseFloat` reads, underscores between digits and hexadecimal floats with their `p` exponent included, `1_000.5` and `0x1p-2`. It refuses what Go refuses, `-nan` and `0x10`.

- The result is the `f64` nearest the number written, however many digits it has, a tie going to the even one.
- A number past the largest `f64` is a `Range` error, and one too small to hold rounds to zero, as a literal does.

`ParseFloat32` reads an `f32` the same way, and is not `f32(ParseFloat(s))`. That rounds twice, to the nearest `f64` and then to the nearest `f32`, and the two roundings can land one `f32` away from the nearest.

```snello
# package main
#
# import (
# 	"fmt"
# 	"strconv"
# )
#
# func main() {
fmt.Println(strconv.ParseFloat32("1.00000017881393432617187499"))   // Ok(1.0000001), the nearest f32
fmt.Println(f32(strconv.ParseFloat("1.00000017881393432617187499").UnwrapOr(0)))   // 1.0000002, rounded twice
# }
```

```text
Ok(1.0000001)
1.0000002
```

`FormatFloat(f, prec)` writes `f` with `prec` digits after the point, rounded to them, as `%.2f` does, for a precision known only when the program runs. A negative `prec` asks for the shortest text that reads back as the same number, as `fmt.Println` prints a float.

Every digit written is exact, however many are asked for. An `f64` is a whole number times a power of two no smaller than 2⁻¹⁰⁷⁴, and 2⁻ᵏ written in decimal has exactly k digits after its point. So no `f64` has a digit that is not zero past the 1074th. `FormatFloat(5e-324, 1074)` is the smallest `f64` written out in full, 751 digits after 323 zeros, and a larger `prec` adds zeros that cost no arithmetic.

`FormatFloat32` does the same for an `f32`, whose shortest text is the shortest that reads back as the same `f32`.

```snello
# package main
#
# import (
# 	"fmt"
# 	"strconv"
# )
#
# func main() {
fmt.Println(strconv.FormatFloat(2.5, 2), strconv.FormatFloat(1e21, 0), strconv.FormatFloat(1e21, -1))
// 2.50 1000000000000000000000 1e+21
fmt.Println(strconv.FormatFloat32(f32(0.1), -1), strconv.FormatFloat(f64(f32(0.1)), -1))
// 0.1 0.10000000149011612
# }
```

```text
2.50 1000000000000000000000 1e+21
0.1 0.10000000149011612
```

### Bools and quoted strings

`ParseBool` reads `1`, `t`, `T`, `true`, `TRUE` and `True` as true, and `0`, `f`, `F`, `false`, `FALSE` and `False` as false, as Go's does. `FormatBool` writes `true` or `false`.

`Quote` writes a string as a literal in double quotes, as `%q` does. `Unquote` reads a literal back, and the whole text must be the literal:

- a string in double quotes, with its escapes;
- a string in back quotes, taken as it is;
- one character in single quotes, given as a string.

```snello
# package main
#
# import (
# 	"fmt"
# 	"strconv"
# )
#
# func main() {
fmt.Println(strconv.Quote("a\tb"), strconv.Unquote("\"a\\tb\""), strconv.Unquote("'x'"), strconv.Unquote("\"open"))
// "a\tb" Ok("a\tb") Ok("x") Err("strconv.Unquote: parsing \"\\\"open\": invalid syntax")
# }
```

```text
"a\tb" Ok("a\tb") Ok("x") Err("strconv.Unquote: parsing \"\\\"open\": invalid syntax")
```
