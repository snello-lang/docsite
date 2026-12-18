---
title: "36.4. Catching a signal"
description: "How signal.Notify delivers Interrupt and Terminate on a channel, and how Ignore, Reset and Stop change what a signal does."
---
`os/signal` delivers the signals that ask a program to stop as values on a channel:

- `Interrupt`, the terminal's Ctrl-C;
- `Terminate`, what `kill`, a service manager and a container's stop send.

```snello no_run
# package main
#
# import (
# 	"fmt"
# 	"os/signal"
# )
#
# func serve(r string?) {
# 	fmt.Println(r)
# }
#
# func main() {
# 	requests := make(chan string)
stop := signal.Notify(signal.Interrupt, signal.Terminate)
for {
	select {
	case s := <-stop:
		fmt.Println("stopping:", s)          // stopping: Some("interrupt")
		return
	case r := <-requests:
		serve(r)
	}
}
# }
```

Three more functions change what a signal does:

- **`signal.Ignore(signal.Interrupt)`** has the program drop the interrupt from then on. It cancels nothing and reaches no channel, including those `Notify` gave it before. Use it for the time a program must not be interrupted.
- **`signal.Reset`** gives a signal back its first meaning, neither ignored nor any channel's. One that arrives then stops the program as before `Notify`.
- **`signal.Stop(ref stop)`** ends the delivery to one channel, which the program keeps. The runtime lets the channel's sending end go. A receive then gives the one signal the channel may still hold, and `None` after, as from any channel whose senders are gone.

Dropping the channel ends the delivery too. The next of those signals is then one the program did not ask for, and does what [An interrupt is a cancel](/book/36-running-programs-and-signals/05-an-interrupt-is-a-cancel/) says.

The channel holds one signal. One that arrives while the last is still unread is dropped. So a program slow to read sees that a signal came, not how many.

A program that asked for a signal is not cancelled by it: the signal is its to answer.
