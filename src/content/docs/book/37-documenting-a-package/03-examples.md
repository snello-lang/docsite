---
title: "37.3. Examples"
description: "An example is a function of a test file that shows a name in use and says what it prints, which snello test checks (chapter 16), so an example on a page…"
---
An example is a function of a test file that shows a name in use and says what it prints, which `snello test` checks (chapter 16), so an example on a page always runs:

```snello ignore
func ExampleArea() {
	fmt.Println(Area(3))
	// Output: 9
}
```

`snello doc` shows it on the page of the name it documents, its code as written and what it prints; a package's own examples, named `Example`, show with `-all`:

```
$ snello doc geo.Area

func Area(s int) int
    Area returns the area of a square of side s.

Example:
    fmt.Println(Area(3))

    Output:
    9
```
