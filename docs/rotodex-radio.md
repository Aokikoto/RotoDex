# RotoDex Radio

`/radio status` shows the station settings and voice playback status. `/radio artist` opens the station artist’s catalog, with release and track menus, album artwork, track lengths, and links to Spotify. `/radio configure` saves station settings. `/radio test` checks Spotify authentication and catalog access for the current station. It identifies the failed check and includes the HTTP status when Spotify returns one. The configure and test replies are visible to the person who ran them.

## Cloudflare setup

- Keep `SPOTIFY_CLIENT_ID` and `SPOTIFY_CLIENT_SECRET` as Worker secrets. Client Credentials uses the app’s identity for catalog requests and does not require a Spotify sign-in or OAuth redirect URL.
- The default catalog uses an exact Spotify artist search for **The Zame**. If Spotify returns zero or multiple exact matches, paste the confirmed artist profile into `/radio configure`, or set `SPOTIFY_ARTIST_ID` as the Worker-wide default. Use `artist:default` to clear a station override.
- The catalog queries Spotify’s US market by default. Set `SPOTIFY_MARKET` to a two-letter uppercase country code to change it.
- The `v3` Worker migration adds a SQLite-backed Durable Object for radio settings. A server shares one station. Bot DMs and private channels use a station scoped to the invoking user. Discord voice playback uses the server’s saved voice channel.

## Spotify Personal Web API

Spotify documents catalog search, single artist lookup, an artist’s releases, and an album’s tracks for Personal apps. Radio uses these four endpoints. It requests at most ten search results and does not depend on top tracks or batch endpoints. Catalog responses are cached briefly, and a `429` suspends fresh Spotify requests until the supplied retry time. The private `/radio test` reports which catalog requests succeeded for the deployed app. Spotify describes the Personal tier as a small-group offering, with sharing for up to five users. Broader Spotify usage depends on the app’s Spotify terms and access. [Personal Web API](https://developer.spotify.com/personal) · [Endpoint changes](https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide) · [Quotas and rate limits](https://developer.spotify.com/documentation/web-api/concepts/quota-modes)

The radio catalog uses Spotify's official attribution icon and links each artist, release, and track back to Spotify. The voice player uses local audio files supplied by the station operator. [Client Credentials](https://developer.spotify.com/documentation/web-api/tutorials/client-credentials-flow) · [Spotify branding](https://developer.spotify.com/documentation/design) · [Spotify Developer Policy](https://developer.spotify.com/policy)

## Voice player

Use an always-on Debian or Ubuntu host that can reach the Worker over HTTPS and Discord’s voice servers over UDP. Run `voice-player/install.sh` as root with the tested commit’s full SHA. The installer uses a dedicated system account and prints the public key for `RADIO_VOICE_PUBLIC_KEY`. Add that value as a plain-text setting on the Worker. The corresponding private key stays on the voice host. The Discord bot token stays on Cloudflare, where the existing Gateway connection requests the voice session.

In the Discord server, choose the destination with `/radio configure voice_channel`, then run `/play track:test` to hear a four-second test tone. The Discord bot needs **Connect** and **Speak** access to that voice channel. The player handles one active voice channel. The `/radio status` card includes Play, Pause or Resume, Skip, Stop, Repeat, Shuffle, and Refresh. `/radio stop` also ends playback.

To add an authorized recording, put it under `/var/lib/rotodex-voice/audio`, using a lowercase name with letters, digits, or hyphens and an `ogg`, `opus`, `mp3`, `wav`, `flac`, or `m4a` extension. The player account needs read access. `/play`, `/radio play`, and the card’s Play button queue the library in random order. Each track plays once by default. Skip advances, Repeat loops the current track, and Shuffle changes the order of the remaining tracks. Choose one file by base name with the `track` option. The bot leaves after five minutes with no playback or five minutes with no human listeners in the voice channel.

The `track` option also accepts an open.spotify.com track or playlist link or a Spotify URI. A track link selects a local audio file named `spotify-<Track ID>.<extension>` with the case-sensitive Spotify ID. A playlist link selects `spotify-playlist-<Playlist ID>.m3u` in the same directory. Put one installed recording’s filename stem on each line, in playback order. Spotify supplies catalog metadata and links. Install the corresponding recordings with permission for voice playback before using those links.
