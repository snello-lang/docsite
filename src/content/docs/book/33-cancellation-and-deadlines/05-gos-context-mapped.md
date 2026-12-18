---
title: "33.5. Go's context, mapped"
description: "Each use of Go's context.Context and what takes its place in Snello, and what a port gains and loses."
---
Each use of Go's `context` has its place in Snello:

| In Go | In Snello |
|---|---|
| `ctx context.Context` as the first parameter | nothing: the task carries it |
| `context.WithTimeout(ctx, d)`, `defer cancel()` | `task.Within(d, func() T { ... })` |
| `context.WithDeadline(ctx, t)` | `task.Within(t.Sub(time.Now()), ...)` |
| `context.WithCancel(ctx)` and `cancel()` | a `task.Group` and `g.Cancel()` |
| `errgroup.WithContext` | a `task.Group`: the first panic cancels the others |
| `select { case v := <-ch: ...; case <-ctx.Done(): ... }` | `<-ch`, which gives `None` once cancelled |
| `ctx.Err()`, `context.Canceled`, `context.DeadlineExceeded` | `task.Cancelled()`, `io.Cancelled`, `io.TimedOut` |
| `DialContext`, `QueryContext`, `CommandContext` | `Dial`, and every call as it is |
| `context.AfterFunc(ctx, func() { conn.Close() })` | nothing: the `Read` wakes |
| `ctx.Value(key)` | a parameter |
| `context.WithoutCancel(ctx)` | a task started outside the scope, given the work on a channel |

A port loses the one thing the token does well: a signature that says a function can be cancelled. In Snello the rule says it instead: every call that waits can be.

The port gains what the token loses silently: the helper that was never handed the context, and sleeps its full second under a 200 ms deadline.
