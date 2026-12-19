---
title: "54. Watching a directory: os.Watch"
description: "os.Watch reports the names made, changed, removed and renamed in a directory, as events on a channel."
---
A build tool rebuilds when a source file changes, a server reloads its configuration when it is written, and a test runner runs again when a test is saved. Each of them watches a directory: the system tells the program what happened in it, and the program does not list the directory again and again to find out.

This chapter shows how to watch a directory, what a watch reports and what it may miss, and what each system does.

The reasoning behind watching a directory is in the `os` section of the design note [The standard library](https://github.com/snello-lang/snello/blob/main/_docs/design/05-standard-library.md#os).
