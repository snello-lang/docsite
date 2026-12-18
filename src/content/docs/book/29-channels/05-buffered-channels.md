---
title: "29.5. Buffered channels"
description: "A buffered channel ends like an unbuffered one, its buffer drained first, and what happens to values left in it when the receivers go."
---
A buffered channel ends like an unbuffered one, and its buffer is drained first: a receive takes the values still in the ring, in order, and yields `None` after the last.

For example, fill a channel of three tickets, then narrow its one handle to its receiving end, `var left <-chan Ticket = tickets`. No sending handle remains, so the channel has ended, yet a receive gives each ticket and a range the rest.

When the last receiving handle goes with values still in the buffer, they stay there until the last handle of either kind frees the channel, which drops them.
