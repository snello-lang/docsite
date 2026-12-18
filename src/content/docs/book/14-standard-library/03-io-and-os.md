---
title: "14.3. io and os"
description: "Files, readers and writers, directories and the environment with io and os, and the io.Error every failure of them reports."
---
Every `os` function that can fail returns a `Result` whose error is an `io.Error`. It holds the operation that failed, the path or stream it was on, and the system's reason.

- **It prints as one line**, `open /nonexistent: no such file or directory`. A type implementing the `Error` trait prints as its `Error()` message wherever a value is printed, inside an `Err(...)` as well.
- **`e.Kind()` tells one failure from another:** `NotExist`, `Permission`, `Exists`, `Other`, or for a connection `Refused`, `Reset` or `TimedOut`.
- **A program's own reader, writer or parser reports its failures the same way**, with `io.NewError("parse", "config.toml", "unexpected end", io.Other)`. An error on no path prints without one, `decode: bad header`, and one with no operation is its message alone.

```snello no_run
# package main
#
# import (
# 	"io"
# 	"os"
# )
#
func copy(src ref string, dst ref string) Result<i64, io.Error> {
	in := os.Open(src)?
	out := os.Create(dst)?
	n := io.Copy(mut out, mut in)?
	out.Close()?
	in.Close()?
	return Ok(n)
}
#
# func main() {
# 	copy("notes.txt", "notes.bak")
# }
```

## Closing a file

An `os.File` implements `Drop`: a file that goes out of scope is closed, on every path out of the function. `Close` consumes the file and reports the failure, which `Drop` cannot. So a program that cares about the error calls `Close`, and one that does not lets the file go.

## The standard streams

The three standard streams are files too. They are open when the program starts and stay open for its life: `os.Stdout().WriteString("direct\n")`.

- **Nothing is held back on them.** What `fmt` prints and what is written to `os.Stdout` and `os.Stderr` go out at once and in order. A prompt printed without a newline shows before the program reads its answer, and a write that fails says so at the write.
- **`fmt.Println` builds its whole line and writes it once**, so two tasks' lines never interleave.
- **A program that writes much in small pieces** wraps the stream in a `bufio.Writer`.
- **On a Windows console** the streams are read and written as the console's own UTF-16, so a program's text shows as written whatever the console's code page. A line that starts with Ctrl-Z ends the input, as Ctrl-D does on a terminal elsewhere.

## Whole files and trees

- `os.WriteString(path, s)` writes a whole file, as `ReadToString` reads one.
- `os.Remove` removes one file or empty directory, and `os.RemoveAll` a whole tree, naming the entry it failed on when it fails.
- `os.MkdirTemp(dir, "build-*")` puts a random number where the pattern's last `*` is. When `dir` itself is missing it reports its stat, `stat /tmp/gone: no such file or directory`, as Go does.

## Readers and writers

`io.Reader` and `io.Writer` are traits with one method each, `Read(buf mut []byte)` and `Write(buf ref []byte)`. `os.File` implements both, and `io.Seeker` too. A program's own types may implement them too, and then `io.Copy` and `fmt.Fprintln` work on them.

`io.Copy` is a generic function over the two traits, `Copy<W: Writer, R: Reader>(dst mut W, src mut R)`. So a copy between two files is one copy of the function, with the reads and writes called directly. A writer that takes fewer bytes than it was given is asked again for the rest.

`io.ReadAll(mut r)` reads a reader to its end and returns every byte. `io.ReadFull(mut r, mut buf)` reads exactly `len(buf)` bytes, asking `Read` as often as it takes, which a decoder needs for a field of a fixed size:

- It returns `0` when the input ends before any byte, as `Read` does at the end.
- It returns an error of kind `io.UnexpectedEOF` when the input ends partway, since the field is not all there.

So a clean end and a cut record are told apart, as Go's `ReadFull` tells `io.EOF` from `io.ErrUnexpectedEOF`.

```snello
# package main
#
# import (
# 	"io"
# 	"strings"
# )
#
# func run() Result<(), io.Error> {
# 	r := strings.NewReader("ab\x02xy")
field := make([]byte, 3)
for io.ReadFull(mut r, mut field)? == 3 {      // 0 at a clean end; a cut record is an error
	name := make([]byte, int(field[2]))
	io.ReadFull(mut r, mut name)?
}
# 	return Ok(())
# }
#
# func main() {
# 	run()
# }
```

