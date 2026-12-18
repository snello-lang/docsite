---
title: "29.3. A sender whose receiver is gone"
description: "A send with no receiving handle left drops its value and goes on, and Open tells a sender whether anyone still listens."
---
The rule has a mirror. A send on a channel whose last receiving handle is gone cannot ever be taken. So it drops its value and goes on, where a Go goroutine blocks forever.

A sender that wants to stop when no one listens asks `Open`, which says whether a receiving handle remains:

```snello
# package main
#
# import (
# 	"fmt"
# 	"time"
# )
#
func report(out chan<- int, sent chan<- bool) {
	n := 0
	for out.Open() {
		out <- n
		n += 1
		time.Sleep(time.Millisecond)
	}

	sent <- true
}
#
# func main() {

readings := make(chan int)
stopped := make(chan bool, 1)
spawn report(readings.Clone(), stopped.Clone())
first := <-readings
_ = readings // the last receiving end goes with it
# 	fmt.Println("first reading", first ?? -1, "and the reporter stopped:", (<-stopped).Expect("a report"))
# }
```

```text
first reading 0 and the reporter stopped: true
```

`main` takes one reading and lets its receiving handle go. The reporter's next send finds no receiver and drops the reading, and `Open` answers `false` on the next pass. The reporter ends, where in Go it would have been one more goroutine asleep forever.

`Open` is a question asked, never a stop forced: a sender that ignores it goes on sending into nothing, each value dropped as it is sent. `Open` on a `chan T` is always `true`, since that handle receives itself; it is a question for a `chan<- T`.
