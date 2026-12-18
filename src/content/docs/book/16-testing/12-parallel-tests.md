---
title: "16.12. Parallel tests"
description: "A test that calls testing.Parallel() first runs beside the other parallel tests, after the sequential ones, its output held until it ends."
---
A test that calls `testing.Parallel()` as its first line runs beside the other parallel tests of the package, after every sequential test has ended. The call waits until the sequential tests are done, and the runner goes on to the next test meanwhile.

Each parallel test runs in a task of its own. Its `=== RUN` line is printed when it starts, as every test's is. Its logs and its result are held until it ends and then printed together, so the output of two parallel tests never interleaves.

## When the call changes nothing

`Parallel` returns `true`. It changes nothing and returns `false` when it is:

- a second call in one test;
- a call in a subtest of a test already parallel;
- a call on a task the test spawned;
- a call in a test that set a variable or changed directory, as [The environment and the working directory](/book/16-testing/10-the-environment-and-the-working-directory/) explains.

## In a subtest

A subtest runs on its parent's state. So `Parallel` in a subtest of a sequential test makes the whole test parallel from that point: the test waits there until the sequential tests are done, and its later lines are held.

## Failures

The place of an assertion, the file, line and text the failure message prints, belongs to the running task. Two parallel tests failing at once each report their own.
