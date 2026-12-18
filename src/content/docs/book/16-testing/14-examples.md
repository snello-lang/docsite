---
title: "16.14. Examples"
description: "An Example function in a test file shows a name in use; snello test runs it and compares what it prints with its Output: comment."
---
An example is a function of a test file named `Example` and the name it shows. It takes nothing and returns nothing, and its last comment says what it prints:

```snello ignore
func ExampleRepeat() {
	fmt.Println(Repeat("ab", 3) ?? "")
	// Output: ababab
}
```

## Running an example

`snello test` runs examples after the tests. It captures what an example writes to the standard output and compares that with the lines after `Output:`, each side trimmed of space at its ends. An example whose lines may come in any order says `Unordered output:` instead.

An example that prints something else fails, with both shown:

```text
--- FAIL: ExampleRepeat (0.00s)
got:
abab
want:
ababab
```

- An example that panics fails as a test does.
- An example with no output comment is compiled and not run.
- `-run`, `-count` and `-failfast` apply to examples as to tests, and `-v` reports each one.

## Naming an example

An example's name says what it documents:

| Name | Documents |
|---|---|
| `Example` | the package |
| `ExampleRepeat` | the name `Repeat` |
| `ExampleBuilder_WriteString` | the method `WriteString` of `Builder` |

Any of them may end in an underscore and a suffix in lower case, `ExampleRepeat_empty`, for a second example of the same name.

An example whose name names nothing the package declares is refused before anything runs: `ExampleRepeatt names nothing in package strings`. So an example is never silently left unshown. `snello doc` shows each example on the page of the name it documents, as [Examples](/book/37-documenting-a-package/03-examples/) in the chapter on documenting a package shows.

## Tasks in an example

An example's output is captured only while the example runs. An example that spawns a task waits for it before returning, by a channel or a task group's `Wait`. What a task prints after the example returns is not the example's, and goes to the run's own output instead.
