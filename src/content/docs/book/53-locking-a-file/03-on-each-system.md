---
title: "53.3. On each system"
description: "A file lock is flock's on Linux and macOS, which only other locks respect, and LockFileEx's on Windows, which every read and write respects."
---
The lock is the whole file's on every system, and each system keeps it its own way:

| System | The lock | What it stops |
|---|---|---|
| Linux, macOS | `flock` | other locks alone: a program that reads or writes without asking for a lock is not stopped |
| Windows | `LockFileEx` | an exclusive lock stops every read and write through any other `File` of the file, one of your own program's among them, `os.ReadFile` too; a shared lock stops every write, through the `File` that holds it as well |

So on Linux and macOS a lock keeps order only among programs that all lock the file, and on Windows it keeps out every other reader or writer while it is held.
