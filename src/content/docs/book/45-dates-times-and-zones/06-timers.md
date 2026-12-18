---
title: "45.6. Timers"
description: "Sleep, After and Tick wait for a time; AfterFunc calls a function on a task of its own once the time has passed."
---
The package has these ways to wait for a time:

| Call | What it does |
|---|---|
| `Sleep(d)` | pauses the task |
| `After(d)`, `Tick(d)` | channels a time arrives on |
| a `Timer`, a `Ticker` | can be stopped and reset |
| `AfterFunc` | calls a function on a task of its own once the time has passed, and again after each `Reset` |

Timers run in the runtime's timing wheels, as [How tasks run](/book/10-concurrency/08-how-tasks-run/) describes.

The task `AfterFunc` starts owns a value you give it, and lends it to the function, as `spawn` moves its arguments into a task:

```snello title="reminder.snello"
# package main
#
# import "time"
#
# func main() {
done := make(chan bool, 1)
reminder := time.AfterFunc(10 * time.Second, done.Clone(), func(send mut chan bool) { send <- true })
defer reminder.Stop()
# }
```

Dropping the `Timer` stops it, as `Stop` does, so keep it for as long as the function is to run. Its channel `C` belongs to the task, and a receive from it would take a firing from the function: leave it alone.
