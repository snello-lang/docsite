---
title: "14.12. bufio"
description: "bufio puts a buffer between the program and a file."
---
`bufio` puts a buffer between the program and a file. Each of its types borrows the reader or writer under it, `mut`, for as long as it lives, so a `bufio.Writer` is a borrow-holding struct in the sense of chapter 6: lent to calls and dropped at the end of its scope, but not stored or sent. It implements `io.Writer`, so `fmt.Fprintln` and `io.Copy` write through it, and nothing reaches the file until the buffer fills or `Flush` is called, which a program defers right after making the writer.

Since a `Reader` or `Writer` holds what it wraps `mut`, the program cannot reach that value directly while the buffer lives, where Go's program keeps using it beside the buffer. `Get` lends it back through the buffer: a server reading a connection line by line through a `Reader` answers on the same connection with `r.Get().WriteString(...)`. Once the buffer's last use is past, the value is the program's again.

```snello ignore
stdout := os.Stdout()
out := bufio.NewWriter(mut stdout)
defer out.Flush()
fmt.Fprintln(mut out, "two", 2)
out.WriteByte('\n')
```

A `Scanner` reads lines: `Scan` reads the next and says whether there was one, `Bytes` lends it without its ending, a newline or a carriage return and a newline, and `Text` copies it. A last line without a newline is a line; an empty file has none; a failed read ends the scan, after what was read before it is given as the last line, and `Err` says why. A line is at most `bufio.MaxScanTokenSize`, 64 KiB, unless `sc.Buffer(n)` sets another limit; a longer one ends the scan with `bufio.Scanner: token too long`, so input a program does not control cannot make it hold a line without bound. The limit holds whatever the reader under it gives at a call, a file's whole block included, since the scanner reads no more than the limit leaves room for, as Go's does. `Bytes` borrows the scanner, so a line is used, or copied with `Text`, before the next `Scan`. A `Reader` hands out bytes, text up to a delimiter, or what an `io.Reader` is asked, from blocks it reads ahead; at the end of the input `ReadString` gives what was left and then `None`, and a later call asks the file again, so a log another program appends to is read on as it grows. A failure costs no data. A `Writer` keeps the first error it meets and returns it from every later `Write` and `Flush`, an empty write included, and a byte the file took is never written again; `NewWriterSize(w, n)` sets the buffer's size, and a size of zero or less is `NewWriter`'s 4096; a `Reader` whose file fails in the middle of `ReadString` keeps what it had read, and the next call returns it with what follows. [`compiler/internal/backendtest/testdata/failures.snello`](https://github.com/snello-lang/snello/blob/main/compiler/internal/backendtest/testdata/failures.snello) shows all three.

```snello ignore
sc := bufio.NewScanner(mut f)
for sc.Scan() {
	fmt.Println(sc.Text(), len(sc.Bytes()))
}
```

`bufio.Words(mut r)` makes a `Scanner` that reads words instead: the runs between white space, as Go's `ScanWords` splits them, white space being what `unicode.IsSpace` says it is. It is a second constructor where Go has a `Split` method, so a `Scanner` reads one kind of piece from its first `Scan` to its last, where Go's `Split` panics when called after scanning starts. The white space before a word never fills the buffer, and a word past the limit ends the scan as a long line does. A word read in many small pieces is decoded once: the search goes on from where the last stopped, where Go's `ScanWords` decodes the word again from its start after every read, which made a word of 64 KiB read a byte at a time cost Go's about two billion rune decodes.

A `Scanner` reads any other piece through a split function: `bufio.NewScannerSplit(mut r, split)` takes a `func(data ref []byte, atEOF bool) bufio.Split?`, which is given the bytes read and not scanned and whether the input has ended, and returns the next token as a range of them and how far to move past it, `bufio.Split{Start, End, Advance}`, or `None` for more input, and at the end for nothing left. `ScanLines`, `ScanWords`, `ScanRunes` and `ScanBytes` are provided; a program's own cuts its records:

```snello ignore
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
```

The token is a range rather than a slice, as Go's split functions return, because `Bytes` lends it from the Scanner's buffer after `Scan`, where a view returned by the function could not be kept. A split function is given empty data only once the input has ended, so empty data means the end and nothing else; its `Split` must lie within the data, the token ending by `Advance`, and one outside ends the scan with `bufio.Scanner: bad split` in `Err`. `NewScanner` and `Words` keep their own searches, which resume where they stopped, so lines and words are read faster than through `ScanLines` and `ScanWords`.

A `Reader` also has `ReadSlice(delim)`, which lends the next line from the buffer with no copy, until the `Reader` is next asked anything, and refuses one the buffer cannot hold whole with `bufio: buffer full`, leaving the bytes for `ReadBytes`; `Discard(n)` moves past bytes; `Buffered` and `Size` say what the buffer holds and how large it is; `Reset` drops what it holds, keeping the reader it was made with, since the borrow is for its life. A `Writer` has `WriteRune`, `Size` and `Reset` likewise. `UnreadByte` puts back the last byte any read gave, `ReadSlice` included. A `Reader` also has `Peek(n)`, which lends the next `n` bytes without reading them, fewer at the end of the input, and refuses a count below zero or past the buffer's 4096 bytes with Go's errors, `bufio: negative count` and `bufio: buffer full`. The bytes are the buffer's, lent until the `Reader` is next asked anything, which the compiler holds a program to, where Go's documentation says they stop being valid at the next read. `ReadBytes(delim)` is `ReadString` giving bytes. `UnreadByte` puts back the last byte read, by `Read`, `ReadByte`, `ReadRune`, `ReadString` or `ReadBytes`, and returns `false`, changing nothing, before any byte was read and after a `Peek`, an `UnreadRune` or another `UnreadByte`. It is Go's rule to the letter: a read that gives nothing at the end of the input leaves the last byte read where it was, so `UnreadByte` still puts it back, and so does a `Peek` refused for its count. `UnreadRune` is stricter: it puts the rune back only when the call before it was the `ReadRune` that read it, and returns `false` after any other call. That is what Go's documentation says of its own; Go's implementation lets a few other calls through, a `Peek` refused for its count and some reads that give nothing, and Snello's none.

```snello ignore
r := bufio.NewReader(mut in)
match r.Peek(4) {
	Ok(head) => fmt.Println(string(head)),   // REC1, still to be read
	Err(e) => return Err(e),
}
```

Passing a buffered writer to `fmt.Fprintln`, which is generic over its writer, is what made the one exception to chapter 12's rule on type arguments: a function that only borrows a type parameter's values may take a type argument that holds a borrow.
