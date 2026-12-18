---
title: "10.5. How it runs"
description: "How tasks run on one worker thread per core: starting and switching, long computations and system calls, channels, deadlocks and task stacks."
---
A task is not a thread. The runtime keeps one worker thread per core and runs the tasks on them.

## Starting and switching

- `spawn` gives the task a small stack of its own and puts it on a worker's queue.
- A task runs until it waits: on a channel, a lock, a timer or a socket. Then the worker switches to the next task, and whoever the first was waiting for puts it back.
- Starting a task costs about a third of a microsecond, and switching between two about a tenth. So a program may have a hundred thousand of them waiting at once.

## A task that does not wait

A task that computes without waiting while others are queued is taken off its worker after ten milliseconds, and put back in the queue behind them. Go's runtime has done the same since Go 1.14. So no task keeps a core from the rest.

It is taken off only in the program's own code. A task in a call that waits on the system holds its thread until the call returns: a read of a file, a write of its output, or a C function its package binds. Every such call tells the scheduler before it is made. Once it has lasted fifty microseconds, the tasks queued behind it go to another worker, and other threads run them meanwhile. The program writes nothing for it.

A read of a pipe, of a terminal or of standard input with nothing to read holds no thread at all. The task waits as a socket's reader does, and its worker runs the others.

## Values on a channel

A value sent on a channel is copied into the channel, and the sender's variable is empty from then on. A value received is copied out into memory the receiving task owns. So each value is owned by exactly one task at any moment, which is what the rules above promise.

An unbuffered channel hands a value over directly: the sender continues only once a receiver has taken it. A buffered one holds up to its capacity.

## Four things to know

- **The program ends when `main` returns**, whatever the other tasks are doing. A program that needs its tasks to finish waits for them, on a channel for instance.
- **A channel is freed by its last handle.**
  - A handle is an owned value: assigning it, passing it or capturing it in a `spawn` moves it.
  - `ch.Clone()` makes another handle on the same channel, so each task that sends or receives gets its own: `spawn produce(jobs.Clone())`.
  - Sending, receiving, `len`, `for range` and `select` only borrow the handle. So a loop sends on one handle as often as it likes, and a function in the same task that only uses a channel takes it by `ref`.
  - A handle's type says which ends it holds. A `chan T` moved where a `<-chan T` or a `chan<- T` is wanted keeps that end and gives the other up: into a parameter, a field, a result, a send, or a variable declared with that type.
  - The channel ends when the last sending handle is gone. When the last handle of either kind is dropped, the channel is freed, with any values still in it.
  - Two handles are equal, `==`, when they are on one channel, as in Go, so a channel can be a map key.
- **A panic in a task started with a `spawn` statement ends the program.** It prints the message, drops that task's own values, and exits with status 2, as a panic in `main` does. A task started with `spawn` as an expression, `h := spawn work(job)`, keeps its panic to itself: `h.Join()` returns it, and the program goes on. [Tasks that fail](/book/28-tasks-that-fail/) is about those tasks.
- **A program that can never go on stops.** When every task waits, the main task among them, and nothing is left that could wake one, no timer and no socket, the program ends with `fatal error: all tasks are asleep - deadlock!` and status 2, as Go's does. Examples are a receive no task will ever send to, a `WaitGroup` that never reaches zero, and two tasks each waiting for the other. A task asleep in `time.Sleep`, waiting on a socket, or a pending `time.After` can still wake one, so such a program waits.

`snello build -debug` checks a concurrent program as it checks any other, and reports the memory still held at the end. When a task is still running at that point, the report is skipped, with a note, since what a running task owns is not a leak.

## A task's stack

The compiler proves how small a task's stack can be. Once the program is linked, it reads every function of the binary, and gives each spawn's task the stack its deepest path of calls can use: a few kilobytes for most, packed beside others. So a spawn makes no system call, and touches only the memory the task uses.

A task whose depth no reading of the code can bound keeps a large stack behind a guard page instead:

- one that recurses;
- one that calls a function value it was given, as `sync.Once.Do` calls the closure passed to it;
- one that calls into a C library other than the system's.

Nothing in what the program does changes, only what its spawns cost. A recursion too deep for the large stack still stops the program with the system's fault.

What builds a failure, the argument of an `Err` or of a `panic`, does not size the stack. It runs where the stack has the room it needs, and otherwise on a larger stack of the task's own. So a task that reads a connection and answers it costs its 2 KB, however many ways its read and its write can fail.

A debug build checks each small stack against its bound when the task ends, and stops the program if the task went deeper.

On Windows the compiler does not read the binary yet, so every task of a Windows program keeps the large stack ([What differs on Windows](/book/34-platforms/05-what-differs-on-windows/)).
