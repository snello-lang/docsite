---
title: "B.8. Chapter 10: Concurrency"
description: "How Snello's spawn, channels, cancellation, signals and sync package compare with Go's goroutines, close, context and sync."
---
This page maps [Concurrency](/book/10-concurrency/) onto Go. These carry over unchanged:

- `make(chan T)`, buffered channels, `ch <- v` and `for range ch`;
- `select` and its cases;
- a task is a function started and forgotten.

What changes:

- **A channel is not copied freely.** A task that shares one gets its own handle: `go produce(jobs)` is `spawn produce(jobs.Clone())`. The last handle frees the channel, since there is no collector to find it.
- **There is no `close`.** A channel ends when its last sending handle is dropped, and a `chan T` handle counts as one. So a producer hands the receiving end away as a `<-chan T` and lets its sender go.
- **A send with no receiver left drops its value.** `ch.Open()` says whether one remains.
- **A receive gives an option.** `<-ch` is a `T?`, as the table shows.

## Tasks and channels

| In Go | In Snello |
|---|---|
| `go f(x)` | `spawn f(x)` |
| `done := make(chan struct{})`; `done <- struct{}{}` | `done := make(chan ())`; `done <- ()` |
| A panic in any goroutine ends the process, unless that goroutine `recover`s; `go` returns nothing | `spawn f(x)` as a statement ends the program on a panic, and there is no `recover`. `h := spawn f(x)` gives a `task.Handle<T>`, and `h.Join()` returns the result, or the panic that ended the task ([A handle on a task](/book/28-tasks-that-fail/01-a-handle-on-a-task/)) |
| `errgroup.WithContext`, from `golang.org/x/sync`: `g.Go(f)`, and `g.Wait()` returning the first error; the context is cancelled when one goroutine fails | `task.Group`: `g.Add(spawn f(x))`, and `g.Wait()` returning the first panic. The members are cancelled by `g.Cancel()` or by the first panic ([A group of tasks](/book/28-tasks-that-fail/04-a-group-of-tasks/) and [A group cancelled](/book/33-cancellation-and-deadlines/02-a-group-cancelled/)) |
| `for { select { case <-timer: break } }` loops forever: the `break` ends the `select` | The `break` ends the `for` |
| A goroutine may reach any value the spawning function can; sharing a map between two goroutines compiles and races | `spawn` moves what the task takes in. A second task cannot take the same value, and a borrow cannot cross at all |
| Sending copies the value; the sender keeps using it | Sending moves the value; the sender has given it up |
| `v, ok := <-ch` | `<-ch` is a `T?`: `None` once the channel has ended, its last sender gone, and is drained |
| `close(ch)`. A send on a closed channel and a second close panic at run time, and so does a send after a receiver closed the channel. A goroutine may block forever on a channel no one will send to or receive from | The end of a channel is the drop of its last sending handle. So a send after the end, a second end, and an end by a receiver cannot be written, and a send with no receiver left drops its value ([A stop that is a drop](/book/29-channels/02-a-stop-that-is-a-drop/)). A receive on a channel whose sending handles are kept and never used still waits, `ch := make(chan int); <-ch`, and so does a send on one whose receiving handle is kept and never used, `ch <- 1`. When every task waits, the program ends with `fatal error: all tasks are asleep - deadlock!` |
| Whether a value may safely cross goroutines is the programmer's problem; the race detector finds some cases at run time | `Send` is inferred from the type, and checked at compile time at every crossing |

## Cancellation, programs and signals

