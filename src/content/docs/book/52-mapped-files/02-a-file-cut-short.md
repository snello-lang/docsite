---
title: "52.2. A file cut short"
description: "A read past the end of a mapped file another program cut short ends the program with a message naming the file and the byte."
---
Another program may cut a mapped file short while your program reads it. The bytes past the new end are gone:

- **In the page the new end is in,** they read as zero.
- **In a page wholly past the new end,** a read is a fault, which the system reports to the thread that read and which no `Result` can carry.

Snello ends the program there, as it ends a program that indexes past a slice's end, with the trace from the function that read and a message that names the file by its absolute path and the byte:

```text
panic: the file /data/app.db was cut short while mapped: byte 8192 is past its end
```

When your program shares a file with one that may cut it short, read the file with `File.ReadAt` instead, whose read past the end returns fewer bytes and no failure.

Windows refuses to cut short a file that is mapped, so there the other program's cut fails, and your program reads the bytes it mapped.
