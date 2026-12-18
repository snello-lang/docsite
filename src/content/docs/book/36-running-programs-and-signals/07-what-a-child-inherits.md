---
title: "36.7. What a child inherits"
description: "A child starts with its three standard streams and nothing else of this program's: every file, socket and pipe the runtime opens is closed at the exec."
---
A child starts with its three standard streams and nothing else of this program's: every file, socket and pipe the runtime opens is closed at the exec. It starts with the default signal dispositions and an empty signal mask, whatever this program blocks or ignores for its own catching, so a child never finds Ctrl-C ignored because its parent catches it, the mistake a parent that ignores `SIGINT` makes in every language whose runtime forgets it.
