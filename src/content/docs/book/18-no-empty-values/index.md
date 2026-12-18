---
title: "18. No empty values"
description: "Why no Snello value is ever null or empty, which types have a zero value, what the compiler refuses, what to write instead, and replace."
---
No value in Snello is ever null or empty. A type has a zero value only when its zero is a real value of it. The checker refuses every way of making the zero of a type that has none. The builtin `replace` moves a value out of a place and leaves another in it. And the standard library panics on no mistake a caller can make.

This chapter explains why, lists which types have a zero value, and shows which declarations the compiler refuses and what to write instead. It ends with how the rule stays memory safe without a garbage collector.
