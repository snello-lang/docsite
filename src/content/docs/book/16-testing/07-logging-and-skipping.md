---
title: "16.7. Logging and skipping"
description: "testing.Log and Logf record lines a failure or -v shows, testing.Fail ends a test as failed, and testing.Skip and Short skip a test or its long part."
---
A test can record lines, fail by its own means, or skip itself.

## Logging

`testing.Log(line)` and `testing.Logf(format, args...)` record a line with the file and line it was logged from. The line is printed under the test's result when the test fails or when `-v` is given, and otherwise not at all.

## Failing

`testing.Fail(message)` ends the test as failed with the message, for a failure a test finds by its own means. It is reported with the place of the call, as a failed expectation is. Nothing after the call runs.

## Skipping

`testing.Skip(reason)` ends the test as skipped. With `-v`, it is reported as `--- SKIP: TestName` with the reason under it.

`testing.Short()` reports whether `-short` was given, so a test can skip its long part:

```snello test title="large_test.snello"
# package large
#
# import "testing"
#
func TestLarge() {
	if testing.Short() {
		testing.Skip("large input")
	}
	// ...
}
```
