# RotoDex Radio

`/radio status` shows the station settings. `/radio artist` opens the station artist’s catalog, with release and track menus, album artwork, track lengths, and links to Spotify. `/radio configure` saves station settings. `/radio test` checks Spotify authentication and catalog access for the current station. It identifies the failed check and includes the HTTP status when Spotify returns one. The configure and test replies are visible to the person who ran them.

## Cloudflare setup

- Keep `SPOTIFY_CLIENT_ID` and `SPOTIFY_CLIENT_SECRET` as Worker secrets. Client Credentials uses the app’s identity for catalog requests and does not require a Spotify sign-in or OAuth redirect URL.
- The default catalog uses an exact Spotify artist search for **The Zame**. If Spotify returns zero or multiple exact matches, paste the confirmed artist profile into `/radio configure`, or set `SPOTIFY_ARTIST_ID` as the Worker-wide default. Use `artist:default` to clear a station override.
- The catalog queries Spotify’s US market by default. Set `SPOTIFY_MARKET` to a two-letter uppercase country code to change it.
- The `v3` Worker migration adds a SQLite-backed Durable Object for radio settings. A server shares one station. Bot DMs and private channels use a station scoped to the invoking user. A saved voice channel is a configuration target for future playback.

## Spotify Personal Web API

Spotify documents catalog search, single artist lookup, an artist’s releases, and an album’s tracks for Personal apps. Radio uses these four endpoints. It requests at most ten search results and does not depend on top tracks or batch endpoints. Catalog responses are cached briefly, and a `429` suspends fresh Spotify requests until the supplied retry time. The private `/radio test` reports which catalog requests succeeded for the deployed app. Spotify describes the Personal tier as a small-group offering, with sharing for up to five users. Broader Spotify usage depends on the app’s Spotify terms and access. [Personal Web API](https://developer.spotify.com/personal) · [Endpoint changes](https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide) · [Quotas and rate limits](https://developer.spotify.com/documentation/web-api/concepts/quota-modes)

The radio catalog uses Spotify's official attribution icon and links each artist, release, and track back to Spotify. Voice transport can use this same station configuration with independently authorized audio sources in a later phase. [Client Credentials](https://developer.spotify.com/documentation/web-api/tutorials/client-credentials-flow) · [Spotify branding](https://developer.spotify.com/documentation/design) · [Spotify Developer Policy](https://developer.spotify.com/policy)