`io.Discard` is a writer that keeps nothing, for output a program must write and does not want. It is a type with nothing in it, so its zero value is ready, `var sink io.Discard`, and a struct field or a function's result can be one. It is not a package variable, as Go's is, since a package variable is never lent `mut`.

The other helpers:

- **`io.CopyN(mut dst, mut src, n)`** copies `n` bytes and no more. A source that ends first is an error of kind `UnexpectedEOF` whose `Written()` is the count it managed.
- **`io.WriteString(mut w, s)`** writes a string to any writer with nothing copied. `s.Bytes()` lends the string's bytes as a `ref []byte`, the view a writer reads, where `[]byte(s)` would copy them.
- **`io.LimitReader(mut r, n)`** is a reader that ends after `n` bytes. It borrows `r`, which reads on from the limit once the limited reader is gone. So a record is read out of a stream through `ReadAll` or a decoder.
- **`io.ChainReader(a, b)`** reads two readers it takes as one stream, the first to its end, then the second. A third is a chain of a chain.

```snello no_run
# package main
#
# import (
# 	"fmt"
# 	"io"
# 	"os"
# 	"strings"
# )
#
# func run() Result<(), io.Error> {
# 	f := os.Open("data.bin")?
# 	out := os.Stdout()
# 	header := "HTTP/1.1 200 OK\r\n"
# 	body := os.Open("body.html")?
head := io.ReadAll(mut io.LimitReader(mut f, 16))?       // the first 16 bytes; f reads on from byte 16
io.WriteString(mut out, "HTTP/1.1 200 OK\r\n")?       // no copy of the literal
both := io.ChainReader(strings.NewReader(header), body)  // body, an os.File, is taken
# 	fmt.Println(len(head))
# 	io.Copy(mut out, mut both)?
# 	return Ok(())
# }
#
# func main() {
# 	run()
# }
```

## Offsets and seeking

`f.ReadAt(mut buf, off)` and `f.WriteAt(ref buf, off)` read and write at an offset from the start, and leave the file's position where it was. So two readers share one file, and a record is read by its number.

- `ReadAt` returns fewer bytes than asked only at the end, and none past it.
- `WriteAt` past the end leaves a gap of zeros.
- They are `io.ReaderAt` and `io.WriterAt`, which `strings.Reader` implements for reading too.

`f.Seek(pos)` moves a file's position and returns the new one, counted from the start. Where to is an `io.SeekFrom`:

| `io.SeekFrom` | Counts from |
|---|---|
| `io.Start(n)` | the start |
| `io.Current(n)` | where the file is, signed |
| `io.End(n)` | the file's end, signed |

This is Rust's shape rather than Go's `Seek(offset, whence)`, whose `whence` is an `int` that can hold a value meaning nothing. Here a position before the start cannot be written, and there is no fourth way to count. Moving past the end is allowed, as the system allows it. A pipe or a terminal has no position, and seeking one fails.

```snello no_run
# package main
#
# import (
# 	"fmt"
# 	"io"
# 	"os"
# )
#
# func run() Result<(), io.Error> {
# 	f := os.Open("records.bin")?
at := f.Seek(io.Start(33))?           // the third record
rest := io.ReadAll(mut f)?
size := f.Seek(io.End(0))?
# 	fmt.Println(at, len(rest), size)
# 	return Ok(())
# }
#
# func main() {
# 	run()
# }
```

## Opening a file with flags

`os.Open` reads and `os.Create` makes or empties. Everything else is `os.OpenFile(path, flag, perm)`, with Go's flags:

- one of `os.O_RDONLY`, `os.O_WRONLY` and `os.O_RDWR`;
- and any of `os.O_APPEND`, `os.O_CREATE`, `os.O_EXCL`, `os.O_SYNC` and `os.O_TRUNC`, added with `|`.

`perm` is the permissions of a file the call makes, before the umask, written in octal as the system writes them. Windows keeps no such permissions and has no umask: a file made without the owner's write bit is read-only, and the rest of `perm` is not kept.

```snello no_run
# package main
#
# import (
# 	"io"
# 	"os"
# )
#
func log(path ref string, line ref string) Result<(), io.Error> {
	f := os.OpenFile(path, os.O_WRONLY|os.O_APPEND|os.O_CREATE, 0o600)?   // made when missing, every write at the end
	f.WriteString(line)?
	return f.Close()
}
#
# func main() {
# 	log("app.log", "started\n")
# }
```

`os.OpenOptions` says the same with named settings, each a field with a default ([Default field values](/book/23-default-field-values/)): `Read` is `true`, `Perm` is `0o666`, and the rest are `false`.

