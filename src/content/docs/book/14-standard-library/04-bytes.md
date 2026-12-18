---
title: "14.4. bytes"
description: "bytes.Buffer, a run of bytes written at its end and read from its front: what an encoder writes into and a decoder reads from."
---
`bytes.Buffer` is a run of bytes written at its end and read from its front: what an encoder writes into and a decoder reads from. It is an `io.Writer`, an `io.Reader` and a `fmt.Stringer`. So `fmt.Fprintf` writes into it, `io.Copy` and `io.ReadAll` read from it, and `fmt.Println` prints what it holds.

Its zero value is ready, `var b bytes.Buffer`. `NewBuffer(b)` takes a slice to read, and `NewBufferString(s)` a copy of a string.

## Writing

The writing half is `strings.Builder`'s:

- `WriteString`, `WriteByte`, `WriteRune` and `Grow` cannot fail, and return nothing.
- `Write` is `io.Writer`'s method, and so returns a `Result`.
- `Cap()` is the capacity of the slice under it, and `Available()` the room left after the bytes written, read or not. So a writer that knows what comes can `Grow` once.

## Reading

The reading half is `bufio.Reader`'s, without the errors a Buffer cannot have:

- `ReadByte` gives a `byte?`, and `ReadRune` a `(rune, int)?`.
- `ReadBytes` and `ReadString` give the bytes up to a delimiter, and `None` once every byte was read.
- `UnreadByte` and `UnreadRune` put the last back when the last call was the read. A write or a `Grow` between them ends that, and they return `false`.
- `Next(n)` reads `n` bytes and lends them, and `Bytes()` lends what is left. Each is lent until the Buffer is next asked anything, and the compiler holds a program to that. Go's documentation says those slices stop being valid at the next change; here using one after it is a compile error.
- `Truncate(n)` keeps the first `n` bytes not read yet, as a slice's `Truncate` does, where Go's panics for an `n` out of range.

```snello
# package main
#
# import (
# 	"bytes"
# 	"fmt"
# )
#
# func main() {
var b bytes.Buffer
b.WriteString("REC1")
b.WriteByte(1)
fmt.Fprintf(mut b, "%d", 42)
fmt.Println(b.Len(), b.ReadByte())         // 7 Some(82)
# }
```

```text
7 Some(82)
```

## How it grows

The Buffer is Go's: one slice, and an index into it where reading has got to. All of it is dropped once everything is read. When the slice is full, the bytes not read yet move to its start only if they fill at most half of it; otherwise the slice grows. That is Go's rule: a move of some bytes always makes room for as many more, so a queue with a long backlog does not move the backlog on every write.

## What the package leaves out

- **Searches and comparisons on `[]byte`.** Go's `bytes` package has them as functions. In Snello they are methods of the slice, `b.Equal(o)` and `b.Find(sub)` ([Slices](/book/09-collections/01-slices/)), so the package has only the Buffer.
- **`ReadFrom` and `WriteTo`.** They exist so that Go's `io.Copy` can find a faster path by asking an interface at run time. Snello's `io.Copy` is compiled for the two types it is given, and has no counterpart for that.
