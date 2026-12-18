---
title: "23.6. Memory safe, no collector"
description: "Why default field values are memory safe without a collector: a default is a constant, and every field is set when the value is made."
---
A default is a constant. A string default is a literal that owns nothing, so a value that holds one drops it as it drops any string.

Every field is set when the value is made, so no field is ever read before it holds a value of its type. Nothing is collected.
