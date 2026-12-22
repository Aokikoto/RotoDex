# RotoDex Radio

`/radio dashboard` sends a private link to the Radio dashboard. `/radio status` shows the current track, voice channel, and playback controls. `/radio artist` opens the radio artist’s catalog, with release and track menus, album artwork, track lengths, and links to Spotify. `/radio test` checks Spotify authentication and catalog access. It identifies the failed check and includes the HTTP status when Spotify returns one. The test reply is visible to the person who ran it.

## Cloudflare setup

- Keep `SPOTIFY_CLIENT_ID` and `SPOTIFY_CLIENT_SECRET` as Worker secrets. Client Credentials uses the app’s identity for catalog requests and does not require a Spotify sign-in or OAuth redirect URL.
- The default catalog uses an exact Spotify artist search for **The Zame**. If Spotify returns zero or multiple exact matches, set `SPOTIFY_ARTIST_ID` on the Worker to the confirmed artist ID.
- The catalog queries Spotify’s US market by default. Set `SPOTIFY_MARKET` to a two-letter uppercase country code to change it.
- The `v3` Worker migration adds a SQLite-backed Durable Object for radio catalog requests and Spotify rate-limit state.

## Spotify Personal Web API

Radio uses Spotify catalog search, single artist lookup, an artist’s releases, and an album’s tracks. Playback of a Spotify link uses the official track or playlist-items endpoint to identify The Zame’s tracks and match them by title and duration to his YouTube uploads. Playlist access depends on the Spotify app’s authorization. Radio reads up to 200 Spotify playlist entries and queues up to 100 of The Zame’s tracks. Catalog responses are cached briefly, and a `429` suspends fresh Spotify requests until the supplied retry time. The private `/radio test` reports which catalog requests succeeded for the deployed app. [Personal Web API](https://developer.spotify.com/personal) · [Endpoint changes](https://developer.spotify.com/documentation/web-api/tutorials/february-2026-migration-guide) · [Quotas and rate limits](https://developer.spotify.com/documentation/web-api/concepts/quota-modes)

The radio catalog uses Spotify’s official attribution icon and links each artist, release, and track back to Spotify. The voice player opens audio on the Droplet as tracks play. [Client Credentials](https://developer.spotify.com/documentation/web-api/tutorials/client-credentials-flow) · [Spotify branding](https://developer.spotify.com/documentation/design) · [Spotify Developer Policy](https://developer.spotify.com/policy)

## Voice player

Use an always-on Debian or Ubuntu host that can reach the Worker and YouTube over HTTPS and Discord’s voice servers over UDP. Run `voice-player/install.sh` as root with the tested commit’s full SHA. The installer uses a dedicated system account, checks whether the host can open YouTube audio, and prints the public key for `RADIO_VOICE_PUBLIC_KEY`. Add that value as a plain-text setting on the Worker. The corresponding private key stays on the voice host. The Discord bot token stays on Cloudflare, where the existing Gateway connection requests the voice session.

Pass `--lavalink` after the commit SHA to install Lavalink and the `youtube-source` plugin on the same host. Lavalink listens on loopback. RotoDex uses it to open the audio for matched YouTube uploads. The existing Spotify catalog lookup stays on Cloudflare, and RotoDex still handles the Discord voice connection. The installer tests whether the host can decode audio through Lavalink before the Discord playback test. [YouTube source plugin](https://github.com/lavalink-devs/youtube-source#plugin)

Join a voice channel in the Discord server, then run `/play track:test` to hear a four-second test tone. `/radio play`, `/play`, and the radio’s Play button use the requester’s voice channel. Start playback from inside voice. The Discord bot needs **Connect** and **Speak** access to that voice channel. The player handles one active voice channel. Now Playing shows the track, artwork, requester, voice channel, and upcoming track count. Its labeled buttons sit inside the card. The `/radio status` card also has a Play button when the player is ready. Repeat Queue is highlighted while enabled. `/radio stop` also ends playback.

`/play track:<link>` accepts a public YouTube, YouTube Music, or Spotify track or playlist link. Spotify links use the available track information to match a YouTube upload. Use `/radio status` to see playback status.

## Game soundtracks

Upload each game’s folder directly into `/var/lib/rotodex-voice/audio/` on the voice host. For example, put `01 - Title Screen.mp3` in `/var/lib/rotodex-voice/audio/Pokémon Emerald/`. Disc subfolders work too. The `rotodex-voice` service account needs read access to the files and access through their parent folders.

- The game picker shows game titles for recognized soundtrack folders and uses the folder name for other uploads. Pokémon Legends: Z-A plays the main soundtrack first, followed by Mega Dimension. Track names omit the extension and leading track number. Now Playing uses the matching Super Music Collection cover when available, game box art for other recognized games, and the Pocket Monsters Original Soundtrack Best cover for Anime Sound folders.
- `/radio play` and the card’s Play button shuffle all installed audio, including files directly inside `audio/`.
- `/radio play game:<game>` plays the soundtrack from the beginning. The track picker shows songs from the selected game.
- `/radio play game:<game> track:<song>` plays from that track through the end of the soundtrack. Leave `game` blank to search across all soundtracks.

The player sorts numbered disc folders and filenames in sequence. A selected soundtrack plays through its last track, and new requests can join a queue of any length. Repeat Queue cycles the active queue, and Shuffle changes the order of upcoming tracks. The bot leaves after five minutes with no playback or five minutes with no human listeners.

## Website dashboard

Open `/radio/` and sign in with Discord. Use **Music** to play a YouTube or Spotify link, just like `/play`. **Radio** shows game covers in order of the games’ first releases, with Pokémon Masters EX and the Anime Sound Collection as the last two stations. Choose a game to browse its songs or use **Full** to shuffle the entire library. Scroll to load more songs or upcoming tracks. Either tab can start playback directly in your Discord voice channel. Sessions started from the website display playback updates there and stay silent in Discord chat.

Both tabs use the same voice session. **Play soundtrack** starts the album in order, **Full** starts a shuffled queue, and **Play** on a song plays it by itself. Each selection replaces the current queue. **+ Queue** adds one soundtrack song at the end, and **Play next** puts it first in the queue. Music links can add tracks too. **Clear queue** removes upcoming tracks and lets the current song finish. **Previous** restarts the current track, or returns to the last track if pressed in the first three seconds and one has already played in this queue. Listeners in the bot’s channel can use the playback controls and move upcoming tracks. A seek changes what everyone in voice hears. The dashboard uses the voice player’s reported position and shows **Seeking…** until the player applies the change.

Enable **Sign in with Discord** in the existing Discord application by registering the Worker’s dashboard callback as an OAuth redirect. For the production Worker, use `https://rotodex.aokikoto.workers.dev/api/radio/dashboard/callback`. Set `DISCORD_CLIENT_SECRET` as a Worker secret and use `DISCORD_APPLICATION_ID` or `DISCORD_CLIENT_ID` for the application’s client ID. The dashboard uses the Discord `identify` scope and checks live voice membership through the existing gateway.

Deploy the Worker and install the voice player from the same release. The newer voice player provides soundtrack and queue results, playback position, seeking, and queue movement. The voice update restarts the player, so apply it while the radio is idle.
