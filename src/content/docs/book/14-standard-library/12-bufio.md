---
title: "14.12. bufio"
description: "Buffered reading and writing with bufio: a Writer, a Scanner for lines, words or records of your own, and a Reader."
---
`bufio` puts a buffer between the program and a file. Each of its types borrows the reader or writer under it, `mut`, for as long as it lives. So a `bufio.Writer` is a struct that holds a borrow ([Structs and closures that hold a borrow](/book/06-borrows/10-structs-and-closures-that-hold-a-borrow/)): lent to calls and dropped at the end of its scope, but not stored or sent.

## Writer

A `Writer` implements `io.Writer`, so `fmt.Fprintln` and `io.Copy` write through it. Nothing reaches the file until the buffer fills or `Flush` is called, which a program does when it is done writing. A `defer out.Flush()` is refused, since `out` holds a borrow: `a deferred call borrows only a whole variable or a field of one, one that is a borrow or holds none`.

Since a `Reader` or `Writer` holds what it wraps `mut`, the program cannot reach that value directly while the buffer lives; Go's program keeps using it beside the buffer. `Get` lends it back through the buffer. A server reading a connection line by line through a `Reader` answers on the same connection with `r.Get().WriteString(...)`. Once the buffer's last use is past, the value is the program's again.

```snello
# package main
#
# import (
# 	"bufio"
# 	"fmt"
# 	"os"
# )
#
# func main() {
stdout := os.Stdout()
out := bufio.NewWriter(mut stdout)
fmt.Fprintln(mut out, "two", 2)
out.WriteByte('\n')
out.Flush()
# }
```

`NewWriterSize(w, n)` sets the buffer's size, and a size of zero or less is `NewWriter`'s 4096.

A failure costs no data. A `Writer` keeps the first error it meets, and returns it from every later `Write` and `Flush`, an empty write included. A byte the file took is never written again.

## Scanner

A `Scanner` reads lines:

- `Scan` reads the next, and says whether there was one.
- `Bytes` lends it without its ending, a newline or a carriage return and a newline. `Bytes` borrows the scanner, so a line is used, or copied with `Text`, before the next `Scan`.
- `Text` copies it.

A last line without a newline is a line, and an empty file has none. A failed read ends the scan: what was read before it is given as the last line, and `Err` says why.

A line is at most `bufio.MaxScanTokenSize`, 64 KiB, unless `sc.Buffer(n)` sets another limit. A longer one ends the scan with `bufio.Scanner: token too long`. So input a program does not control cannot make it hold a line without bound. The limit holds whatever the reader under it gives at a call, a file's whole block included, since the scanner reads no more than the limit leaves room for, as Go's does.

```snello
# package main
#
# import (
# 	"bufio"
# 	"fmt"
# 	"strings"
# )
#
# func main() {
# 	f := strings.NewReader("first line\nsecond\n")
sc := bufio.NewScanner(mut f)
for sc.Scan() {
	fmt.Println(sc.Text(), len(sc.Bytes()))
}
# }
```

### Words

`bufio.Words(mut r)` makes a `Scanner` that reads words instead: the runs between white space, as Go's `ScanWords` splits them, white space being what `unicode.IsSpace` says it is.

- It is a second constructor where Go has a `Split` method. So a `Scanner` reads one kind of piece from its first `Scan` to its last, where Go's `Split` panics when called after scanning starts.
- The white space before a word never fills the buffer, and a word past the limit ends the scan as a long line does.
- A word read in many small pieces is decoded once: the search goes on from where the last stopped. Go's `ScanWords` decodes the word again from its start after every read.

### A split function

A `Scanner` reads any other piece through a split function. `bufio.NewScannerSplit(mut r, split)` takes a `func(data ref []byte, atEOF bool) bufio.Split?`:

- It is given the bytes read and not scanned, and whether the input has ended.
- It returns the next token as a range of them and how far to move past it, `bufio.Split{Start, End, Advance}`.
- It returns `None` for more input, and at the end for nothing left.

`ScanLines`, `ScanWords`, `ScanRunes` and `ScanBytes` are provided. A program's own cuts its records:

