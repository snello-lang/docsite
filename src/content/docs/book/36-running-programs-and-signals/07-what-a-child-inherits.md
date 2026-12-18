---
title: "36.7. What a child inherits"
description: "A child starts with its three standard streams, the default signal dispositions and an empty signal mask, and nothing else of its parent's."
---
A child starts with its three standard streams and nothing else of this program's. Every file, socket and pipe the runtime opens is closed when the child starts.

It also starts with the default signal dispositions and an empty signal mask, whatever this program blocks or ignores for its own catching. So a child never finds Ctrl-C ignored because its parent catches it. That is the mistake a parent that ignores `SIGINT` makes in every language whose runtime forgets it.
