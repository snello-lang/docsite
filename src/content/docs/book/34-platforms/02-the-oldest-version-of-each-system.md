---
title: "34.2. The oldest version of each system"
description: "A program runs on these versions of Linux, macOS and Windows and on every later one."
---
A program runs on these versions and on every later one:

| System | Oldest version |
|---|---|
| Linux | kernel 5.4, with glibc 2.34 |
| macOS | 14.4 |
| Windows | Windows 10, Windows Server 2016 |

Every macOS build names 14.4 as the oldest version it runs on, whichever macOS built it.

A Linux program built against a sysroot runs on the Linux the sysroot came from, and on any with that C library or a later one.

On Windows 10 before version 1803, a deadline is kept to the system's tick, about 16 ms, rather than to the high-resolution timer later versions have.
