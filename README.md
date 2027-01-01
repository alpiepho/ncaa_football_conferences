# NCAA Football Schools 2026

A static site for comparing the 427 NCAA football programs in the FBS (138),
FCS (128), and Division II (161), with a report and an interactive map for each
conference.

Open `index.html`. Each conference card links to its report, its map, and its
Massey Ratings standings. Each school shows its record and Massey rank, with
links to its Niche profile, roster, and schedule (a search when no verified
direct link exists), and a recruiting form where one was found. The index has a
search box for finding a school or conference.

**Edit settings** sets a school to compare with, a position, a graduation year,
majors, and a home town. Costs, distances, and flights are then worked out for
that viewer. Settings and saved lists stay in the browser. `help.html` explains
every page.

Each report compares a conference's schools on cost, majors, location, climate,
campus size, fan support, flights, and more. Each map shows every school at its
campus, numbered by its order within the conference by Massey rank (not the
conference standings).

13 teams have only cost, majors, rank, and location so far. There are no player
or transfer portal pages yet.

## Data sources

- **Massey Ratings** (masseyratings.com): conferences, team lists, records, and
  ranks within each level. Snapshot taken 2027-01-01, games through 2026-12-31.
- **IPEDS** (U.S. Dept. of Education, nces.ed.gov/ipeds): campus coordinates,
  majors, enrollment, and 2024-25 tuition + fees. Public-domain federal data.
- **WICHE** (wiche.edu): 2026-27 WUE reduced tuition for students from Western
  states, on first-year student rules. Tuition only; fees are extra.
- **Niche** (niche.com): school grades, read October-November 2026.
- **Other federal data:** College Scorecard (earnings), NOAA (climate), Census
  (campus size), and the Department of Transportation (flights and fares).
- **School and athletics sites:** rosters, schedules, recruiting forms, gear,
  attendance, and academic calendars.
- **Map tiles:** Esri street, terrain, and satellite maps, via Leaflet.

Ranks and records are a point-in-time snapshot.

## Updating

These pages are generated; don't edit them here. Build them in
`ncaa_search_stuff_fb` with `python3 tools/build_site.py`, then run `./doit.sh`
here to copy them in.

## Hosting

Plain static files with no build step here: works from any static host or
straight from disk.
