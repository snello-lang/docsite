---
title: "26.3. When to use which"
description: "A struct literal stays the way to make a value from its fields; a function of the type is for a value made with work: checked input, a parse, a default…"
---
| Write | When | Example |
|---|---|---|
| a method, `func (p ref Point) Dist(q ref Point) f64` | it works on a value that exists | `p.Dist(q)` |
| a function of the type, `func Point.Of(...) Point` | it makes a value of the type, or belongs to the type and needs no value of it; or a trait requires it | `Point.Of(1, 2)`, `Duration.Parse("5s")` |
| a package function, `func Join(parts ref []string) string` | it belongs to no one type | `strings.Join(parts)` |

A struct literal stays the way to make a value from its fields; a function of the type is for a value made with work: checked input, a parse, a default worked out, a value from another package whose fields it keeps to itself, as `json.Error.At(0, "bad date")` makes an error whose fields `encoding/json` does not export.
