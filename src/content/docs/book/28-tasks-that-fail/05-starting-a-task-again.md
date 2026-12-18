---
title: "28.5. Starting a task again"
description: "The library restarts nothing."
---
The library restarts nothing. A program that wants a task run again when it failed writes the loop, with its limit in plain sight:

```snello ignore
for attempt := 1; attempt <= 3; attempt++ {
	match (spawn flaky(attempt)).Join() {
		Ok(n) => {
			fmt.Println("succeeded on attempt", n)
			break
		}
		Err(p) => fmt.Println("retrying:", p.Message()),
	}
}
```

What is left out, and why: there is no supervisor, no restart strategy and no kind of child. Each of those is a policy, how many times, how long between, which failures count, and the policy belongs to the program that has the facts; a loop over `Join` states it in three lines that a reader sees, where a supervisor would hide it behind a type's defaults. A library that restarts tasks also needs a task to be startable again from a value, which a spawned call is not: the call's arguments moved into the task when it started, and a second start needs their clones, which only the program knows how to make.
