<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->
- Commission reference images live under `<uid>/references/` in the private `artworks` bucket; storage policies limit reads to the request's customer and artist, and the UI uses 5-minute signed links — never expose them via the public artwork read policy.
- Demo data is flagged with `is_demo` on profiles/artworks (fixed UUID prefixes d0…/d1…) and must always render a visible demo label; demo artworks have empty `image_path` and show a neutral placeholder.
- UI strings are bilingual via `useI18n()` (`t(key)` dictionary or inline `tx(en, th)`); Thai is the default language. Tag labels use `tagName()` (DB column `name_th`).
- Commission status flow is pending→accepted/declined/cancelled, accepted→delivered (artist), delivered→completed (customer). A database trigger enforces who may make each change; reviews are allowed only for completed requests, one per request, editable only by that customer.
- One account can buy and sell: an artist is any user with an `artist_profiles` row ("Become an Artist" creates it on /dashboard). Matching uses the artist's declared `art_types` and `artist_profile_tags`, falling back to tags/types from their listings when none are set.
- Artworks have `purpose` (`for_sale` | `portfolio`); purchase inquiries are allowed by RLS only on published for-sale, not-unavailable work by someone else. Explore lists only for-sale work; artist portfolios show both.
- Commission request details (description, budget, deadline, art type, delivery, reference image) are locked after submission by the `enforce_request_transition` trigger; only status and quote fields change. Why: parties must not silently alter what was agreed.
- Quotes: artist sets `quote_price`/`quote_deadline` on pending requests (trigger forces `quote_status='proposed'`), customer moves it to `agreed`, and pending→accepted requires `agreed`. Requests accepted before quotes existed keep `quote_status='none'`. Why: final terms need explicit customer agreement.
- Test records are flagged with `is_test` on `reviews` and `commission_requests`, set only by explicit record ID (users cannot change it). Public review lists/ratings exclude `is_test`; participants still see their test records with a label. Why: hide test feedback without deleting data or guessing from text.
- Dates are shown via `fmtDate`/`fmtDateTime` from `useI18n()`; date-only values render without timezone shift. Why: consistent localized dates.
