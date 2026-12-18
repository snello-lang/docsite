---
title: "1.1. A taste"
description: "A short program with a struct, an enum and match, and the error the compiler gives when it uses a value after moving it."
---
Here is a short Snello program. It has one mistake, which the compiler finds.

- An enum holds one of several variants, each with its own data. `match` takes it apart, and must cover every variant.
- A struct holds fields. `Add` changes its canvas in place, which its `mut` receiver says.
- The loop takes the shapes by value, so they move out of the canvas. The canvas's name is still there.
- The last line reads the shapes after they moved, so the compiler refuses it, before anything runs. Its message is under the program.

```snello compile_fail
package main

import "fmt"

enum Shape {
	Circle(radius f64)
	Rect(w f64, h f64)
}

struct Canvas {
	name   string
	shapes []Shape
}

func (c mut Canvas) Add(s Shape) {
	c.shapes.Push(s)
}

func area(s Shape) f64 {
	return match s {
		Circle(radius) => 3.14 * radius * radius,
		Rect(w, h)     => w * h,
	}
}

func main() {
	canvas := Canvas{name: "sketch", shapes: []Shape{Circle(1.0)}}
	canvas.Add(Rect(2.0, 3.0))
	total := 0.0
	for _, s := range canvas.shapes {    // the loop takes the shapes: they move out of the canvas
		total += area(s)
	}

	fmt.Println(canvas.name, total)
	fmt.Println(len(canvas.shapes))      // COMPILE ERROR "canvas.shapes is used after it was moved"
}
```

```text
main.snello:35:18: canvas.shapes is used after it was moved into the loop

  30 | for _, s := range canvas.shapes {    // the loop takes the shapes: they move out of the canvas
     |                   ------------- moved here, since a []Shape is not copied
     ...
  35 | fmt.Println(len(canvas.shapes))      // COMPILE ERROR "canvas.shapes is used after it was moved"
     |                 ^^^^^^^^^^^^^ used here

  fix: borrow it
    30 | for _, s := range ref canvas.shapes {    // the loop takes the shapes: they move out of the canvas
       |                   ++++
```

Every error is told this way:

- what is wrong, in one sentence;
- the lines it is about, with each place marked;
- the lines corrected, which the compiler has checked before it shows them.

[Reading an error](/book/02-getting-started/04-reading-an-error/) shows how to read one.
