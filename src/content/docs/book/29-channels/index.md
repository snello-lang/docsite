---
title: "29. Channels"
description: "The design is the section \"A channel ends by ownership\" of Syntax conventions; chapter 10 introduced channels beside spawn and select, and Appendix B maps…"
---
The design is the section "A channel ends by ownership" of [Syntax conventions](https://github.com/snello-lang/snello/blob/main/_docs/design/00-syntax-conventions.md); chapter 10 introduced channels beside `spawn` and `select`, and Appendix B maps Go's `close` onto this chapter. The samples are cut from [`examples/channels/channels.snello`](https://github.com/snello-lang/snello/blob/main/examples/channels/channels.snello), and the test programs are [`compiler/internal/backendtest/testdata/tasks.snello`](https://github.com/snello-lang/snello/blob/main/compiler/internal/backendtest/testdata/tasks.snello) and `select.snello` and the shared programs `channel-ends` and `send-without-receiver`.

A channel is how tasks hand values to each other, as `sync.Arc<T>` is how they share one, and chapter 10 said how a value crosses it: sending moves, receiving owns, and each task holds a handle of its own. This chapter is about the two ends of a channel and how they close. In Go, nothing owns the end of a channel: `close` is a call anyone may make at any time, so a send on a closed channel panics, a second close panics, a receiver that closes surprises the senders, and a goroutine waiting on a channel no one will ever use waits forever, because the runtime cannot tell that channel from one whose sender is busy. Snello's handles are owned, and their types say which end they hold, so the ends can belong to the handles. The rule is one sentence, and the rest of the chapter is what follows from it:

**A channel ends when its last sending handle is dropped.**
