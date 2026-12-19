---
title: "54.3. On each system"
description: "A watch is inotify's on Linux, kqueue's on macOS and ReadDirectoryChangesW's on Windows, each with its own limits."
---
| System | The watch | What to know |
|---|---|---|
| Linux | `inotify` | the system holds 16,384 events by default before it drops them and reports `Rescan` |
| macOS | `kqueue` | the directory says that it changed and not how, so the `Watcher` lists it and compares the listing with the last one. Each file in the directory is watched for its writes through a descriptor of its own, so a directory of many files holds as many descriptors, and a file's writes are reported from when the `Watcher` met it: a file written as it is made may show as `Created` alone |
| Windows | `ReadDirectoryChangesW` | the `Watcher` reads events into 64 KB at a time, and the events the system drops when that is full are reported as `Rescan` |
