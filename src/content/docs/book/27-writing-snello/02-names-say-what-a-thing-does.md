---
title: "27.2. Names say what a thing does"
description: "How to name functions and values in Snello: verbs for actions, questions for yes or no, short names only in short scopes."
---
A name is read far more often than it is written, and most often where it is used, away from its comment. It says what the function does or what the value is, in words the reader already has.

- A function that acts is a verb and its object: `readString`, `skipSpace`, `writeQuoted`, `findKeyValue`. `str`, `next` and `more` say which part of the code they come from, not what they do.
- A function that answers yes or no starts with `is`, `has` or a verb of the question: `isSpace`, `isOneValue`, `keyEquals`.
- A function that makes a value names the value: `missingFieldError`, `fieldKey`.
- A function of a type that makes one is `Of`, `New` or the source it reads, `Point.Parse`. A function of a type is not a constructor the compiler writes for every type ([Functions of a type](/book/26-functions-of-a-type/)).
- An exported name reads with its package: `json.Marshal`, never `json.JSONMarshal`.
- Short names belong to short scopes: `i` in a three-line loop, `c` for the byte being looked at, `r` for the receiver used on every line. A name that lives longer than a few lines is a word.
- An abbreviation is used only when it is the word people say: `ID`, `URL`, `UTF8`.

If a name needs its comment to be understood, the name changes.
