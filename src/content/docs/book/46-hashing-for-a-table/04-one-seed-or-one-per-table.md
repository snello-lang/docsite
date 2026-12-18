---
title: "46.4. One seed or one per table"
description: "A program may key every table with one seed or give each table its own, and what each choice costs."
---
A program may draw one seed and use it for every table, or draw one per table.

- **One per table** means a table whose hashes were learned, by a bug that printed them or by timing its answers, tells nothing about another table.
- **It costs** one `MakeSeed` per table and two words in each.

Keep the seed beside the table it keys. If you want a table's layout to change when you rebuild it from scratch, draw a new seed then.
