# Localize events

- [ ] geocoding: BAN for France, Nominatim for other countries (both allow storing results, attribution required)
- [ ] non-FR geocoding on blur or after a pause, never per keystroke (Nominatim policy)
- [ ] store org coordinates and their precision
- [ ] org form: map preview that follows the typed address (coverage circle for city/zipcode, refined with street)
- [ ] backfill coordinates for existing orgs
- [ ] map tiles: Stadia Maps (tiles only), EU endpoint, provider kept swappable
- [ ] define zones (paris, london, brussels) and assign each event to one
- [ ] fetch the events of the day by zone, cached, with minimal fields
- [ ] homepage: server-rendered initial zone, client refetch when the zone changes
- [ ] homepage map with markers
- [ ] invalidate the events cache on event changes
