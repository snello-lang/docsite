---
title: "5.4. Moves in branches and loops"
description: "How a move on one branch, or inside a loop, counts on the paths after it, and how assigning a moved variable gives it a value again."
---
A move on one path counts on every path after they join, and a move inside a loop happens on every iteration:

```snello ignore
s := "hello"
if len(s) > 3 {
	consume(s)
}
fmt.Println(s)                        // ERROR "s is used after it was moved"

for i := 0; i < 3; i += 1 {
	consume(s)                           // ERROR "s is gone after the first pass of the loop"
}
```

## Giving a moved variable a value again

Assigning to a moved variable gives it a value again, and it is usable from there on.

- **After paths join,** it is usable only if every path gave it one. `if c { s = "b" } else { s = "c" }` revives `s`. `if c { s = "b" }` alone does not, and neither does a `match` with an arm that assigns nothing.
- **Fields.** Giving back a field clears a move of that field, and giving back the whole clears every part.
- **Inside a loop body,** an assignment counts for the rest of that iteration only, since a loop with a condition may run its body no times. A `for` with no condition runs it, so what every `break` path gave back is usable after the loop.
- **At the end of a loop body,** the check is simpler: a value declared before the loop and moved at the end of the body is reported, even where the next iteration would give it back before using it.
- **Inside a closure,** an assignment gives nothing back to the function around it, since the closure may never run.

## A path that leaves the function

A move on a path that leaves the function does not count for the paths that stay. This is what makes `??` with a `return` work: the key moves into the error only when the else runs, and is still owned on the line after:

```snello
# package main
#
# enum ConfigError {
# 	Missing(key string)
# 	BadValue(key string, value string)
# }
#
# func atoi(s ref string) int? {
# 	n := 0
# 	for i := 0; i < len(s); i += 1 {
# 		c := s[i]
# 		if c < '0' || c > '9' { return None }
# 		n = n*10 + int(c - '0')
# 	}
# 	return Some(n)
# }
#
# func setting(kv ref map[string]string, key string) Result<int, ConfigError> {
text := kv.Get(ref key) ?? return Err(Missing(key))   // key moves only if the else runs
n := atoi(text) ?? return Err(BadValue(key, text.Clone()))
# 	return Ok(n)
# }
#
# func main() {
# 	kv := map[string]string{"port": "80"}
# 	setting(ref kv, "port")
# }
```
