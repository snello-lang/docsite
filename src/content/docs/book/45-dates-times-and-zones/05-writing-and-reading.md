---
title: "45.5. Writing and reading"
description: "A layout is strftime's: %Y-%m-%d %H:%M:%S."
---
A layout is strftime's: `%Y-%m-%d %H:%M:%S`. The compiler checks every layout, a literal or a constant, against what it writes: a directive that does not exist, or an hour in a `PlainDate`'s layout, is a compile error, not wrong text.

```
d.Format("%F %H")    // a PlainDate has no time of day: %H
```

The zone's directives are `%z` (`+0100`), `%:z` (`+01:00`), `%Z` (`CET`), and `%Q`, the zone's IANA name, `Europe/Paris`, or its offset for a zone that has none. The layout constants are `RFC3339`, `RFC3339Nano`, `DateTime`, `DateOnly`, `TimeOnly`, `Kitchen`, and `RFC9557`, RFC 9557's timestamp with the zone in brackets:

```snello ignore
fmt.Println(meeting.Format(time.RFC9557))         // 2026-12-02T11:30:00+01:00[Europe/Paris]
```

`Parse` reads a `Time`; `PlainDate.Parse`, `PlainTime.Parse` and `PlainDateTime.Parse` read the plain values; and `ParseInLocation` reads a `Zoned`, in the zone the text names with `%Q`, else the one given:

```snello ignore
z := time.ParseInLocation(time.RFC9557, "2026-07-02T11:30:00+02:00[Europe/Paris]", ref time.UTC())?
```

Every parse is strict: text the layout does not describe is an error saying where. For RFC 9557, an offset that disagrees with the named zone is refused, compared to the minute, since an offset is written to the minute, and the zone's exact offset then taken; `[!Europe/Paris]`, a zone marked critical, is read; tags after the zone, `[u-ca=iso8601]`, are passed over unless marked critical, `[!x=y]`, which is refused, as is a tag with no key or value, `[=]`. Tags are read only after a layout's `[%Q]` or `[%:Q]`; brackets elsewhere in a layout are its own text. An abbreviation, `%Z`, must be the zone's at that time, and chooses between the two passings of a repeated hour.
