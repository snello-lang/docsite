---
title: "48.9. Memory safe, no collector"
description: "An array sized by a length parameter is an ordinary array: its indexes are checked, its slots dropped with it, and nothing of it exists at run time."
---
An array whose length is a parameter is an array:

- its length is known for each instance;
- every index into it is checked, by the compiler for a constant one and when the program runs for any other;
- its slots are dropped with it.

An array of borrows sized by a length parameter is checked as any array of borrows is. Nothing about the length exists when the program runs beyond the number itself, compiled into the code.
