---
title: "32.5. Formatting"
description: "snello fmt lays out Snello files in the language's one form, and its -l and -d flags list and show what would change."
---
`snello fmt FILE|DIR ...` lays out each `.snello` file named, or every one in a directory and those below it, in the language's one form, and writes it back in place. The form is:

- tabs for indentation;
- one statement a line;
- operators spaced by their precedence;
- the fields of a struct, and the comments at the ends of lines, in columns;
- the imports in one block, grouped as standard, the program's own, and required.

A statement you break over several lines, such as a struct's literal, a chain of methods or a long condition, stays broken where you broke it. One you write on one line stays on it: there is no line width.

The formatter changes spaces, line breaks and the order of the imports, and nothing else. It has no options, so a formatted file is the same whoever formatted it.

In a directory holding a `main.snello` that is not formatted:

```text
$ snello fmt -l .
main.snello
$ snello fmt -d main.snello
--- main.snello
+++ main.snello (formatted)
@@ -1,5 +1,5 @@
 package main
 
 func main() {
-  print(1+2)
+	print(1 + 2)
 }
$ snello fmt .
```

- `-l` lists the files whose layout differs, and changes none.
- `-d` prints what would change as a unified diff, and changes none.
- Given both, it does both.
- With either, it exits with 1 when a file would change, so a script or a pipeline can stop on it.

`snello fmt DIR/...` formats every package below `DIR`, `DIR` itself included. At a module's root, this formats the whole module:

```sh
snello fmt ./...
```

It leaves out what `snello test ./...` leaves out: files and directories whose names start with `.` or `_`, `testdata`, and the root of another module, with everything below them. `snello fmt DIR` leaves out only the files and directories whose names start with `.`. Both format the files of every platform, `_windows.snello` on a Mac among them.

A file that does not parse is reported with its errors and left as it is. So is a file the formatter would turn into another program. Before it writes, the formatter parses what it printed and compares the two trees, and every comment with the tokens before it. It refuses the file over any difference.
