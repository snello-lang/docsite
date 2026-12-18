---
title: "22.7. Memory safe, no collector"
description: "...T moves each argument into a slice the function owns and drops, as passing a slice literal by value would."
---
`...T` moves each argument into a slice the function owns and drops, as passing a slice literal by value would. `...ref T` lends each argument as a `ref` parameter does, its owner frozen for the call, and nothing of it outlives the call, since no borrow of it is returned and none can be stored. Nothing is collected.
