---
title: "16.5. The failure message"
description: "What a failed assertion prints: the expression, got and want, where they differ, a condition's parts and a table row's name, and two limits."
---
A failure message is built to be read once, and you write no message by hand. Before every call of an `expect` function, the compiler hands the runtime the file and line, the call's text as the test wrote it, and the parts of the call. That makes the first three of these five rules possible.

## The five rules

1. **The expression as the test wrote it, then got, then want**, in that order and with those two words.
2. **Where they differ, in words**, before any dump: the element or the line that differs, and by how much the lengths differ.
3. **The parts of a condition.** For `expect.True(n > limit)`, the message is `expect.True(n > limit) is false`, and under it `n is 2, limit is 3`. The parts are shown when the condition is a comparison whose operands are names, fields, elements, literals, or `len` of those. These can be read twice without anyone noticing. A call in a condition is evaluated once, so its result is not shown.
4. **The row of a table-driven test** is the subtest's name, `TestDescribe/square`. That is why a table's rows are run through `testing.Run` with the row's name.
5. **One failure, whole.** The first failed assertion ends the test, so a report is one message and not a list. A panic the test did not intend is reported at the test's name with the runtime's message, `index out of range [5] with length 3`, and under it the trace of the functions it was in, as [What a panic prints](/book/17-errors/06-what-a-panic-prints/) shows.

## Three failures

A slice that differs in one element:

```text
--- FAIL: TestDouble/wrong (0.00s)
    shapes_test.snello:19: expect.EqualSlice(ref Double(ref c.in), ref c.want)
        got:  [2]   ([]int, 1 element)
        want: [3]   (1 element)
        element 0: got 2 where 3 was wanted
```

A result that is `Err` where `Ok` was wanted:

```text
--- FAIL: TestOk (0.00s)
    more_test.snello:12: expect.IsOk(Parse("x")): is Err, Ok was wanted
        error: parse x: not a number
```

A text that differs in one line:

```text
--- FAIL: TestTextDiff (0.00s)
    more_test.snello:30: expect.EqualText(ref Report(), "line one\nline 2\nline three\n")
        line 2: got "line two" where "line 2" was wanted
```

## Two limits

Both limits follow from how the place of a call is handed over.

- **An assertion inside another assertion's arguments,** `expect.Equal(ref expect.IsOk(r), ref 1)`, reports the outer call's place. The inner call's place is written over the outer's before the outer reads it. Write one assertion per line; the assertions that return a value exist for that.
- **An `expect` function is called, never taken as a value**, and so are `testing.Log`, `Logf` and `Skip`. `f := expect.True` is refused, `expect.True as a value: it is called, so that a failure names its line`, since a call through a value has no place to hand over.
