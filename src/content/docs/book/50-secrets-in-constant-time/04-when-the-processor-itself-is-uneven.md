---
title: "50.4. When the processor itself is uneven"
description: "subtle.WithDataIndependentTiming asks the processor to take the same time for every value while a function runs."
---
Some arm64 processors, Apple's among them, may run even an addition faster for some values unless they are asked not to. `WithDataIndependentTiming` asks, for as long as a function runs, and returns what the function returned:

```snello
# package main
#
# import "crypto/subtle"
#
# func sign(key ref []byte, message ref []byte) []byte {
# 	out := make([]byte, 0, len(message))
# 	for i := 0; i < len(message); i++ {
# 		out.Push(message[i] ^ key[i%len(key)])
# 	}
# 	return out
# }
#
# func main() {
# 	key := []byte("key")
# 	message := []byte("message")
signature := subtle.WithDataIndependentTiming(func() []byte {
	return sign(ref key, ref message)
})
# 	_ = signature
# }
```

- **Nothing else in the package asks by itself,** `EqualBytes` included. Asking costs more than most of the package's operations: a call around an empty function takes about 55 nanoseconds on an Apple M1. Where it matters, put it around the whole piece of work.
- **The setting is the task's.** It stays with the task if the task waits and goes on elsewhere. The tasks it spawns meanwhile have it too, and no other task does.
- **Where the processor has no such setting,** or the system keeps it to itself, as on x86-64 and on Windows, the function just runs.
