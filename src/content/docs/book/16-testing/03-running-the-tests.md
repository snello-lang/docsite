---
title: "16.3. Running the tests"
description: "snello test builds and runs a package's tests, or every package below a directory, and prints ok or FAIL for each with an exit code to match."
---
`snello test DIR` builds the package in `DIR` with its test files and a generated `main`, and runs the result. When every test passes, it prints one line:

```text
ok  	shapes	0.001s
```

When a test fails, its name and message are printed as they happen, then `FAIL` and the package's line:

```text
--- FAIL: TestDescribe/square (0.00s)
    shapes_test.snello:14: expect.Equal(ref Describe(c.kind), ref c.want)
        got:  square
        want: squared   (string)
FAIL
FAIL	shapes	0.001s
```

The test build is a release build, made in a temporary directory, never beside the package.

## The exit code

| Exit code | When |
|---|---|
| 0 | every test passed |
| 1 | a test failed |
| 2 | the run outlived `-timeout` |

A CI step checks this code.

## Every test as it runs

`snello test -v DIR` prints every test as it starts and ends, `=== RUN   TestArea` and `--- PASS: TestArea (0.00s)`, with the lines the test logged. It prints `PASS` before the package's line.

## Several packages

`snello test DIR/...` tests every package below `DIR`, `DIR` itself included, one after another in the order of their paths. At a module's root, this tests the whole module:

```sh
snello test ./...
```

It leaves out what a build leaves out, as `go test ./...` does:

- a hidden directory;
- a directory whose name starts with `_`;
- `testdata`;
- everything below those;
- the root of another module, a directory with a `snello.mod` of its own.

A package with no test file is named with `[no test files]`:

```text
ok  	shapes	0.001s
?   	shapes/cli	[no test files]
```

Every package runs even after one fails. The exit code is the largest of the runs': 1 when any failed. A pattern that names no package fails.

`-c` builds one package's tests into a program, so it takes a directory and not a pattern.