- `Append` implies `Write`.
- `Create`, `Truncate` and `Exclusive` need `Write` or `Append`.
- `Truncate` cannot go with `Append`.

So a file opened for reading alone is never made or emptied. Any other combination is an invalid argument.

```snello no_run
# package main
#
# import (
# 	"io"
# 	"os"
# )
#
# func run() Result<(), io.Error> {
# 	path := "app.log"
f := os.OpenOptions{Read: false, Append: true, Create: true, Perm: 0o600}.Open(path)?   // the log above
# 	f.WriteString("started\n")?
# 	return Ok(())
# }
#
# func main() {
# 	run()
# }
```

`O_CREATE|O_EXCL` fails with an error of kind `io.Exists` when the file is there. That is how a program takes a lock file or refuses to overwrite.

The flags' numbers are Snello's own, the same on every system, where Go's are the system's and differ between Linux and macOS. A flag the package does not name is an invalid argument.

`os.ReadFile(path)` reads a whole file as bytes, into one block of the size the file reports. `os.WriteFile(path, data, perm)` writes one. `ReadToString` and `WriteString` do the same for text.

## What the system says of a file

`os.Stat(path)` returns a `FileInfo`:

| Method | Gives |
|---|---|
| `Name()` | the last element of the path |
| `Size()` | the size in bytes |
| `Mode()` | an `os.FileMode` |
| `ModTime()` | a `time.Time` |
| `IsDir()` | whether it is a directory |

`Stat` follows a symbolic link and describes the file it leads to; `os.Lstat` describes the link itself. A `FileInfo` is a struct, not Go's interface, since there is one kind of it.

`Mode()` is an `os.FileMode`, with Go's bits:

- the nine permission bits, as the system writes them;
- a bit for each kind of file that is not a regular one: `os.ModeDir`, `os.ModeSymlink`, `os.ModeNamedPipe`, `os.ModeSocket`, `os.ModeDevice`, `os.ModeCharDevice`;
- `os.ModeSetuid`, `os.ModeSetgid` and `os.ModeSticky`.

`m.IsDir()`, `m.IsRegular()`, `m.Perm()` and `m.Type()` read it, and it prints as `ls` prints a mode. On Windows the nine bits are made from the file's read-only flag: `0444` for a read-only file, `0666` for any other, `0777` for a directory and `0555` for a read-only one. So the example below prints `-rw-rw-rw-` there:

```snello no_run
# package main
#
# import (
# 	"fmt"
# 	"io"
# 	"os"
# )
#
# func run() Result<(), io.Error> {
fi := os.Stat("notes.txt")?
fmt.Println(fi.Name(), fi.Size(), fi.Mode())      // notes.txt 5 -rw-r--r--
if fi.Mode().Perm() & 0o077 != 0 {
	fmt.Println("others can read it")
}
# 	return Ok(())
# }
#
# func main() {
# 	run()
# }
```

## Directories

`os.ReadDir(path)` returns what a directory holds as a slice of `DirEntry`, sorted by name, without `.` and `..`. An entry has `Name()`, `IsDir()` and `Type()`, the bits of its kind. Reading the directory gives these without asking the system about each file; `os.Stat` of the name says the rest.

- `os.Mkdir(path, perm)` makes one directory, whose parent must exist.
- `os.MkdirAll(path, perm)` makes it and every parent it lacks, and is no failure when it is there already.
- `os.Rename(from, to)` renames or moves a file or a directory, and replaces a file `to` names. A `to` that is a directory is refused as `file exists`, as Go refuses it.

```snello no_run
# package main
#
# import (
# 	"fmt"
# 	"io"
# 	"os"
# )
#
# func run() Result<(), io.Error> {
# 	dir := "."
for _, e := range ref os.ReadDir(dir)? {
	if e.IsDir() {
		fmt.Println(e.Name() + "/")
	}
}
# 	return Ok(())
# }
#
# func main() {
# 	run()
# }
```

`os.Getwd()` returns the current directory, and `os.Chdir(path)` changes it for the whole program, every task of it, as the system has one. `Getwd` is Go's: it is the `PWD` of the environment when that is an absolute path naming the current directory, which is the path the user came by, and what the system says otherwise.

Every error is worded as Go's is, so a program's messages read the same in both:

- `mkdir /a/b: no such file or directory`;
- `open /tmp/x: not a directory`, for a `ReadDir` of a file;
- `rename old new: no such file or directory`.

## The environment

