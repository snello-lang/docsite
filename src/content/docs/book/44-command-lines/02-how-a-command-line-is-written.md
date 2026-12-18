---
title: "44.2. How a command line is written"
description: "The forms of flags and operands cli reads, the ones POSIX and GNU tools take, and how a field's name becomes its flag."
---
The forms are the ones POSIX and GNU tools take, so a user types what they type everywhere else:

| Written | Read as |
|---|---|
| `-p 9000`, `-p9000` | the short flag `-p` with the value `9000` |
| `--port 9000`, `--port=9000` | the long flag `--port` with the value `9000` |
| `-vv`, `-vx` | short flags that take no value, grouped behind one dash |
| `--verbose`, `--no-verbose` | a bool set, and cleared |
| `--` | the end of the flags: every word after it is an operand, `-v` included |
| `-p=5` | the short flag `-p` with the value `=5`, as `getopt` reads it: the `=` joins only a long flag to its value |
| `-` | an operand, which a program reads as the standard input |

Flags and operands may come in any order. A few rules keep a command line from being read two ways:

- A flag that takes a value takes the next word, whatever it begins with, so `--offset -5` is the value `-5`.
- A long name is never shortened, `--po` for `--port`, since a script that shortens one breaks the day another flag shares the prefix.
- A long name with one dash is not a long flag but short ones, as POSIX reads it. With `-p` declared, `-port` is `-p` with the value `ort`. Where no short flag answers to its first letter and the word is a long flag's name, the message says so: `unknown flag -run: did you mean --run?`.

## A field's flag

A field's flag is its name in kebab case:

| Field | Flag |
|---|---|
| `Port` | `--port` |
| `FailFast` | `--fail-fast` |
| `HTTPPort` | `--http-port` |

- `@cli.Name("listen")` names the flag otherwise.
- `@cli.Short('p')` gives it a one-letter form. A flag has no short form unless it is given one.
- `-h` and `--help` are every command's.
