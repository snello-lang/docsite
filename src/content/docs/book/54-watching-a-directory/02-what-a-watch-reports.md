---
title: "54.2. What a watch reports"
description: "The five kinds of event, the events the system joins, and Rescan, which says events were lost and the directory is to be listed again."
---
| Kind | What happened |
|---|---|
| `Created` | the name was made, a file, a directory or a link, or a file was renamed to it |
| `Changed` | the file's bytes were written |
| `Removed` | the name was removed; the directory's own path, when the directory itself was removed, ends the watch |
| `Renamed` | the name was renamed away; the new name comes as `Created`, when it is in the directory |
| `Rescan` | the system dropped events; its path is the directory's |

A watch is a hint, and a listing is the truth:

- **The system joins events** that come close together, so a file written in pieces is one `Changed` or a few, and two events in a row that are the same are given as one.
- **The system may drop events under load,** and says so with `Rescan`. A program that must know what the directory holds lists it again with `os.ReadDir` when `Rescan` comes.
