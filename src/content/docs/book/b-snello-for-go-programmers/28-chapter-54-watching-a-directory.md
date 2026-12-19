---
title: "B.28. Chapter 54: Watching a directory"
description: "How Snello's os.Watch compares with Go, which watches a directory through a library such as fsnotify."
---
This page maps [Watching a directory](/book/54-watching-a-directory/) onto Go.

| In Go | In Snello |
|---|---|
| No watch in the standard library; `fsnotify.NewWatcher()` and `watcher.Add(dir)` | `os.Watch(ref dir)` gives a `Watcher` on one directory ([Watching a directory](/book/54-watching-a-directory/01-watching/)) |
| `watcher.Events` and `watcher.Errors`, two channels | `w.Events()`, one channel; the watch ends with the `Watcher`, a cancel of its scope, or the directory removed |
| `Op` flags: `Create`, `Write`, `Remove`, `Rename` and `Chmod` | `EventKind`: `Created`, `Changed`, `Removed`, `Renamed` and `Rescan`; a change of a file's mode is not reported ([What a watch reports](/book/54-watching-a-directory/02-what-a-watch-reports/)) |
| Events dropped under load come as `ErrEventOverflow` on `Errors` | `Rescan`, an event on the one channel |
