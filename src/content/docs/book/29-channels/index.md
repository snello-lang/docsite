---
title: "29. Channels"
description: "The two ends of a channel and how they close: a channel ends when its last sending handle is dropped, with no close to call."
---
A channel is how tasks hand values to each other, as `sync.Arc<T>` is how they share one. [Concurrency: spawn, channels, select](/book/10-concurrency/) introduced channels beside `spawn` and `select`, and said how a value crosses one: sending moves, receiving owns, and each task holds a handle of its own.

This chapter is about the two ends of a channel and how they close.

In Go, nothing owns the end of a channel. `close` is a call anyone may make at any time, so:

- a send on a closed channel panics;
- a second close panics;
- a receiver that closes surprises the senders;
- a goroutine waiting on a channel no one will ever use waits forever, because the runtime cannot tell that channel from one whose sender is busy.

Snello's handles are owned, and their types say which end they hold, so the ends can belong to the handles. The rule is one sentence, and the rest of the chapter is what follows from it:

**A channel ends when its last sending handle is dropped.**

By the end of the chapter you can end a channel by letting a producer return, stop tasks by dropping a handle, stop a sender whose receiver is gone, and read the deadlock report. The full program this chapter's samples come from is [channels.snello](https://github.com/snello-lang/snello/blob/main/examples/channels/channels.snello). [Snello for Go programmers](/book/b-snello-for-go-programmers/08-chapter-10-concurrency/) maps Go's `close` onto this chapter.

The reasoning behind this rule is in the design note [Syntax conventions](https://github.com/snello-lang/snello/blob/main/_docs/design/00-syntax-conventions.md#a-channel-ends-by-ownership).
