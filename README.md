# RotoDex

RotoDex is a Pokémon encyclopedia and Discord bot for the main-series games, including remakes and DLC. Search game data on the website or open the same maps, location guides, and trainer battles in Discord.

[Open RotoDex](https://rotodex.aokikoto.workers.dev/) · [Build a team](https://rotodex.aokikoto.workers.dev/team.html) · [Join the support server](https://discord.gg/y9h6MUk)

## Using RotoDex

On the website, search by Pokémon name or National Pokédex number, browse the encyclopedia by category, or plan a six-Pokémon team. Location pages show available game-specific maps, wild encounters, and guides.

| Discord command | What it shows |
| --- | --- |
| `/pokemon name:rotom` | A Pokémon's types, abilities, base stats, and evolution tree |
| `/map game:emerald name:mauville-city` | In-game maps for a location, with **Choose a map** menus to jump to a floor or map by name |
| `/trainer game:emerald name:may` | Documented battles, teams, and moves, with battle and starter filters when available |
| `/location pokemon:sandile game:black` | Recorded wild encounters by area, method, level, and conditions |
| `/search query:thunder stone` | Matching entries across the encyclopedia |
| `/team` | A link to the web team builder |

## Coverage

Coverage is in progress across generations. Maps are tracked by release and location. The map audit counts detailed layouts, region-map locators, and missing images. The trainer audit tracks verified encounters and unresolved archive records. Both audits retain open gaps for individual versions, interiors, floors, special areas, and DLC.

[Map and location coverage](https://github.com/Aokikoto/RotoDex/blob/develop/docs/world-coverage.md) · [Trainer sources](https://github.com/Aokikoto/RotoDex/blob/develop/docs/modern-trainer-sources.md)

## Development

The default branch, `master`, preserves the original LuxiDex bot. The current RotoDex website and Discord application are maintained on `develop`, which Cloudflare Workers uses for production builds.

Use Node.js 22 or newer and run these commands from a local clone.

```sh
git switch develop
npm test
npm run dev
```

Run the coverage audits from the same branch.

```sh
node scripts/audit-map-coverage.mjs --regions
node scripts/audit-trainer-coverage.mjs
```

[Active development branch](https://github.com/Aokikoto/RotoDex/tree/develop) · [Setup and deployment](https://github.com/Aokikoto/RotoDex/blob/develop/README.md) · [Product scope](https://github.com/Aokikoto/RotoDex/blob/develop/docs/product-scope.md)

## Data and credits

The original LuxiDex contributors are WispySkies02 and NooblysVR. PokéAPI provides core encyclopedia data. Bulbapedia and Serebii Pokéarth are references for game-specific research. Map images retain their individual Bulbagarden Archives source and contributor credits.

RotoDex is an unofficial fan project. Pokémon names, trademarks, and game artwork belong to their respective rights holders.

[PokéAPI](https://pokeapi.co/) · [Bulbapedia](https://bulbapedia.bulbagarden.net/) · [Bulbagarden Archives](https://archives.bulbagarden.net/) · [Serebii Pokéarth](https://www.serebii.net/pokearth/)
