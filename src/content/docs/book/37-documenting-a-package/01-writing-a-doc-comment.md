---
title: "37.1. Writing a doc comment"
description: "Where a doc comment goes, what it begins with, how a group of constants shares one, and how its text makes paragraphs, headings, lists, code and links."
---
A doc comment is the comment immediately above a declaration, with no blank line between. It goes:

- above `package`, for the package;
- above a function, a method, a type, a trait, a constant or a variable;
- above a trait's method;
- above a field of a struct;
- above a variant of an enum.

A field, a variant, a constant or a variable may instead carry a comment at the end of its line. A comment anywhere else, inside a body or after a blank line, is not documentation.

```snello ignore
// Package geo measures shapes.
package geo

// A Point is a place on the plane.
struct Point {
	// X is the column, counted from the left.
	X int
	Y int // the row, counted from the top
}

// Area returns the area of a square of side s.
func Area(s int) int { return s * s }
```

A comment begins with the name it documents. It says what the thing is or does, in full sentences: `// Area returns ...`, `// A Point is ...`. A package has one comment, above `package` in one of its files.

Constants and variables written on consecutive lines are one group:

- The comment above the first is the group's.
- Each keeps its own comment at the end of its line.
- The page prints the group together.

```snello
# package main
#
// The units of length, in millimetres.
const Millimetre = 1   // the unit
const Metre = 1000     // a thousand units
#
# func main() {}
```

The text of a comment is plain, and reads as written in the source:

- **A paragraph** is lines of text; a blank comment line, `//` alone, ends it.
- **A heading** is a line `# Heading` alone, with a blank line before and after.
- **A list** is lines indented past the text that begin with `-`, `*`, `+` or a number and `.` or `)`; an indented line without a marker continues the item above.
- **Code** is any other indented lines, shown as written.
- **A link** is a name in brackets: `[Point]`, `[Point.X]` for a member, `[io.Reader]` for a name of an imported package, `[unicode/utf8.RuneLen]` by a full path, `[strings]` for a package, `[Option]` for a predeclared name. A web address, `https://...`, is a link too.

```snello
# package main
#
# import "io"
#
// Read fills buf, as an [io.Reader] does, and returns how many bytes it
// wrote. Use it in a loop:
//
//	for {
//	    n := r.Read(mut buf)?
//	    if n == 0 { break }
//	}
//
// It fails when:
//   - the connection is closed;
//   - the deadline passes.
# func Read(buf mut []byte) Result<int, io.Error> {
# 	return Ok(0)
# }
#
# func main() {}
```

A link that names nothing is warned of, with the file, line and column of its comment. The page prints it as written, in its brackets. So a link left behind by a rename is found the first time the page is read.

Brackets around anything else, `[0, n)` or `v.[f]`, are text.
