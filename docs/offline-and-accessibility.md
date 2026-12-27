# Offline and accessibility notes

Design targets for AlBayan on low-end phones and slow connections.

## Offline behavior

- Cache the app shell and previously read surahs so reading works without a network.
- Namaz timings for the current day should remain visible offline, with the date shown.
- Chat retrieval needs the Worker; when offline, say so plainly instead of spinning forever.
- Never present cached timings as live data; label the day they belong to.

## Accessibility

- Arabic text uses `dir="rtl"` and `lang="ar"` so screen readers switch pronunciation.
- Font-size controls must scale Arabic and translation text together.
- Countdown timers should not announce every second to screen readers; announce on demand.
- Touch targets are at least 44px, and the layout works at 320px width.
- Color is never the only signal for the current prayer; add a text label too.
