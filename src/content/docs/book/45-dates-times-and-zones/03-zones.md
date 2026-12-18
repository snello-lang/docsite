---
title: "45.3. Zones"
description: "A Location is a time zone, loaded from the IANA database by its name; a Time's In reads the instant there as a Zoned."
---
A `Location` is a time zone: the offsets from UTC a place's clocks have kept and will keep. `LoadLocation` reads one from the IANA database by its name, and a `Time`'s `In` reads the instant there:

```snello title="zone.snello"
# package main
#
# import (
# 	"fmt"
# 	"time"
# )
#
# func run() Result<(), time.ZoneError> {
paris := time.LoadLocation("Europe/Paris")?
meeting := time.Now().In(ref paris)
fmt.Println(meeting)                              // 2026-12-02 11:30:00 +0100 CET
abbreviation, offset := meeting.Zone()            // CET, 3600
# 	_ = abbreviation
# 	_ = offset
# 	return Ok(())
# }
#
# func main() {
# 	run().Expect("Europe/Paris")
# }
```

## A Zoned

A `Zoned` has:

- the accessors a `Time` has, read in its zone;
- its `Time()` and its `Location()`;
- `Zone()`: the abbreviation and the offset at that instant.

It holds its `Location`, shared by every value made from it, so a `Zoned` is `Clone`, not `Copy`. Two `Zoned` are equal when they are the same instant in zones of the same name.

## Other zones

| Function | Zone |
|---|---|
| `UTC()` | UTC |
| `FixedZone(name, offset)` | a zone that never changes |
| `Local()` | the machine's: `TZ` when it is set, else the system's setting |

`TZ` holds a zone's name, a file's path after a colon, or a POSIX rule such as `EST5EDT,M3.2.0,M11.1.0`. A zone that cannot be read is UTC.

## Where the zones come from

- On Linux and macOS, from the system's database under `/usr/share/zoneinfo`, which the system keeps current, or from the directory `TZDIR` names.
- Windows has no such files, so the library carries a copy of the database for Windows programs alone.

A name is matched without regard to case, and the zone is named as the database spells it, so `europe/paris` loads `Europe/Paris` on every system.

A name that fails is a `ZoneError`:

| Kind | Name |
|---|---|
| `NotFound` | a name the database does not hold; the error says where it looked |
| `Invalid` | a name that is no zone's, `../x` |

A zone is read once, kept under the database's spelling, and shared by every later `LoadLocation` of that spelling. A name in another case is matched against the database again on each load, so that the cache holds one entry a zone. Reading a time in a zone takes no lock.
