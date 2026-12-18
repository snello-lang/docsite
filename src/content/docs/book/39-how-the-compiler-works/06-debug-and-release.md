---
title: "39.6. Debug and release"
description: "snello build -debug builds the same program for a debugger and for checking:"
---
`snello build -debug` builds the same program for a debugger and for checking:

| | Release | Debug |
|---|---|---|
| The program's functions | optimized, inlined into one another and the runtime | left as written, `optnone`, one frame per function |
| The runtime | optimized with the program, LTO | compiled with its checks, `SN_DEBUG`: the allocator poisons and counts every block, a small stack is checked against its bound as its task ends, a wake that reaches an ended task stops the program |
| At the end | nothing | the blocks still held are reported, chapter 10 |
| Debugging information | none in the binary: the line tables are read for the trace table and left out | full, with the types; `dsymutil` on macOS, visualizers on Windows |
| A panic's trace | the frames the optimizer kept | every frame as written, since the passes that merge or split code are off |

Chapter 32 lists the variables that change where a build reads from.
