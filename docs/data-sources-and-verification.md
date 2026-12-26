# Data sources and verification

AlBayan is a bilingual Quranic study app: a React front end on Cloudflare
Pages, a Cloudflare Worker that answers with cited, retrieved verses, and
namaz timings with a countdown. It is a retrieval tool with references, not
a scholar and not a source of generative tafseer. This guide records how to
check that boundary stays intact when the app changes.

## Principles

- Every verse shown in chat must carry its reference (surah and ayah) so a
  reader can verify it independently.
- Answers should quote or point to retrieved text rather than paraphrasing
  religious content from model memory.
- When retrieval finds nothing relevant, the app should say so instead of
  filling the gap with an uncited explanation.
- Prayer timings depend on location and calculation method; the UI should
  make the chosen location obvious so a wrong-city time is easy to spot.

## Verification checklist

Run through this after changing the Worker, prompts, data, or timings logic:

1. Ask a question with a well-known answer and confirm the cited verses match
   the reference shown.
2. Ask an off-topic or leading question and confirm the reply stays within
   retrieved, cited material or declines.
3. Ask the same question in Urdu and in English and check both answers cite
   the same verses.
4. Change the location and confirm the namaz times and countdown update
   together, with no stale time from the previous city.
5. Reload the deployed Pages site (not only local dev) and repeat steps 1-4,
   since the Worker and the front end deploy separately.

## Reporting a problem

Note the exact question, the verses cited, the location selected, and whether
the issue appeared locally or on the deployed site. That is enough to
reproduce a retrieval or timing bug without guessing.
