---
title: "32.5. Formatting"
description: "snello fmt FILE|DIR ..."
---
`snello fmt FILE|DIR ...` lays each `.snello` file named, or every one in a directory and those below it, out in the language's one form, and writes it back in place: tabs for indentation, one statement a line, operators spaced by their precedence, the fields of a struct and the comments at the ends of lines in columns, the imports in one block grouped as standard, the program's own and required. A statement you break over several lines, a struct's literal, a chain of methods, a long condition, stays broken where you broke it, and one you write on one line stays on it: there is no line width. It changes spaces, line breaks and the order of the imports, and nothing else; it has no options, so a formatted file is the same whoever formatted it.

```
$ snello fmt .
$ snello fmt -l std
std/strings/strings.snello
$ snello fmt -d main.snello
--- main.snello
+++ main.snello (formatted)
@@ -1,5 +1,5 @@
 package main
 
 func main() {
-  println(1+2)
+	println(1 + 2)
 }
```

`-l` lists the files whose layout differs and changes none, and `-d` prints what would change as a unified diff and changes none, and given both does both; they exit with 1 when a file would change, so a script or a pipeline can stop on it. A file that does not parse is reported with its errors and left as it is, and so is one the formatter would turn into another program: it parses what it printed and compares the two trees, and every comment with the tokens before it, before it writes, and refuses the file over any difference. The design is [Formatting: snello fmt](https://github.com/snello-lang/snello/blob/main/_docs/design/19-formatting.md), with the form of each construct.
