# Geographic coverage

The canonical directory contains 1,121 source locations (excluding Orre) and stores English/Japanese names on the same ID. The original Kanto releases share a verified core geography list, not encounter tables. The encounter summary covers 2,291 game/place pairs across 39 versions, derived from 117,398 rows. It gives observed min/max levels, not encounter probabilities. Missing records do not mean a Pokémon or location is absent. Generation-level game indices are retained as evidence for future research, never automatically treated as exact version presence.

`/api/world` provides the shared directory; game filtering uses documented membership. Additional version membership, complete location lists, trainers, items, shops, maps, story guides, and special encounters remain incomplete. No third-party unlicensed guide archive was imported. Source: PokéAPI revision 5787c890a4d0650e4c624bf1d17e5e7286b4500c; license notice in docs/licenses/PokeAPI.md. Pokémon names, game assets and trademarks retain their respective rights.

## Map coverage handoff

The map registry now includes 2,644 catalogue assets: six previously curated maps, 162 initial expanded entries, 347 classic-game entries (201 Gold/Silver/Crystal and 146 FireRed/LeafGreen), 284 Diamond/Pearl/Platinum layouts, 248 HeartGold/SoulSilver layouts, 495 Black/White and Black 2/White 2 layouts, 494 additional layouts or regional overviews, 304 Game Boy and Game Boy Advance layouts, and 304 locator maps. The Gold/Silver/Crystal and FireRed/LeafGreen additions include numbered routes, towns, individual floors, and version or story-state variants. The original international Kanto numbered routes and the Ruby/Sapphire/Emerald Hoenn numbered routes are represented, with game-specific variants and selected floor, cave, and underwater layouts. This is not full location coverage. The underlying directory is also incomplete.

- `public/expanded-map-assets.js`: imported catalogue entries, explicit version membership, canonical location keys, source links, deterministic file paths.
- `public/classic-map-assets.js`: additional GSC/FRLG maps from the corresponding paginated Archives categories; canonical keys and exact version membership checked.
- `public/sinnoh-map-assets.js`: selected overworld layouts, interiors and floors, including the Distortion World, Iron Island, Canalave Library, Mt. Coronet and Victory Road. The distinct Platinum Route 224 layout and the Oak’s Letter event layout are unresolved.
- `public/hgss-map-assets.js`: Johto Routes 29–48 and Kanto Routes 1–22 and 24–28, with selected interiors, floors and special areas. Embedded Tower chambers retain their exact version membership. The Lake of Rage records distinguish low and high water.
- `public/unova-map-assets.js`: routes, towns, seasonal variants, rooms, and floors. The original and sequel Victory Roads have separate keys. Route 4, Reversal Mountain and selected Plasma Frigate rooms keep edition-specific layouts.
- `public/regional-map-assets.js`: Omega Ruby/Alpha Sapphire, X/Y and Alola layouts, the five Hisui field maps and Jubilife, and regional overviews for other releases. Regional overviews count only at their own keys.
- `public/game-boy-map-assets.js`: floor, room, route, and event layouts for the original Kanto games, Ruby/Sapphire/Emerald, and FireRed/LeafGreen. Japanese Red/Green use source-labelled Japanese layouts. Japanese Blue shares the map designs used in international Red/Blue. Cerulean Cave keeps the separate Japanese Red/Green, Japanese Blue and international Red/Blue, and Yellow layouts.
- `public/location-map-assets.js`: in-game locator maps for Alola, Galar and its DLC, Paldea and its DLC, Hisui, and the Lumiose wild zones. The gallery labels them as region-map views.
- `public/map-assets.js`: shared registry; individual game IDs or existing version groups may be queried.
- `node scripts/audit-map-coverage.mjs --json`: reports game-location pairs with a layout, a locator only, or no map image. Strict mode fails until the independent location inventory is complete.
- `node scripts/audit-map-coverage.mjs --regions` summarizes the same game-location pairs by region. It lists Sevii, Ultra Space, both Galar DLC areas, Kitakami, Blueberry Academy, and Hyperspace Lumiose separately. Orre is shown as awaiting catalogue coverage.
- `node scripts/discover-map-catalogue.mjs`: paginates the Archives map categories and retrieves file metadata into a candidate JSON file for review. The Diamond/Pearl/Platinum category returned 579 candidates on Node 24 with `--use-env-proxy` in the cloud environment. The HeartGold/SoulSilver category returned 537 candidates and the Unova category returned 820 candidates using the same command. Candidate discovery leaves files unmapped for review.

Sources: https://archives.bulbagarden.net/wiki/Category:Maps_by_game and https://archives.bulbagarden.net/wiki/Category:Annotated_maps_by_game. Candidate files must be individually mapped to precise game/version, location, floor, and conditional layout. Exclude unused maps, region locator graphics mistakenly presented as full layouts, and unrelated previews. Resolve Japanese releases, DLC, and newer games explicitly. Do not infer version membership from generation alone. Confirm actual image URLs, preserve credits and rights information, and review reuse permissions before bulk publishing. Live HTTP checks returned image signatures for all 2,644 registered URLs. Newly catalogued Sinnoh, HeartGold/SoulSilver, Unova and the later-region additions also matched the Archives API metadata. Signature checks establish availability at check time. They do not confirm rendering in a live Discord channel or certify complete in-game inventories.

Completion requires an independently reconciled version-specific location and subarea inventory, at least one actual usable layout per accessible location and each distinct floor/variant, source metadata, and successful Discord and website image/pagination tests. Locations with unavailable source imagery remain unresolved.


## Newer-game location inventories

The independent catalogue now includes named locations from Hisui, base Paldea, Kitakami, Blueberry Academy and its Terarium, and Lumiose’s 20 wild zones. Locations appear in the release where they are documented. Hyperspace Lumiose remains a separate Mega Dimension entry. These inventories still need floor, interior, and story-state coverage. Sources are retained for each group in `src/expanded-place-inventory.js`.

The modern Archives categories include images labelled “Map” that show a pin or area highlight on a region map. They establish geography but do not show the local layout. Those files can provide an in-game locator view while the strict audit keeps the detailed layout open. Named places that are absent from PokéAPI have a source-backed RotoDex lookup, so map and place links can open without an upstream location ID.


The gap review started from 1,122 documented game-location pairs without layouts. Source-verified layout additions have resolved 268 of those pairs. Of the remaining 854, 553 have locator images and 301 still have no map. The numbers describe the documented pairs. They leave overall inventory completeness, floors and version-dependent variants open.

Japanese Blue map compatibility is documented under [changes from Red and Green](https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9mon_Blue_Version_(Japanese)#Changes_from_Red_and_Green). The [Cerulean Cave comparison](https://bulbapedia.bulbagarden.net/wiki/Cerulean_Cave) documents its distinct designs. Galar and Paldea game maps were checked against the source file names and the release-specific location inventory. Scenic screenshots from Let's Go and Pokémon Brilliant Diamond/Shining Pearl remain outside the map registry where they only show a scene.


The Gold/Silver/Crystal additions cover Violet City, Viridian City, Victory Road, Whirl Islands and Crystal’s Kanto Power Plant. The Japanese Red/Green Routes 14 and 15 share one source image. Mistralton Cave’s third floor is listed under Guidance Chamber as well as its parent cave. Platinum includes its event layouts for Newmoon Island and Flower Paradise. Diamond/Pearl event availability and the remaining source gaps stay open.

Orre is outside the current list of supported releases. Its Colosseum and XD location inventory can be checked against [Serebii Pokéarth](https://serebii.net/pokearth/orre/).
