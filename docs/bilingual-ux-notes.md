# Bilingual UX notes

AlBayan serves English and Urdu readers side by side. Keep these rules when changing the interface:

- **Direction** - Urdu text is right-to-left. Verse text, translation and citations should keep their own direction instead of inheriting the page direction.
- **Citations stay visible** - every retrieved verse keeps its surah and ayah reference next to the text, in both languages, so a reader can verify it.
- **Numbers** - prayer times and countdowns use the same digits in both languages to avoid confusion when switching.
- **No silent fallback** - if a translation is missing, show that plainly rather than substituting another language without telling the reader.
- **Retrieval, not interpretation** - chat answers cite retrieved verses; the UI should never present generated text as tafseer.
