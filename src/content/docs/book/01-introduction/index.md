---
title: "1. Introduction"
description: "What Snello is for, what a Snello program is made of, what its compiler checks for you, and how this book is laid out."
---
Snello is a language for programs that must be fast, must not leak, and must be read by the next person without a glossary.

It is a compiled language: `snello build` turns a program into a native executable, with a small runtime inside it and nothing else. There is no garbage collector. The compiler decides where every value dies and frees it there. It refuses the programs in which that decision would be unsafe. It does this without asking you to write down how long anything lives.

This chapter gives you a taste of a Snello program, names the parts every program is made of, says what the compiler guarantees in return for its rules, and shows how the rest of the book is laid out.
