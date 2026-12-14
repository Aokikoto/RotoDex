# RotoDex 3.0 — Project Rebirth

Pokémon knowledge, electrified. An unofficial Pokémon information website and Discord slash-command application, evolved from LuxiDex.

## First milestone

- Shared main-series Pokémon lookup via PokéAPI, cached at Cloudflare's edge.
- Web search by Pokémon name or ID, artwork, types, abilities, stats, size and branching evolutions.
- Discord `/pokemon name:rotom` opens Stats, Locations and Evolutions views in one dropdown. The card uses Pokémon HOME artwork from PokéAPI when available.
- No moderation commands, bundled dataset or always-running bot process.
- PokeMMO is explicitly deferred until approved data sources are understood.

## Local development

Install Node.js 22 or newer. Run `npm test` for dependency-free mocked unit tests. Run `npm run dev` for local Workers development (Wrangler is downloaded by npx). Open the local address Wrangler prints.

## Deploy (Cloudflare Workers)

1. Create a Cloudflare account, then run `npx wrangler@4 login` locally and `npm run deploy` from this branch. Alternatively connect GitHub to Workers Builds, choose develop, set deploy command to `npx wrangler@4 deploy` and use the repository root.
2. In Discord Developer Portal > your existing RotoDex application > General Information, copy the Public Key. Set it on the Worker with `npx wrangler@4 secret put DISCORD_PUBLIC_KEY` or the dashboard. The key is public, but using a binding avoids hardcoding application configuration.
3. Set the Discord Interactions Endpoint URL to the deployed Worker URL plus `/discord/interactions`. Discord will send a signed PING to validate the endpoint.
4. Set `DISCORD_BOT_TOKEN` in your local environment and optionally set `DISCORD_APPLICATION_ID` to confirm the target app. Run `npm run register:commands`. The script enables Guild Install and User Install and registers every slash command globally. It verifies the deployed contexts after registration. Node.js can load an ignored local .env file with `node --env-file=.env scripts/register.mjs`.
5. Use the application’s **Add App** menu in Discord to add RotoDex to your apps or to a server. Test `/pokemon name:rotom` in a server, a bot DM, and a private channel. Global commands may take time to propagate.

Never commit or send your Discord bot token in chat. The deployed Worker does not require the bot token; registration does. HTTP interactions do not provide persistent Gateway presence or legacy prefix commands. The bot may appear offline while slash commands work. Free hosting is subject to Cloudflare limits; deployment is not automatic until connected. 

RotoDex Radio’s Spotify setup and Discord commands are documented in the [radio guide](docs/rotodex-radio.md).

## Structure

- src/pokeapi.js — data retrieval, normalization and evolution handling
- src/discord.js — slash command schema, signature verification, response formatting
- src/worker.js — HTTP routing
- public/ — website
- scripts/register.mjs — command registration
- test/ — unit tests

Original code and bundled data remain preserved on legacy/luxidex-2.0 and master. The develop branch removes these from its current tree; historical Git objects remain in the repository.

## Roadmap

Game-specific learnsets and encounters, moves, items, abilities, generation-specific data, type and stat calculators, team builder, improved name aliases and form search. PokeMMO on hold.

Data: https://pokeapi.co/ (cache requests, per fair-use policy). Pokémon artwork, names and trademarks belong to their respective owners. This fan project is not affiliated with Nintendo, Game Freak, Creatures or The Pokémon Company. Check relevant asset and branding permissions before public distribution.

## Locations & events
In Discord `/pokemon`, **Locations** opens on the first game bundle with recorded areas for that Pokémon. The dropdown shows only bundles with records and displays one bundle at a time. The full edition names appear beside square badges, including for DLC records. The Discord application owns the badges and can display them in servers and private channels. **LA** means Legends: Arceus and **ZA** means Legends: Z-A.