`os.Getenv(key)` returns a variable's value, and an empty string when it is not set. `os.LookupEnv(key)` returns a `string?` that tells the two apart: `None` when the variable is not set, and `Some("")` when it is set to nothing. Go returns a string and a `bool` instead.

```snello
# package main
#
# import (
# 	"fmt"
# 	"os"
# )
#
# func main() {
root := os.LookupEnv("BACKUP_ROOT") ?? "/backup"
# 	fmt.Println(root)
# }
```

On Windows a variable's name is matched with no regard to its case, `Path` and `PATH` being one variable, as the system matches it.

`os.Setenv(key, value)` sets a variable, and `os.Unsetenv(key)` removes one. `os.Environ()` returns them all, each as `KEY=value`. `Setenv` refuses an empty key, a key holding `=`, and a zero byte in either, with Go's error, `setenv: invalid argument`.

The environment a program reads is a copy of the one the program was started with, made the first time it is asked. Any task may read it while another sets a variable.

- **A variable the program started with** is lent with nothing copied, as a string literal and an argument of the command line are lent. It lives as long as the program.
- **A variable the program set** owns its bytes, which a later `Setenv` may free, so a read of it returns a copy.
- **`Setenv` never changes the C library's environment.** The C library's `setenv` moves memory another thread's `getenv` may be reading, which is why Rust made its `set_var` unsafe. So a C library bound to the program ([Binding C from a package](/book/14-standard-library/14-binding-c-from-a-package/)) reads the environment the program was started with.

`os.TempDir()` is the directory for temporary files: `TMPDIR`, or `/tmp`, on Linux and macOS, and on Windows the system's, from `TMP`, `TEMP` or the user's profile. `os.Getpid()` is the number of the process, and `os.Hostname()` the machine's name.

## Links, times, sizes and temporary files

A file's permissions, times and size are set by path:

- `os.Chmod(ref path, 0o755)` sets the permission bits, and the setuid, setgid and sticky bits where the system keeps them.
- `os.Chtimes(ref path, None, Some(time.Now()))` sets the time last changed and leaves the time last read as it is. Each time is an option, so a program sets one without reading the other first.
- `os.Truncate(ref path, 0)` empties a file, and a size past the end grows it with zero bytes.

Links:

- `os.Link(ref old, ref new)` makes a second name for a file, which lives while either name does.
- `os.Symlink("current.log", ref link)` makes a symbolic link holding a path as written, relative to the link's own directory when relative.
- `os.Readlink(ref link)` reads that text back. `Lstat` sees the link, and `Stat` what it points at.

`os.CreateTemp("", "upload-*.bin")` makes and opens a new file under the system's temporary directory, 0600, its name the pattern with a random number for its `*`. The caller removes it when done, `defer os.Remove(f.Name())`, with the name taken first.

An open `File` answers `Stat`, what the system says of it now, its name the last element of the path it was opened by. It also answers `Truncate`, which does not move the position of the next read or write.

On Windows, which keeps no permissions:

- `Chmod` sets or clears the read-only flag from the owner's write bit.
- A symbolic link to a directory is made as a directory link, which takes the target to exist, and making a link takes the right developer mode gives.
- `Readlink` reads a link or a junction.

Every function reports as the rest of the package does: `chmod /x: no such file or directory`, `link OLD NEW: file exists`, `readlink /x: invalid argument` for a file that is no link.

`os.Abs(ref path)` is the path made absolute against the current directory, and cleaned. `os.EvalSymlinks(ref path)` is where the file system arrives when it reads the path, every link followed, element by element: a path a program shows a user or compares with another. A chain of more than 255 links is an error, as a loop would be.

## The program and its user

`os.Executable()` is the absolute path of the running program's file, what the system says started it. So a program finds the files beside itself with `filepath.Dir`. The system is asked once, and the string is lent, as `Getenv`'s are.

`os.UserHomeDir()` is the home, `HOME` or `USERPROFILE`. `os.UserConfigDir()` and `os.UserCacheDir()` are where a program keeps its configuration and its cache, under a directory named for it:

| System | Configuration | Cache |
|---|---|---|
| Linux | `XDG_CONFIG_HOME`, or `.config` under the home | `XDG_CACHE_HOME`, or `.cache` under the home |
| macOS | `Library/Application Support` | `Library/Caches` |
| Windows | `AppData` | `LocalAppData` |

A home not defined is an error, and so is a relative `$XDG_CONFIG_HOME`. Nothing is made or checked to exist.

`os.Getppid()` is the parent's process id. `os.Getuid()` and `os.Getgid()` are the user's and the group's, an `int?` that is `None` on Windows, which has no such ids.
