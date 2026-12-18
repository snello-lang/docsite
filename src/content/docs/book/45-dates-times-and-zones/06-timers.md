---
title: "45.6. Timers"
description: "Sleep(d) pauses the task; After(d) and Tick(d) are channels a time arrives on; a Timer and a Ticker can be stopped and reset (chapter 10)."
---
`Sleep(d)` pauses the task; `After(d)` and `Tick(d)` are channels a time arrives on; a `Timer` and a `Ticker` can be stopped and reset (chapter 10). `AfterFunc` calls a function on a task of its own once the time has passed, and again after each `Reset`. The task owns a value you give it and lends it to the function, as `spawn` moves its arguments into a task:

```snello ignore
done := make(chan bool, 1)
reminder := time.AfterFunc(10 * time.Second, done.Clone(), func(send mut chan bool) { send <- true })
defer reminder.Stop()
```

Dropping the `Timer` stops it, as `Stop` does, so keep it for as long as the function is to run. Its channel `C` belongs to the task, and a receive from it would take a firing from the function: leave it alone.
