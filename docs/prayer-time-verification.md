# Prayer time verification

Prayer times depend on location, date, calculation method, and local practice, so AlBayan should make those inputs visible rather than presenting a time as universally correct.

Before releasing a timing change, verify:

1. The selected city or coordinates and time zone are shown.
2. The calculation method and Asr convention are documented.
3. The countdown targets the next prayer in the selected location, including after midnight.
4. Times are compared with a trusted local source for the same date and method.
5. Any difference from a local masjid timetable is explained as a method or location difference, not hidden.

Do not claim a time is authoritative for every user; encourage checking local timetables for congregational prayer.

## Edge cases to recheck

- Travelling to a new city or time zone refreshes the location, date, and countdown together; stale times from the previous city are never shown as current.
- A daylight-saving transition day is checked against a local timetable for that exact date, not the day before or after.
- At the exact minute of a prayer, the countdown moves on to the following prayer instead of sitting at zero.
- If timings cannot be refreshed, the app says so and dates any cached times rather than presenting them as today's.
