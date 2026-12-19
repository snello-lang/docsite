---
title: "B.27. Chapter 53: Locking a file"
description: "How Snello's File.Lock compares with Go, whose standard library has no portable lock on a file."
---
This page maps [Locking a file](/book/53-locking-a-file/) onto Go.

| In Go | In Snello |
|---|---|
| No lock on a file in `os`; `syscall.Flock(fd, LOCK_EX)` on Linux and macOS, `windows.LockFileEx` from `golang.org/x/sys` on Windows | `f.Lock()`, `f.LockShared()`, `f.TryLock()` and `f.TryLockShared()` on every system ([Taking a lock](/book/53-locking-a-file/01-taking-a-lock/)) |
| `syscall.Flock(fd, LOCK_UN)` gives the lock back | Closing the `File` gives it back; there is no `Unlock` |
| `LOCK_NB` and an `EWOULDBLOCK` to compare | `TryLock` returns `false` |
