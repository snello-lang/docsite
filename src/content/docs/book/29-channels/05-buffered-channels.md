---
title: "29.5. Buffered channels"
description: "A buffered channel ends like an unbuffered one, and its buffer is drained first: a receive takes the values still in the ring, in order, and yields None…"
---
A buffered channel ends like an unbuffered one, and its buffer is drained first: a receive takes the values still in the ring, in order, and yields `None` after the last. The test programs show it with a channel of three tickets filled and then narrowed to its receiving end, `var left <-chan Ticket = tickets`, after which a receive gives each ticket and a range the rest. When the last receiving handle goes with values still in the buffer, they stay there until the last handle of either kind frees the channel, which drops them.