```snello
# package main
#
# import (
# 	"bufio"
# 	"fmt"
# 	"strings"
# )
#
# func main() {
# 	f := strings.NewReader("a,b,c")
commas := func(data ref []byte, atEOF bool) bufio.Split? {
	if i := data.Index(ref ',') {
		return Some(bufio.Split{Start: 0, End: i, Advance: i + 1})
	}

	if atEOF && len(data) > 0 {
		return Some(bufio.Split{Start: 0, End: len(data), Advance: len(data)})
	}

	return None
}
fields := bufio.NewScannerSplit(mut f, commas)
# 	for fields.Scan() {
# 		fmt.Println(fields.Text())
# 	}
# }
```

The token is a range rather than a slice, as Go's split functions return. `Bytes` lends it from the Scanner's buffer after `Scan`, where a view returned by the function could not be kept.

- A split function is given empty data only once the input has ended, so empty data means the end and nothing else.
- Its `Split` must lie within the data, the token ending by `Advance`. One outside ends the scan with `bufio.Scanner: bad split` in `Err`.
- `NewScanner` and `Words` keep their own searches, which resume where they stopped. So lines and words are read faster than through `ScanLines` and `ScanWords`.

## Reader

A `Reader` hands out bytes, text up to a delimiter, or what an `io.Reader` is asked, from blocks it reads ahead. At the end of the input `ReadString` gives what was left and then `None`. A later call asks the file again, so a log another program appends to is read on as it grows. A `Reader` whose file fails in the middle of `ReadString` keeps what it had read, and the next call returns it with what follows.

- **`ReadBytes(delim)`** is `ReadString` giving bytes.
- **`ReadSlice(delim)`** lends the next line from the buffer with no copy, until the `Reader` is next asked anything. It refuses one the buffer cannot hold whole with `bufio: buffer full`, leaving the bytes for `ReadBytes`.
- **`Peek(n)`** lends the next `n` bytes without reading them, fewer at the end of the input. It refuses a count below zero or past the buffer's 4096 bytes with Go's errors, `bufio: negative count` and `bufio: buffer full`.
- **`Discard(n)`** moves past bytes.
- **`Buffered` and `Size`** say what the buffer holds and how large it is.
- **`Reset`** drops what it holds, keeping the reader it was made with, since the borrow is for its life.

A `Writer` has `WriteRune`, `Size` and `Reset` likewise.

The bytes `ReadSlice` and `Peek` lend are the buffer's, lent until the `Reader` is next asked anything, and the compiler holds a program to that. Go's documentation says they stop being valid at the next read.

### Unreading

`UnreadByte` puts back the last byte read, by `Read`, `ReadByte`, `ReadRune`, `ReadString`, `ReadBytes` or `ReadSlice`. It returns `false`, changing nothing, before any byte was read and after a `Peek`, an `UnreadRune` or another `UnreadByte`. It is Go's rule to the letter: a read that gives nothing at the end of the input leaves the last byte read where it was, so `UnreadByte` still puts it back, and so does a `Peek` refused for its count.

`UnreadRune` is stricter. It puts the rune back only when the call before it was the `ReadRune` that read it, and returns `false` after any other call. That is what Go's documentation says of its own; Go's implementation lets a few other calls through, a `Peek` refused for its count and some reads that give nothing, and Snello's none.

```snello
# package main
#
# import (
# 	"bufio"
# 	"fmt"
# 	"io"
# 	"strings"
# )
#
# func run() Result<(), io.Error> {
# 	in := strings.NewReader("REC1 and the rest")
r := bufio.NewReader(mut in)
match r.Peek(4) {
	Ok(head) => fmt.Println(string(head)),   // REC1, still to be read
	Err(e) => return Err(e),
}
# 	return Ok(())
# }
#
# func main() {
# 	run()
# }
```

```text
REC1
```

`fmt.Fprintln` is generic over its writer, and a buffered writer holds a borrow. A function that only borrows a type parameter's values may take a type argument that holds a borrow ([What a type parameter can do](/book/12-generics/02-what-a-type-parameter-can-do/)).
