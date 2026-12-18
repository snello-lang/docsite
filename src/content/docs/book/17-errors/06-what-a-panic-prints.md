---
title: "17.6. What a panic prints"
description: "A panic prints its message and the stack of the task it happened on, one line per function; how a debug and a release build differ."
---
A panic is a bug, as [Option, Result, ? and ??](/book/08-option-result/) says, and a bug wants finding. A program has no `panic` to call, since a failure it means is an `Err` or a `None`. A panic is what the runtime reports when the program did what it could not: an index past the end, or an `Expect` on a `None`.

## The trace

A panic prints its message and, under it, the stack of the task it happened on. There is one line per function, the innermost first, each the function as the program names it and the file and line it was at. Here the index check in `At` fails on the third call of `render`:

```snello ignore
struct Grid { cells []int }

func (g ref Grid) At(i int) int { return g.cells[i] }

func render(g ref Grid, i int) int { return g.At(i) * 2 }

func main() {
	g := Grid{cells: []int{1, 2, 3}}
	fmt.Println(render(ref g, 5))
}
```

```text
panic: index out of range [5] with length 3
	Grid.At at grid.snello:3
	render at grid.snello:5
	main at grid.snello:9
```

- A function of a package is named with its package: `json.Parse`.
- A method is named with its type: `Grid.At`.
- A generic instance is named with its arguments: `Map[int, string].Get`.
- The runtime's own functions are not shown, since the program wrote none of them.

The trace is read before the drops and the deferred calls run, so the frames are those of the panic. Then the unwinding runs, as [Dropping](/book/05-ownership/07-dropping/) explains.

- A panic that a task's handle contains prints its trace with its message, as [What a failed task leaves](/book/28-tasks-that-fail/02-what-a-failed-task-leaves/) shows.
- A panic in a test is shown by the runner under the test's failure line, the runner's own frames among them, as [The failure message](/book/16-testing/05-the-failure-message/) shows.
- A `Drop` or a deferred call that panics while a panic unwinds prints its own trace, its frames under those the first panic was unwinding.

## Debug and release builds

A debug build, `snello build -debug`, prints every frame at its exact line.

A release build prints every function's own frame, but its optimizer may merge the ends of two paths of a function, two panics first of all. A frame at merged code is printed with its file alone, `main at grid.snello`: the function is right, and the line is unknown.

- A function the optimizer wrote into its caller may be missing from such merged code.
- A function whose last act is a call may be missing above it, since the optimizer makes that call a jump.

When a trace is what you are reading, build with `-debug`.

A function the optimizer inlined into its caller is otherwise still a frame of its own: `At` above is inlined into `render` in a release build, and is shown at its own line.

A stripped binary prints the same trace. The trace needs no debugging information beside the program.
