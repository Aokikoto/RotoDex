# Geographic coverage

The canonical directory contains 1,086 source locations (excluding Orre) and stores English/Japanese names on the same ID. The original Kanto releases share a verified core geography list, not encounter tables. The encounter summary covers 2,291 game/place pairs across 39 versions, derived from 117,398 rows. It gives observed min/max levels, not encounter probabilities. Missing records do not mean a Pokémon or location is absent. Generation-level game indices are retained as evidence for future research, never automatically treated as exact version presence. 

`/api/world` provides the shared directory; game filtering uses documented membership. Additional version membership, complete location lists, trainers, items, shops, maps, story guides, and special encounters remain incomplete. No third-party unlicensed guide archive was imported. Source: PokéAPI revision 5787c890a4d0650e4c624bf1d17e5e7286b4500c; license notice in docs/licenses/PokeAPI.md. Pokémon names, game assets and trademarks retain their respective rights.

## Map coverage handoff

The map registry now includes 515 catalogue assets: six previously curated maps, 162 initial expanded entries, and 347 classic-game entries (201 Gold/Silver/Crystal and 146 FireRed/LeafGreen). The latter include numbered routes, towns, individual floors, and version or story-state variants. The original international Kanto numbered routes and the Ruby/Sapphire/Emerald Hoenn numbered routes are represented, with game-specific variants and selected floor, cave, and underwater layouts. This is not full location coverage. The underlying directory is also incomplete.

- `public/expanded-map-assets.js`: imported catalogue entries, explicit version membership, canonical location keys, source links, deterministic file paths.
- `public/classic-map-assets.js`: additional GSC/FRLG maps from the corresponding paginated Archives categories; canonical keys and exact version membership checked, image HTTP availability pending.
- `public/map-assets.js`: shared registry; individual game IDs or existing version groups may be queried.
- `node scripts/audit-map-coverage.mjs --json`: lists known game/location pairs with missing maps. Strict mode fails until the independent location inventory is complete.
- `node scripts/discover-map-catalogue.mjs`: paginates the Archives map categories and retrieves file metadata into a candidate JSON file for review. This discovery script has not been run successfully in the current network-restricted environment. Test it from an authorized network-enabled environment; respect site policies, do not bypass access limits.

Sources: https://archives.bulbagarden.net/wiki/Category:Maps_by_game and https://archives.bulbagarden.net/wiki/Category:Annotated_maps_by_game. Candidate files must be individually mapped to precise game/version, location, floor, and conditional layout. Exclude unused maps, region locator graphics mistakenly presented as full layouts, and unrelated previews. Resolve Japanese releases, DLC, and newer games explicitly. Do not infer version membership from generation alone. Confirm actual image URLs, preserve credits and rights information, and review reuse permissions before bulk publishing. Source catalogue presence and URL hash tests are not live image availability tests.

Completion requires an independently reconciled version-specific location and subarea inventory, at least one actual usable layout per accessible location and each distinct floor/variant, source metadata, and successful Discord and website image/pagination tests. Missing source imagery is a documented blocker rather than an excuse to invent a map.