First-partner encounters appear as **Starter**. **Gift** and **Gift Egg** identify other handouts. Guaranteed handouts show their recorded levels and requirements without a percentage. [First-partner reference](https://bulbapedia.bulbagarden.net/wiki/First_partner_Pok%C3%A9mon)

The website, `/location` and `/encounters` use PokéAPI and the shared modern encounter archive, with game, method, level, chance and condition filters. The archive covers documented encounters in Brilliant Diamond/Shining Pearl, Legends: Arceus, Scarlet/Violet and Legends: Z-A, including DLC. [Modern encounter sources and coverage](docs/modern-encounter-sources.md)

`/events pokemon:mew` shows the Scarlet/Violet Mystery Gift’s end date, level, ability, starting moves, base stats, and which traits vary between recipients. The historical event archive currently covers this gift and the associated Mewtwo Tera Raid. [Mew distribution](https://bulbapedia.bulbagarden.net/wiki/List_of_event_Pok%C3%A9mon_distributions_in_Pok%C3%A9mon_Scarlet_and_Violet#My_very_own_Mew) · [Scarlet/Violet base stats](https://www.serebii.net/pokedex-sv/mew/)
## Future RotoDex Maps
Encounter records retain the PokéAPI location-area ID for future joins to game-specific map coordinates. Plan: original or permission-cleared regional maps, SVG overlays or image-coordinate pins, region and game selection, clickable routes, encounter filtering, later dungeon layers. Coordinates and artwork are not supplied by PokéAPI. PokeMMO remains deferred.

## Universal encyclopedia
The category catalog covers named and ID-based PokéAPI resources; cross-category search matches upstream slugs (English names/partial names), with ID-only resources browsable by category. /api/search?q=thunder, /api/browse?category=machine, /api/resource?category=move&key=earthquake. Discord /search and /lookup cover all supported categories; shortcut commands cover common resources. In `/tm`, select a game bundle first, then choose a TM, HM, or TR by its number or move name. In `/evolution`, autocomplete matches Pokémon names to the chain IDs. The initial character directory is curated from official sources, not PokéAPI and not complete. Search reports unavailable upstream lists. Full resource fields are expandable, and related resources link to their records. No PokeMMO, TCG, or comprehensive trainer/quest dataset yet. Register commands after deployment.

## Encyclopedia presentation
Readable entry summaries replace the default raw API tree; full technical data is optional. Mauville City is the first curated guide, with a schematic of connecting routes and source link to reference screenshots and detailed maps. Other locations have upstream information only until curated. No third-party map images are bundled yet.

## Location guide and item presentation
Mauville City now has selected, original game-specific highlights, floor navigation, item and shop lists, and example trainer teams with PokéAPI sprites. Sources: Serebii Pokéarth and Bulbapedia (linked in guide). Third-party map images remain external links pending rights clearance. TM/HM/TR discs are original CSS icons colored by the move type in each game; unknown types are gray. Machine records are limited to 20 per item. No comprehensive location coverage claimed.

In Discord, `/item name:thunder-stone` opens **Details** with the latest recorded English bag description and a verified newer-game sprite when available. **Where to Obtain** uses the same main-series game bundles as `/map` and shows documented locations, shops, rewards, and edition or expansion requirements when the source specifies them. [Item sources and coverage](docs/item-coverage.md)

In `/berry`, select a game bundle and a Berry. The card shows the in-game description, battle and field effects, and recorded planting information. Use **Where to Obtain** for acquisition and **Contest Use** for documented Pokéblock or Poffin recipes. [Berry sources and coverage](docs/berry-coverage.md)

`/nature name:adamant` shows the stat modifiers and flavor preferences first. The optional game picker covers ways to obtain the Nature, matching Mints, and effects such as Toxel’s evolution and Emerald’s Battle Palace. [Nature mechanics](https://bulbapedia.bulbagarden.net/wiki/Nature) · [Mint sources](https://bulbapedia.bulbagarden.net/wiki/Mint) · [Serebii ItemDex](https://www.serebii.net/itemdex/)

`/type name:fairy` shows offensive and defensive matchups for the selected game bundle. Switch to **Pokémon** for recorded game-compatible species and forms, or **Moves** to browse by Physical, Special, or Status. [Type data and coverage](docs/type-coverage.md)

In `/evolution`, choose a Pokémon to see its family, a game-bundle picker, and each recorded evolution’s requirements and artwork on one card. [Evolution sources and coverage](docs/evolution-coverage.md)

`/breeding name:dragon` shows compatible pairs, where to breed, how to hatch Eggs, and which traits can pass down in the selected game. Switch to **Pokémon in This Group** for the roster and each species’ Egg Groups. [Breeding sources and coverage](docs/breeding-coverage.md)

`/form name:rotom-wash` shows a Pokémon form’s typing, base stats, Pokédex entries, artwork, and documented acquisition methods. Choose a game bundle directly on the card. [Form sources and coverage](docs/form-coverage.md)

In `/move name:thunderbolt`, choose a game bundle for its in-game description, then select **Who Can Learn It** or **TM Locations** to see recorded learnsets or machine locations. [Move sources and coverage](docs/move-coverage.md)

Typing in a slash-command field suggests matching resources, including item and move names, Pokédex numbers, and TMs by number or move. In `/ability name:intimidate`, choose a game bundle to see its in-game description, battle and field effects, and Pokémon that have it as a regular or Hidden Ability. [Ability and autocomplete sources](docs/ability-coverage.md)

`/item name:pokegear` covers Pokégear cards, phone contacts, radio schedules, and HGSS Gym Leader number registration and rematch call times. [Pokégear guide and sources](docs/pokegear.md)

## Battle records and machine sprites
Selected Mauville ORAS Wattson and Wally and RSE Wally records include moves, abilities, items, types, levels and rewards in the website. References remain credited below the relevant content. TM sprites and available HM sprites use PokéAPI's actual type-specific images; unsupported machine images use an explicitly colored or neutral fallback. Historical types may differ in generic API machine results. Scope is video games only; no anime or manga. Embedded map images still need asset rights clearance. Other location guides and trainer records remain incomplete.

## Product scope and team builder
See [product requirements](docs/product-scope.md). The on-site `/team.html` planner supports six slots, Pokémon art, game-version learnset filtering, abilities, held item/nature text, levels, type distribution and local persistence with text export. It is not a legality checker. Map/image asset reuse must be reviewed individually; no external redirect is required for supported data.

## No outbound encyclopedia navigation
Gameplay and map information must be shown on-site. Removed external guide, map, battle, event and raw-source navigation from the website; non-clickable credits remain. Provenance URLs are preserved in source records for verification. In-game map artwork remains unavailable until appropriately sourced. See product requirements for licensing constraints.

## In-game map gallery

In Discord, choose a game bundle and location in `/map`. Documented version-exclusive locations include the edition in the location choice, such as **Team Aqua Hideout (Sapphire)**. Select a floor or map from **Choose a map** when the location has multiple images. Shared layouts appear separately in every game bundle they support, and expansion names appear in the map embed.

`/region name:hoenn` opens a region overview with its generations, games, professors, starters, Champions, and regional villains. Choose a game bundle and, where applicable, a release to see its original launch dates, platform, map, box art, and game-specific Gym, League, or Frontier roster. Expansion areas such as Kitakami and the Terarium have their own entries. [Regional reference](https://bulbapedia.bulbagarden.net/wiki/Region) · [Release dates](https://bulbapedia.bulbagarden.net/wiki/List_of_games_by_release_date)

All Discord slash commands with a game option use the same bundles. In `/encounters`, select an area and use **Choose an encounter type** to browse the recorded methods. One encounter card lists the Pokémon with their sprites, editions, levels, combined encounter rates, and conditions. Discord and the website combine compatible slots for the same Pokémon, area, edition, and encounter method. Schedules with identical rates and levels share a row. Where the data includes each edition, the card identifies encounters recorded in just one edition for the selected method.

Hoenn Sounds plays on Wednesdays and Sinnoh Sounds plays on Thursdays. Documented swarm encounters have their own method selection. [Serebii's radio schedule](https://www.serebii.net/heartgoldsoulsilver/hoennsinnoh.shtml) · [Bulbapedia's outbreak reference](https://bulbapedia.bulbagarden.net/wiki/Mass_outbreak)

Mauville City now includes two Emerald maps and one ORAS ground-floor map, with version labels, inline viewing, zoom, and non-clickable credits. Selected assets are referenced remotely from Bulbagarden Archives and are not licensed by the archive's fair-use claim. See public/map-assets.js for provenance. Additional maps remain incomplete.

## Universal location rendering
Location/area pages use the same live encounter component across the PokéAPI catalog, with area/game/method filters, rates, levels, conditions and sprites. The map registry accepts arbitrary location keys, with verified archive image references for Pallet Town, Goldenrod City and Hoenn Route 110 added. Empty data sections and unintegrated map galleries are not rendered; failed image cards are hidden. Guide data is indexed by location slug. Additional maps, trainer, shop and item records still require sourcing. World atlas opens the region directory, not a geographic map.

## Shared Discord experience
Commands /map, /place, /encounters, /trainer and /team use the same registry and encounter data as the website. Maps render inline; trainer teams include recorded moves, abilities and items; encounter pages show methods, levels and rates. /team opens the first-party team builder (editing is web-only for now). Use the page or battle dropdown to navigate long result sets. Register the new slash commands after deployment. A persistent green online status needs a Gateway connection; the current HTTP architecture can answer commands without it. No third-party gameplay navigation in bot responses.


## Expanded trainer archive (Generations I–V)
The Discord trainer command also indexes normalized battle facts from the ROM-derived [Scotts-Thoughts/pokemon-data trainer snapshot](https://github.com/Scotts-Thoughts/pokemon-data/tree/96107bb60fc031b699602483ce67fe201443af1d/trainers). This includes ordinary trainer and evil-team records, gym leaders, league opponents, rematches, selected special opponents, PWT pools, and non-estimated challenge-specific variants. Original curated starter-aware Emerald rival records remain in place. The upstream snapshot includes unused ROM slots, uncertain location mappings and combined-version tables. Results are archive records, not proof of an encounter in a particular version. PWT name-to-roster matches are provisional and represent pools, not guaranteed teams. Gen V base-money bytes are intentionally not displayed as actual rewards. Missing fields are not inferred. This is not a complete facility, modern-generation, sprite, or in-game location guide database. Source and artwork rights must be reviewed before redistribution.


## Modern trainer archive

`/trainer name:may` opens a trainer card with game bundles and named battles for that trainer. The starter picker appears when different documented teams depend on the player’s starter. The archive includes story, route, rematch, tournament and selected facility battles across the main-series releases and DLC. [Trainer coverage and sources](docs/trainer-coverage.md)
English version-specific factual trainer exports from [PokeFeur](https://github.com/JonatanUHC/PokeFeur/tree/012259145f9f29fb33d64ecc218dff1c966bb1fd/vanilla_exports) add X/Y, ORAS, SM/USUM, Sword/Shield and Scarlet/Violet parties, including ordinary trainers. Curated records take precedence on matching teams. Archive slots may include unused encounters, allied parties and learnset-derived moves; unnamed/debug slots are excluded, and unverified locations are explicitly marked. Some Scarlet/Violet entries use class/region labels instead of actual personal names. The BDSP files were not imported because their metadata identifies a mod-derived source. Alola grand-trial locations and selected rematches are cross-checked against Serebii and Bulbapedia. Review upstream and artwork rights before redistribution. This is not a complete playable encounter index.
