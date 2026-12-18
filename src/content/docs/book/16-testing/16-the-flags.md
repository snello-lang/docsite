---
title: "16.16. The flags"
description: "The flags of snello test: which tests and benchmarks run, how often and in what order, and what the run prints."
---
These flags change what `snello test` runs and prints:

| Flag | What it does |
|---|---|
| `-v` | print every test as it starts and ends, with its logged lines, and `PASS` at the end |
| `-run NAME` | run the tests whose name holds NAME, or every test for `.`; `^NAME$` runs the one test named NAME, and `^(A|B)$` the tests named A and B; a subtest is not matched on its own, its test is |
| `-bench NAME` | run the benchmarks whose name holds NAME, after the tests, picked the same way; `.` for all |
| `-count N` | run the tests N times; a value that is not a number ends the run with exit code 2 before any test |
| `-failfast` | stop at the first failing test |
| `-timeout DURATION` | end the run with `panic: tests timed out` on the standard error and exit code 2 when it outlives the limit, `30s` or `2m`, handed to the program in whole seconds |
| `-shuffle` | run the tests in a random order, printing the seed so the order can be repeated |
| `-short` | what `testing.Short()` reports, for tests to skip their long part |
| `-update` | make every `expect.Golden` write its file |
| `-json` | print the run as events, one JSON object a line, for an editor or a tool, as [The run as events](/book/16-testing/17-the-run-as-events/) shows |
| `-c` | build the tests into a program and do not run it; `-o FILE` names it, `-debug` builds it for a debugger, as [A test under the debugger](/book/30-debugging-and-profiling/04-a-test-under-the-debugger/) shows, and the program takes the flags above when it runs |

## Choosing tests by name

NAME is held as a substring, since the standard library has no regular expressions yet, unless it is anchored. Between `^` and `$`, it is a whole name, or a group of whole names, `^(TestA|TestB)$`. That is what those patterns will mean once regular expressions come, so a pattern written now keeps its meaning.

`-run ^$` runs no test, which is how a benchmark is run alone:

```sh
snello test -run ^$ -bench ^BenchmarkSum$ .
```

An editor runs one test, or a file's tests, by these patterns.

`testing.Main` reads the flags from the program's arguments, and `snello test` passes them through unchanged.
