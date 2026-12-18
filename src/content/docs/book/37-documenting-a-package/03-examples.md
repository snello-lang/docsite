---
title: "37.3. Examples"
description: "An Example function in a test file shows a name in use and what it prints; snello test checks it, and snello doc shows it on the name's page."
---
An example is a function of a test file that shows a name in use and says what it prints. `snello test` checks what it prints, as [Examples](/book/16-testing/14-examples/) in the testing chapter shows, so an example on a page always runs:

```snello ignore
func ExampleArea() {
	fmt.Println(Area(3))
	// Output: 9
}
```

`snello doc` shows it on the page of the name it documents, with its code as written and what it prints. A package's own examples, named `Example`, show with `-all`:

```text
$ snello doc geo.Area

func Area(s int) int
    Area returns the area of a square of side s.

Example:
    fmt.Println(Area(3))

    Output:
    9
```
