---
title: "48.9. Memory safe, no collector"
description: "An array whose length is a parameter is an array: its length is known for each instance, every index into it is checked, by the compiler for a constant one…"
---
An array whose length is a parameter is an array: its length is known for each instance, every index into it is checked, by the compiler for a constant one and when the program runs for any other, and its slots are dropped with it. An array of borrows sized by a length parameter is checked as any array of borrows is. Nothing about the length exists when the program runs beyond the number itself, compiled into the code.
