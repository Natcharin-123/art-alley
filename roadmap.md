# Roadmap — Functional Art Marketplace

- [ ] Enable Lovable Cloud backend
- [ ] DB migration: profiles, artist_profiles, tags, artworks, artwork_tags, favorites, commission_requests + RLS + grants + seed tag list
- [ ] Storage bucket for artwork images + RLS policies
- [ ] Enable email/password auth
- [ ] Auth pages: sign up, login, password reset (/auth, /reset-password)
- [ ] Remove fabricated sample data (src/lib/data.ts artists/artworks); keep tag constants from DB
- [ ] Discovery page: search, tag/type/budget filters, sort, reset — published artworks only, empty state
- [ ] Artwork detail page (real data)
- [ ] Public artist profile page (real data)
- [ ] Artist dashboard: profile edit, artwork upload/edit/publish/unpublish/delete
- [ ] Rule-based tag matching page (score = matching tags, stable secondary order, explanations)
- [ ] Commission requests: submit (customer), list + accept/decline (artist), status view (customer)
- [ ] Favorites: save/remove, favorites page
- [ ] Header with session-aware sign in/out
- [ ] Tests for matching rules; verify build; end-to-end browser check
- [ ] Final report A–E per brief
