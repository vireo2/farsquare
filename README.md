# Farsquare by Vireo

[Try the independent Astana web demo](https://vireo2.github.io/farsquare/). No affiliation with Network School. Public places are linked to sources in places.json. Meetups are fictional. All contributions and bookmarks are ephemeral in the current page. No location tracking, sign-in or analytics. GitHub serves the page. Street map tiles are requested only after explicit activation and reveal IP, origin and map area to OpenStreetMap. External links follow their own privacy policies.

## Development

Use Node 24, npm and installed Google Chrome. Run `npm ci --ignore-scripts`, `npm run build`, `npm test`. Serve docs locally with `python3 -m http.server 8080 --directory docs --bind 127.0.0.1`. No keys are needed. See [Contributing](CONTRIBUTING.md) to help with design, code, accessibility, public place data or pilot testing.

## Pilot criteria

An organizer and ten volunteers, seven days, at least four returning users and two real meetups confirmed voluntarily by the organizer. Measure by consent and aggregate feedback. Future hosted pilot requires a dedicated HTTPS origin, verified Farcaster manifest and server-side Quick Auth validation, separate community access controls, expiring invitations, abuse reporting and deletion. This preview is a static website.

## Attribution

Map and selected place data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. Place links identify the references used. Check access with venues. Leaflet and Lucide licenses are in docs/NOTICE.txt.

## Source review

See the [18 December 2026 place-source audit](SOURCE_AUDIT.md) for field support, uncertain listings and map-pin limitations. A checked link is not a guarantee of current access.
