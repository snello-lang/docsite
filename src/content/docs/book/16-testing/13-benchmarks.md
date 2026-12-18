---
title: "16.13. Benchmarks"
description: "A benchmark is a function named Benchmark that loops over testing.Loop(); snello test -bench runs it and prints the time per operation."
---
A benchmark is a function named `Benchmark` and a capital letter, looping over `testing.Loop()`:

```snello ignore
func BenchmarkRepeat() {
	testing.ReportAllocs()
	for testing.Loop() {
		_ = Repeat("ab", 16)
	}
}
```

Benchmarks run under `-bench NAME`, after the tests, for every benchmark whose name holds NAME. `-bench .` runs them all, and `-run Nothing -bench .` runs the benchmarks alone.

The runner raises the iteration count until one run of the loop takes a second. It then prints the count and the time per operation:

```text
BenchmarkRepeat             3214567          341 ns/op       32 B/op        1 allocs/op
```

The time per operation has decimals when it is under a hundred nanoseconds.

- `testing.ReportAllocs()` adds bytes and allocations per operation, counted by the runtime's allocator for the loop alone.
- `testing.ResetTimer()` restarts the clock and the counts after a setup the loop should not measure.

A benchmark that fails an expectation is reported as a test is, `--- FAIL: BenchmarkRepeat` with the message under it, and the run ends with `FAIL`.
