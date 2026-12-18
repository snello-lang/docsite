---
title: "1.4. How to read this book"
description: "The order of the book's first chapters, and where every other chapter fits: the language, concurrency, the standard library and the tools."
---
The first chapters build on each other, so read them in order:

| Chapters | What they cover |
|---|---|
| [2](/book/02-getting-started/) | installing the compiler, and building and running a first program |
| [3](/book/03-basics/) and [4](/book/04-structs-enums-match/) | the everyday language: numbers, strings, functions, structs, enums and `match` |
| [5](/book/05-ownership/) to [8](/book/08-option-result/) | what makes Snello Snello: ownership, borrows, owned pointers, and options and results |
| [9](/book/09-collections/) | the collections |

The rest of the book can be read in any order, as you need it.

## More of the language

- [11. Traits](/book/11-traits/)
- [12. Generics](/book/12-generics/)
- [31. Iterators](/book/31-iterators/)
- [17. Errors](/book/17-errors/)
- [18. No empty values](/book/18-no-empty-values/)
- [13. Arenas and indices](/book/13-arenas-and-indices/)
- [21. Constants](/book/21-constants/)
- [22. Variadic functions](/book/22-variadic-functions/)
- [23. Default field values](/book/23-default-field-values/)
- [26. Functions of a type](/book/26-functions-of-a-type/)
- [48. Lengths as parameters](/book/48-lengths-as-parameters/)
- [24. Reflection at compile time](/book/24-reflection/)
- [25. Attributes](/book/25-attributes/)
- [27. Writing Snello](/book/27-writing-snello/)

## Concurrency

Tasks and channels, and what happens when a task fails or runs out of time.

- [10. Concurrency: spawn, channels, select](/book/10-concurrency/)
- [29. Channels](/book/29-channels/)
- [28. Tasks that fail](/book/28-tasks-that-fail/)
- [33. Cancellation and deadlines](/book/33-cancellation-and-deadlines/)

## The standard library

What the packages a program imports do, a package or a subject at a time.

- [14. The standard library](/book/14-standard-library/)
- [19. Text: strings, runes and Unicode](/book/19-text/)
- [20. Numbers: math, math/bits, math/rand and crypto/rand](/book/20-numbers/)
- [41. Networking](/book/41-networking/)
- [36. Running programs and catching signals](/book/36-running-programs-and-signals/)
- [44. Command lines: cli](/book/44-command-lines/)
- [45. Dates, times and zones: time](/book/45-dates-times-and-zones/)
- [47. Format arguments: fmt.Args](/book/47-format-arguments/)
- [43. Bytes as text and as layouts: encoding/hex, encoding/base64 and encoding/binary](/book/43-encodings/)
- [42. Checksums: hash/crc32 and hash/fnv](/book/42-checksums/)
- [46. Hashing for a table of your own: hash/maphash](/book/46-hashing-for-a-table/)
- [49. Vectors: simd](/book/49-simd/)
- [50. Secrets in constant time: crypto/subtle](/book/50-secrets-in-constant-time/)
- [51. Wiping secrets from memory: crypto/secret](/book/51-wiping-secrets/)

## The tools

Building, testing, debugging and shipping a program, and the commands that do it.

- [38. Installing Snello](/book/38-installing/)
- [32. The snello command](/book/32-the-snello-command/)
- [35. Dependencies](/book/35-dependencies/)
- [16. Testing](/book/16-testing/)
- [30. Debugging and profiling](/book/30-debugging-and-profiling/)
- [37. Documenting a package](/book/37-documenting-a-package/)
- [40. The language server](/book/40-the-language-server/)
- [34. Platforms](/book/34-platforms/)
- [15. Binding C](/book/15-binding-c/)
- [39. How the compiler works](/book/39-how-the-compiler-works/)

## Appendices

- [Appendix A. Keywords and grammar notes](/book/a-keywords-and-grammar/)
- [Appendix B. Snello for Go programmers](/book/b-snello-for-go-programmers/)

If you know a similar language, [Snello for Go programmers](/book/b-snello-for-go-programmers/) says, chapter by chapter, what carries over and what to unlearn.
