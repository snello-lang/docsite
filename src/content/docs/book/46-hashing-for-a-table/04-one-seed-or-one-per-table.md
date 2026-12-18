---
title: "46.4. One seed or one per table"
description: "A program may draw one seed and use it for every table, or one per table."
---
A program may draw one seed and use it for every table, or one per table. One per table means a table whose hashes were learned, by a bug that printed them or by timing its answers, tells nothing about another table; it costs one `MakeSeed` per table and two words in each. Keep the seed beside the table it keys, and draw a new one when the table is rebuilt from scratch if you want its layout to change.
