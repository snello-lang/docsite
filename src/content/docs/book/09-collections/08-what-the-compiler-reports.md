---
title: "9.8. What the compiler reports"
description: "The messages the compiler and a running program print for misused indexes, comparisons and slices of arrays, and what each means."
---
The compiler prints these messages for collections, and a running program the one marked "at run time":

| Message | Meaning |
|---|---|
| `cannot index a value of type int` | Only slices, arrays, maps and strings index |
| `index must be an integer, not string` | A slice index is an integer of any integer type |
| `values of type []int cannot be compared with ==` | Compare elements, or use `Contains`; the same for maps |
| `index out of range [5] with length 3` | At run time: the program stops instead of reading past the end |
| `cannot slice an array that no variable holds` | A call's result or a literal ends with the statement; hold the array in a variable first |
| `index 70 out of bounds for [65]byte` | A constant bound of a slice of an array is past its length |
