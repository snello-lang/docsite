---
title: "16.13. Benchmarks"
description: "A benchmark is a function named Benchmark that loops over testing.Loop(); snello test -bench runs it and prints the time per operation."
---
A benchmark is a function named `Benchmark` and a capital letter, looping over `testing.Loop()`. `snello test -run ^$ -bench .` runs the benchmarks alone, and prints the count of iterations and the time per operation:

```snello test title="text_test.snello" args="-run ^$ -bench ."
# package text
#
# import (
# 	"strings"
# 	"testing"
# )
#
# func Repeat(s ref string, n int) string? { return strings.Repeat(s, n) }
#
func BenchmarkRepeat() {
	testing.ReportAllocs()
	for testing.Loop() {
		_ = Repeat("ab", 16)
	}
}
```

```text
BenchmarkRepeat           240000000         5.64 ns/op       32 B/op        1 allocs/op
ok  	text	1.955s
```

Benchmarks run under `-bench NAME`, after the tests, for every benchmark whose name holds NAME. `-bench .` runs them all, and `-run ^$` runs no test, so the benchmarks run alone.

The runner raises the iteration count until one run of the loop takes a second. The count and the time per operation differ from machine to machine; the bytes and allocations per operation do not.

The time per operation has decimals when it is under a hundred nanoseconds.

- `testing.ReportAllocs()` adds bytes and allocations per operation, counted by the runtime's allocator for the loop alone.
- `testing.ResetTimer()` restarts the clock and the counts after a setup the loop should not measure.

A benchmark that fails an expectation is reported as a test is, `--- FAIL: BenchmarkRepeat` with the message under it, and the run ends with `FAIL`.
