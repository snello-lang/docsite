---
title: "45.3. Zones"
description: "A Location is a time zone: the offsets from UTC a place's clocks have kept and will keep."
---
A `Location` is a time zone: the offsets from UTC a place's clocks have kept and will keep. `LoadLocation` reads one from the IANA database by its name, and a `Time`'s `In` reads the instant there:

```snello ignore
paris := time.LoadLocation("Europe/Paris")?
meeting := time.Now().In(ref paris)
fmt.Println(meeting)                              // 2026-12-02 11:30:00 +0100 CET
abbreviation, offset := meeting.Zone()            // CET, 3600
```

A `Zoned` has the accessors a `Time` has, read in its zone, its `Time()`, its `Location()`, and `Zone()`, the abbreviation and the offset at that instant. It holds its `Location`, shared by every value made from it, so a `Zoned` is `Clone`, not `Copy`. Two `Zoned` are equal when they are the same instant in zones of the same name.

`UTC()` is UTC, `FixedZone(name, offset)` a zone that never changes, and `Local()` the machine's: `TZ` when it is set, a zone's name, a file's path after a colon or a POSIX rule such as `EST5EDT,M3.2.0,M11.1.0`, else the system's setting. A zone that cannot be read is UTC.

**Where the zones come from.** On Linux and macOS, the system's database under `/usr/share/zoneinfo`, which the system keeps current, or the directory `TZDIR` names. Windows has no such files, so the library carries a copy of the database for Windows programs alone. A name is matched without regard to case and the zone named as the database spells it, so `europe/paris` loads `Europe/Paris` on every system. A name the database does not hold is a `ZoneError` of kind `NotFound`, saying where it looked; a name that is no zone's, `../x`, is `Invalid`. A zone is read once, kept under the database's spelling, and shared by every later `LoadLocation` of that spelling; a name in another case is matched against the database again on each load, so that the cache holds one entry a zone. Reading a time in a zone takes no lock.