| In Go | In Snello |
|---|---|
| `ctx context.Context` as the first parameter of every function that may block; `context.WithTimeout` and `WithCancel`; a `select` with a `case <-ctx.Done()` beside every receive; `ctx.Err()` | Nothing is passed. `task.Within(d, func() T { ... })` gives the body's calls, and the tasks they start, a deadline. A `task.Group` is cancelled by `Cancel` or by a member's panic. Every call that waits then stops: a receive with `None`, a send dropping its value, `Sleep` returning, and `Read` and `Dial` failing with `io.Cancelled` or `io.TimedOut`. `task.Cancelled()` is `ctx.Err() != nil` ([Go's context, mapped](/book/33-cancellation-and-deadlines/05-gos-context-mapped/)) |
| `DialContext`, `QueryContext`, `CommandContext`: a second form of each call that blocks. `conn.Read` takes no context, and is reached only through the connection, by a deadline set on it or by closing it | `Dial`, `Read`, `Accept` and `Sleep` as they are: the cancel reaches every wait the runtime owns |
| `ctx.Value(key)` | A parameter |
| `exec.Command(name, args...)`; `cmd.Stdout = w` with a goroutine copying; `cmd.Run()` returning an `*ExitError` to type-assert for the code; `cmd.Args[0]` the program's own name | `exec.Command(name, args...)`, each stream `Inherit`, `Piped` or `Null`. `Run` gives a `Status`, whose `Code()` and `Signal()` are options. `Args` does not hold the name ([Running a program](/book/36-running-programs-and-signals/01-running-a-program/)) |
| `exec.CommandContext`, which kills the child when the context ends, with `Cancel` and `WaitDelay` to say how; a `Process` has no drop, and is left a zombie unless waited for | A `Child` owns the child. Dropping it before `Wait` kills and collects the child, and `Detach` lets it run on. `task.Within` around `Wait` ends the wait with the child still running, so the drop that follows kills it, as `CommandContext` does |
| `signal.Notify(c, os.Interrupt)` with a buffered channel the program sizes; `signal.Stop`, `Ignore` and `Reset`. A `SIGINT` with no `Notify` exits at once, with deferred functions unrun | `signal.Notify(signal.Interrupt, signal.Terminate)` returns a channel one slot deep. Dropping it, or `signal.Stop`, stops the delivery, and `signal.Ignore` and `signal.Reset` are there too. An interrupt no channel took cancels the program as a deadline does: every wait returns, `main`'s drops run, and the program then ends by the signal ([Catching a signal](/book/36-running-programs-and-signals/04-catching-a-signal/)) |

## Shared state

| In Go | In Snello |
|---|---|
| `sync.Mutex` beside the data; forgetting to lock compiles | `sync.Mutex<T>` owns the data. The only way to it is through the guard `Lock` hands out, `*g.Get() += 1`, and the lock is released when the guard goes out of scope. `sync.RwLock<T>` is the same, with `Read` and `Write` |
| `var mu sync.Mutex`, `var once sync.Once`: the zero value is ready | `sync.NewMutex(v)`, `sync.NewRwLock(v)`, `sync.NewOnce()`, `sync.NewWaitGroup()`. A lock owns a value and is made with it. It has no zero value: `var mu sync.Mutex<int>` is refused, `cannot declare mu without a value` |
| `var p *T`, `var ch chan T`, `var f func()`: `nil`. The pointer and the function panic when used, and the channel blocks forever | Refused: a pointer, a channel, a function and a type with `Drop` have no zero value. Use `*T?` for one that may be missing ([What the compiler refuses and what to write](/book/18-no-empty-values/03-what-the-compiler-refuses-and-what-to-write/)) |
| `make([]*T, n)`: `n` nil pointers | `make([]*T, 0, n)` and `Push` |
| `var wg sync.WaitGroup`, passed by pointer, `&wg` | `sync.WaitGroup` is an owned handle on a counter. It is cloned for each task, `w := wg.Clone()`, like a channel, and freed by the last handle |
| Go has no counted shared ownership; the GC shares everything | `rc.Rc` shares within one task, and is refused at a task boundary. `sync.Arc` shares across tasks |
| `sync/atomic`: `atomic.Int64`, `atomic.Value`, `atomic.Bool` | `sync.Counter` for an `int` added to as one step. `sync.Atomic<T>` for any `Send`, `Clone` and `Eq` value read and replaced as one step; `Atomic<bool>` for a flag |
| A package-level `var` any goroutine may write; `func init()` runs before `main` | A package variable is read by every task, and never assigned, lent as `mut` or moved out of. It changes through the `Counter`, `Atomic` or lock it holds. An initializer that is a call runs once, on first use, and a variable never used is never made. Nothing runs before `main`, so no package function may be named `init` ([Package variables](/book/10-concurrency/07-package-variables/)) |
| `os.Stdout`, `os.Stderr`, `os.Stdin` are variables | `os.Stdout()`, `os.Stderr()`, `os.Stdin()` are functions giving a handle on the descriptor, since a package variable is never lent `mut` |
