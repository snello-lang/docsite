---
title: "29.4. What this removes"
description: "The five channel bugs a Go program can write and a Snello program cannot, what remains of deadlock, and how the report names it."
---
Each of these is a bug a Go program can write and a Snello program cannot:

- **A send on a closed channel.** There is no close. A send needs a sending handle, and while one exists the channel has not ended.
- **A close of a closed channel.** There is nothing to call twice. The end is a drop, and a handle is dropped once.
- **A close by a receiver, or by one of several senders behind the others' backs.** A receiving handle has no sending end to give up, and the channel ends only when every sending handle is gone.
- **A goroutine blocked forever on a receive no one will send to.** Once the senders are gone, the receive yields `None`. A receive that waits is waiting on a sender that exists.
- **A goroutine blocked forever on a send no one will receive.** Once the receivers are gone, the send drops its value and returns.

What remains of deadlock is:

- a genuine cycle, tasks each waiting for another;
- a task holding a sending handle it never uses while another waits to receive;
- a task holding a receiving handle it never uses while another waits to send, `ch := make(chan int); ch <- 1`.

The report names it. `fatal error: all tasks are asleep - deadlock!` is followed by what the main task waits for. For `ch := make(chan int); ch <- 1`, the channel made on line 4 of `main.snello`, it is `the main task waits to send on the channel made at main.snello:4, which 1 sending and 1 receiving handles remain on, with 1 tasks waiting to send and 0 to receive`. The handles that remain are the ones to look for.
