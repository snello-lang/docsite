---
title: "16.6. Subtests and tables"
description: "testing.Run runs each row of a table as a subtest reported on its own, so one run reports every failing row."
---
`testing.Run(name, f)` runs `f` as a subtest named `TestParent/name`, reported on its own. A failure in it ends the subtest, and the parent goes on with its next case. So one run reports every failing row of a table, not only the first.

A subtest's closure captures the row it was made in, as any closure does, and the report shows the row's name. `TestDescribe`, in [A test is a plain function](/book/16-testing/02-a-test-is-a-plain-function/), has this shape.
