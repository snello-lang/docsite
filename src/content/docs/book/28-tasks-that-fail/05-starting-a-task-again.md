---
title: "28.5. Starting a task again"
description: "The library restarts nothing: a program that wants a failed task run again writes a loop over Join, with its limit in plain sight."
---
The library restarts nothing. A program that wants a task run again when it failed writes the loop, with its limit in plain sight:

```snello
# package main
#
# import "fmt"
#
# // flaky fails on its first two attempts, an Expect on a reading that is
# // missing, and returns on the third: a task a program may choose to
# // start again. Its messages are literals, since a panic abandons the
# // plain memory of its frame.
# func flaky(attempt int) int {
# 	var reading int? = None
# 	match attempt {
# 		1 => return reading.Expect("the first attempt found nothing"),
# 		2 => return reading.Expect("the second attempt found nothing"),
# 		_ => return attempt,
# 	}
# }
#
# func main() {
for attempt := 1; attempt <= 3; attempt++ {
	match (spawn flaky(attempt)).Join() {
		Ok(n) => {
			fmt.Println("succeeded on attempt", n)
			break
		}
		Err(p) => fmt.Println("retrying:", p.Message()),
	}
}
# }
```

```text
retrying: the first attempt found nothing
retrying: the second attempt found nothing
succeeded on attempt 3
panic: the first attempt found nothing
	flaky at main.snello
panic: the second attempt found nothing
	flaky at main.snello
```

The library leaves out a supervisor, a restart strategy and kinds of child, for two reasons:

- **Each of those is a policy:** how many times, how long between, which failures count. The policy belongs to the program that has the facts. A loop over `Join` states it in three lines that a reader sees, where a supervisor would hide it behind a type's defaults.
- **A library that restarts tasks needs a task to be startable again from a value,** which a spawned call is not. The call's arguments moved into the task when it started, and a second start needs their clones, which only the program knows how to make.
