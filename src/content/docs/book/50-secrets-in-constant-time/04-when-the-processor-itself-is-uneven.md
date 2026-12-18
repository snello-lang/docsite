---
title: "50.4. When the processor itself is uneven"
description: "Some arm64 processors, Apple's among them, may run even an addition faster for some values unless they are asked not to."
---
Some arm64 processors, Apple's among them, may run even an addition faster for some values unless they are asked not to. `WithDataIndependentTiming` asks, for as long as a function runs, and returns what the function returned:

```snello ignore
signature := subtle.WithDataIndependentTiming(func() []byte {
	return sign(ref key, ref message)
})
```

Nothing else in the package asks by itself, `EqualBytes` included, since asking costs about 50 nanoseconds, more than most of its operations: where it matters, put it around the whole piece of work. The setting is the task's: it stays with the task if it waits and goes on elsewhere, the tasks it spawns meanwhile have it too, and no other task does. Where the processor has no such setting or the system keeps it to itself, as on x86-64 and on Windows, the function just runs.
