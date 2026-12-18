---
title: "16.15. Golden files"
description: "expect.Golden compares a text with testdata/NAME.golden, and snello test -update writes the file when the output changes on purpose."
---
`expect.Golden(name, ref got)` compares a text with the file `testdata/NAME.golden` beside the package. It fails with the first line that differs.

`snello test -update DIR` makes every `Golden` write its file instead of comparing. That is how the file is made the first time, and how it is refreshed when the output changes on purpose. The diff of the file in version control is then the review.

The `testdata` directory is made by hand, until the library makes directories. A missing file says so: `open testdata/report.golden: no such file or directory; snello test -update writes the file`.
