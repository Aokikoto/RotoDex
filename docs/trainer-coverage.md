# Trainer battle coverage

`/trainer` combines curated guides, game-data archives and a separate archive of documented battles. Location records cover all main-series bundles and each supported DLC. Exact game and DLC membership comes from the source sections and edition notes, with the existing cross-checked overrides for Unova and Galar.

Enter a trainer name and choose a game bundle. Autocomplete uses the character's usual title, and the battle header uses the title for the selected fight. The battle dropdown appears when there is more than one entry and identifies each fight by its location and stage. The starter dropdown appears when the selected lineup depends on the player's starter. Long lists have navigation entries inside the battle dropdown. Each Pokémon's moves appear on separate lines.

## Source inventory

| Scope | References |
| --- | --- |
| Kanto and Johto | [Kanto releases and Let's Go](https://www.serebii.net/pokearth/kanto/), [Johto and Generation II location links](https://www.serebii.net/pokearth/johto/) |
| Hoenn and Sinnoh | [Hoenn, including the Generation III area pages](https://www.serebii.net/pokearth/hoenn/), [Sinnoh, including the Generation IV area pages](https://www.serebii.net/pokearth/sinnoh/) |
| Unova, Kalos and Alola | [Unova](https://www.serebii.net/pokearth/unova/), [Kalos](https://www.serebii.net/pokearth/kalos/), [Alola](https://www.serebii.net/pokearth/alola/) |
| Galar and BDSP facilities | [Galar and its DLC](https://www.serebii.net/pokearth/galar/), [Galarian Star Tournament](https://www.serebii.net/swordshield/galarianstartournament.shtml), [BDSP Battle Tower](https://www.serebii.net/brilliantdiamondshiningpearl/battletower/) |
| Hisui | [Hisui](https://www.serebii.net/pokearth/hisui/), [training grounds](https://www.serebii.net/legendsarceus/ingobattles.shtml), [Path of Tenacity](https://www.serebii.net/legendsarceus/pathoftenacity.shtml), [Path of Solitude](https://www.serebii.net/legendsarceus/pathofsolitude.shtml) |
| Paldea, Kitakami and Blueberry Academy | [Paldea](https://www.serebii.net/pokearth/paldea/), [Kitakami](https://www.serebii.net/pokearth/kitakami/), [Terarium](https://www.serebii.net/pokearth/terarium/), [Academy Ace Tournament](https://www.serebii.net/scarletviolet/academyacetournament.shtml), [League Club trainers](https://bulbapedia.bulbagarden.net/wiki/League_Club_Room/Trainers) |
| Lumiose and Mega Dimension | [Lumiose area battles](https://www.serebii.net/pokearth/lumiosecity/), [Z-A Royale ranks and reward matches](https://www.serebii.net/legendsz-a/z-aroyale.shtml), [mission opponents](https://bulbapedia.bulbagarden.net/wiki/Mission_(Legends:_Z-A)/Trainers) |

BDSP Battle Tower results label alternative Singles teams and Doubles lineups as possible teams. A two-Pokémon Doubles entry describes one opponent's contribution. Paired lineups can be found by either trainer's name.

The Brilliant Diamond and Shining Pearl League results list the first battle, the Hall of Fame rematch, and the second rematch after winning the first rematch and catching Heatran. Cynthia's three Rank 9 Master Class Singles teams follow her League fights. [Pokémon League](https://www.serebii.net/brilliantdiamondshiningpearl/elitefour.shtml) · [Cynthia's Battle Tower teams](https://bulbapedia.bulbagarden.net/wiki/Cynthia#Master_Class_Single_Battles_(Rank_9))

Trainer-specific Pokémon sets from the Battle Subway, Battle Tree, Battle Agency and Galar Battle Tower appear as paginated rosters. Each set keeps its documented moves, held item, nature, ability and EVs when the source supplies them. Battle Agency levels vary by grade. The coverage audit counts these rosters separately from fixed encounters. [Battle Subway](https://www.serebii.net/blackwhite/subway/) · [B2W2 Battle Subway](https://www.serebii.net/black2white2/subway/) · [Battle Tree](https://www.serebii.net/sunmoon/battletree/) · [USUM Battle Tree and Agency](https://www.serebii.net/ultrasunultramoon/battle/) · [Galar Battle Tower](https://www.serebii.net/swordshield/battletower/)

The earlier catalogs distinguish Ruby/Sapphire's Level 50 and 100 modes, Emerald's Frontier progression, Diamond/Pearl's original Tower, and the later Sinnoh and Johto Frontier rosters. Battle Maison entries retain each release's opponent names and Normal or Super courses. [R/S Tower](https://bulbapedia.bulbagarden.net/wiki/List_of_Battle_Tower_Trainers_in_Pok%C3%A9mon_Ruby_and_Sapphire) · [Emerald Frontier](https://bulbapedia.bulbagarden.net/wiki/List_of_Battle_Frontier_Trainers_in_Generation_III) · [D/P Tower](https://bulbapedia.bulbagarden.net/wiki/List_of_Battle_Tower_Trainers_in_Pok%C3%A9mon_Diamond_and_Pearl) · [Gen IV Frontier](https://bulbapedia.bulbagarden.net/wiki/List_of_Battle_Frontier_Trainers_in_Generation_IV) · [Battle Maison](https://bulbapedia.bulbagarden.net/wiki/List_of_Battle_Maison_Trainers)

International Crystal uses shared level-room sets drawn independently of the opponent's name. The catalog preserves revision 1.1-only names and includes the sets' DVs and stat experience. FireRed/LeafGreen Trainer Tower's international courses preserve floor, mode and held items, with opponent levels determined by the player's party. Documented boss lineups for the Subway, Maison, Sinnoh Tower and Arcade are separate from selectable rosters. Darach and the Battle Tree Legends have documented set alternatives. [Crystal Tower data](https://github.com/pret/pokecrystal/tree/96e5274b540c3b7f82be6622c18b6c419ea81f72/data/battle_tower) · [Trainer Tower](https://bulbapedia.bulbagarden.net/wiki/Trainer_Tower) · [Subway bosses](https://bulbapedia.bulbagarden.net/wiki/Battle_Subway#Subway_Bosses) · [Battle Maison](https://bulbapedia.bulbagarden.net/wiki/Battle_Maison) · [Battle Tree](https://bulbapedia.bulbagarden.net/wiki/Battle_Tree)

The reference data stores each battle's provenance, party, levels and documented battle conditions. Where a reference identifies one earlier archive record, the command retains its battle ID and applies the verified encounter details. Existing curated and previously reconciled entries take precedence. The command exposes documented venue or mission information when a more precise location is unavailable.

Trainer battle cards and battle pages in `/place` show each party member’s typing for the selected game. The pinned PokéAPI species and form tables fill missing types and supply historical changes. A recorded Tera Type appears on its own line. [PokéAPI typing data](https://github.com/PokeAPI/pokeapi/tree/5787c890a4d0650e4c624bf1d17e5e7286b4500c/data/v2/csv)

HeartGold and SoulSilver Gym Leaders have one initial gym battle and one scheduled Fighting Dojo rematch per leader. The header shows the weekday and in-game Pokégear call window. Once booked, the leader waits at the dojo until the battle. Rematch labels include documented progression milestones, including Youngster Joey’s three upgraded teams and the Pokémon League’s upgrade after 16 badges. [Pokémon Database schedules](https://pokemondb.net/heartgold-soulsilver/gym-rematch) · [Serebii teams](https://www.serebii.net/heartgoldsoulsilver/gym-rematch.shtml) · [Bulbapedia call windows](https://bulbapedia.bulbagarden.net/wiki/Appendix:HeartGold_and_SoulSilver_walkthrough/Section_18#Calling_for_rematches) · [Pokégear progression](https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9gear)

Unnamed Scarlet/Violet archive slots recover the trainer's documented name and class only when the area and full party match uniquely in that edition. The original encounter IDs and game data remain linked to their source. [Paldea location tables](https://www.serebii.net/pokearth/paldea/)

The same reconciliation links 77 Teal Mask and 81 Indigo Disk party records per edition to named opponents. Raw area and trial labels resolve to published names when the edition, party and documented venue agree. Shared verified battles appear once with both edition badges, and distinct postgame or edition-specific teams remain selectable. [Kitakami](https://www.serebii.net/pokearth/kitakami/) · [Terarium](https://www.serebii.net/pokearth/terarium/) · [League Club Room](https://bulbapedia.bulbagarden.net/wiki/League_Club_Room/Trainers)

International Red and Blue and Japanese Red, Green and Blue each have 356 map or script-verified party and venue records. Yellow has 347, including four Jessie and James fights. These totals include alternative rival parties for the same encounter. Slots marked unused in the archive and absent from the reconciled inventory are excluded from ordinary battles. [Red and Blue game scripts](https://github.com/pret/pokered/tree/1982c0c7c5fee5ce28c6e3406cca1f4dc6b2b9c7) · [Japanese Red and Green](https://github.com/Narishma-gb/pokegreen/tree/953f41b34108621b2bf13c3b1e53abfc9c3e5aec) · [Japanese Blue](https://github.com/Narishma-gb/pokeblue/tree/69cd1814203dd24533c46af383d7cff5591aea90) · [Yellow game scripts](https://github.com/pret/pokeyellow/tree/b452f2ab07185075140061c5084ab866d5e4a794) · [Jessie and James battles](https://bulbapedia.bulbagarden.net/wiki/Jessie#In_the_core_series)

Blue’s nine FireRed/LeafGreen fights include all three starter branches. The early Route 22 fight is optional, and the mandatory return to Route 22 follows the Earth Badge. The FireRed scripts match the 27 party slots to the game’s locations and conditions. [FireRed trainer IDs](https://github.com/pret/pokefirered/blob/ce6406d8c2eaf46d543c8a2606de0c3cb1951982/include/constants/opponents.h) · [Blue’s battle tables](https://bulbapedia.bulbagarden.net/wiki/Blue_(game)/FireRed_and_LeafGreen) · [Serebii rival guide](https://www.serebii.net/fireredleafgreen/rival.shtml)

Published battle tables supply 224 party variants for Brendan, May, Wally, Barry and Cheren across the Hoenn, Sinnoh and Unova releases covered in `public/sourced-rival-battles.js`. The data includes moves, levels, abilities and held items, plus distinct story battles where the rival partners with the player. Pokéarth corroborates the species and levels of 183 variants. Rows with an exact party match link to both sources. [Brendan](https://bulbapedia.bulbagarden.net/wiki/Brendan_(game)) · [May](https://bulbapedia.bulbagarden.net/wiki/May_(game)) · [Wally](https://bulbapedia.bulbagarden.net/wiki/Wally) · [Barry](https://bulbapedia.bulbagarden.net/wiki/Barry_(game)) · [Cheren](https://bulbapedia.bulbagarden.net/wiki/Cheren)

The imported tables follow Bulbapedia where Pokéarth lists a different team. Examples include May and Brendan’s Emerald teams on Routes 110 and 119, Barry’s Roselia levels in the Brilliant Diamond and Shining Pearl Pastoria and Canalave battles, and Cheren’s elemental monkeys in the Black 2 and White 2 Memory Link encounter. Some partner and tournament parties appear only in the character tables. [Hoenn Route 110](https://www.serebii.net/pokearth/hoenn/3rd/route110.shtml) · [Hoenn Route 119](https://www.serebii.net/pokearth/hoenn/3rd/route119.shtml) · [Pastoria](https://www.serebii.net/pokearth/sinnoh/pastoriacity.shtml) · [Canalave](https://www.serebii.net/pokearth/sinnoh/canalavecity.shtml) · [Unova Route 5](https://www.serebii.net/pokearth/unova/route5.shtml)

Published character tables also supply 283 party variants for Silver, Bianca, Hugh, N, Calem, Serena, Hau, Gladion, and Trace. Silver has seven documented encounters in Gold, Silver, and Crystal and eight in HeartGold and SoulSilver, including the Dragon’s Den partnership. His Indigo Plateau rematch is available on Mondays and Wednesdays. Trace’s version-specific teams are selectable inside the battle dropdown. [Silver in Gold, Silver, and Crystal](https://bulbapedia.bulbagarden.net/wiki/Silver_(game)/Gold,_Silver,_and_Crystal) · [Silver in HeartGold and SoulSilver](https://www.serebii.net/heartgoldsoulsilver/rival.shtml) · [Character party tables](../public/sourced-rival-battles.js)

An additional 104 variants come from published profiles for Blue, Blaine, Agatha, Clair, Lance, Roxanne, Sidney, Phoebe, Tate & Liza, Diantha, Archie, and Maxie. Blue’s Yellow teams are identified by Eevee’s evolution in the battle dropdown. The Hoenn bosses follow the edition in which the player faces them. [Blue in Yellow](https://bulbapedia.bulbagarden.net/wiki/Blue_(game)/Yellow) · [Diantha](https://bulbapedia.bulbagarden.net/wiki/Diantha) · [Archie](https://bulbapedia.bulbagarden.net/wiki/Archie) · [Maxie](https://bulbapedia.bulbagarden.net/wiki/Maxie)

Shauna's X and Y battles in Aquacorde Town and on Route 19 each have three starter teams. Giovanni's published parties cover the Rocket Hideout, Silph Co., Viridian Gym, the Pokémon World Tournament, the Celebi event at Tohjo Falls and the version-specific Episode RR battles. The two Ilex Forest shrine events have different triggers. Event Celebi unlocks the Giovanni fight, and Pikachu-colored Pichu unlocks the Spiky-eared Pichu encounter. [Shauna](https://bulbapedia.bulbagarden.net/wiki/Shauna) · [Giovanni](https://bulbapedia.bulbagarden.net/wiki/Giovanni) · [Ilex Forest](https://bulbapedia.bulbagarden.net/wiki/Ilex_Forest)

The Johto executive profiles link Archer, Ariana, Petrel and Proton to the published counterparts in Gold, Silver and Crystal. Those cards use the original unnamed titles, including the Grunt in the Slowpoke Well. HeartGold and SoulSilver follow encounter order from the well and HQ through the Radio Tower. Archer’s Let’s Go sequence includes his hideout battle, the Silph Co. Multi Battle and the postgame rematch. The Multi Battle cards identify the Grunt’s Pokémon. The FireRed and LeafGreen Warehouse pair appears under Team Rocket Admin, with the possible identities noted on the cards. [Archer](https://bulbapedia.bulbagarden.net/wiki/Archer) · [Ariana](https://bulbapedia.bulbagarden.net/wiki/Ariana) · [Petrel](https://bulbapedia.bulbagarden.net/wiki/Petrel) · [Proton](https://bulbapedia.bulbagarden.net/wiki/Proton) · [Rocket Warehouse](https://bulbapedia.bulbagarden.net/wiki/Rocket_Warehouse)

Thirty published Hoenn admin battles establish the edition and story order for Courtney, Tabitha, Matt and Shelly across Ruby, Sapphire, Emerald, Omega Ruby and Alpha Sapphire. The cards include Shelly’s optional Emerald battle and the Delta Episode fights. The Emerald Mossdeep card shows both Maxie’s and Tabitha’s Pokémon from either lookup. [Courtney](https://bulbapedia.bulbagarden.net/wiki/Courtney) · [Tabitha](https://bulbapedia.bulbagarden.net/wiki/Tabitha) · [Matt](https://bulbapedia.bulbagarden.net/wiki/Matt_(Team_Aqua)) · [Shelly](https://bulbapedia.bulbagarden.net/wiki/Shelly) · [Delta Episode](https://www.serebii.net/omegarubyalphasapphire/deltaepisode.shtml)

Published location tables resolve 33 conflicting Pokéarth variants in Gold, Silver, Crystal, Emerald, X and Y. The corrected parties link to the existing encounter when the trainer, location, species and levels agree. The encounter keeps its recorded moves and stable ID. [Kanto Route 9](https://bulbapedia.bulbagarden.net/wiki/Kanto_Route_9#Trainers) · [Hoenn Route 119](https://bulbapedia.bulbagarden.net/wiki/Hoenn_Route_119#Trainers) · [Kalos Route 8](https://bulbapedia.bulbagarden.net/wiki/Kalos_Route_8#Trainers)

The Galactic profiles cover 32 story parties for Mars, Jupiter, Saturn and Cyrus in the Sinnoh releases and Episode RR. The Spear Pillar Multi Battle identifies which Pokémon belong to Mars and Jupiter. The BDSP Tower alternatives follow the story fights. Diamond and Pearl’s unrelated Pokémon Ranger Cyrus has his own lookup. [Mars](https://bulbapedia.bulbagarden.net/wiki/Mars) · [Jupiter](https://bulbapedia.bulbagarden.net/wiki/Jupiter) · [Saturn](https://bulbapedia.bulbagarden.net/wiki/Saturn) · [Cyrus](https://bulbapedia.bulbagarden.net/wiki/Cyrus)

An edition can have records even while some battles are missing. Japanese Kanto uses explicitly grouped source tables. Older combined-version archive slots, remaining battle facility pools, exact story or rematch unlocks, source discrepancies and unmapped venue details still require reconciliation. The strict audit continues to fail while every edition's independent inventory is incomplete.

## Refresh and audit

Run from the repository root in a Python environment with `lxml` installed. Use a fresh cache for new source snapshots.

```sh
python scripts/fetch-trainer-references.py /tmp/rotodex-trainer-references
python scripts/import-trainer-references.py /tmp/rotodex-trainer-references
node scripts/reconcile-paldea-trainers.mjs
python scripts/fetch-trainer-references.py --pools /tmp/rotodex-trainer-pools
python scripts/import-trainer-references.py --pools /tmp/rotodex-trainer-pools
node scripts/audit-trainer-coverage.mjs --json
node scripts/audit-trainer-embeds.mjs --json
npm test
```

The audit reports documented reference rows separately from game-data archive records. It also counts visible party variants and Pokémon slots with missing moves in each edition. Review per-edition changes and any parse issues before committing the generated data. A reference record can add a missing battle, verify an existing battle, or corroborate a curated record.

The embed audit enumerates each documented trainer lookup in every edition and renders each distinct card. Its detailed report includes the trainer, venue, party, moves, source, and open issues. Use a cache of Bulbapedia location pages to compare published species and levels with the cards. The comparison uses rows with documented edition membership. It records unreadable pages, unsupported rows, and unmatched parties for review. A matching party verifies the species and levels in that source row. A published citation alone records provenance, and completion also requires an independent encounter inventory for the edition.

```sh
python scripts/read-bulbapedia-trainer-inventory.py /path/to/cache/manifest.json /tmp/trainer-location-inventory.json
node scripts/audit-trainer-embeds.mjs --inventory /tmp/trainer-location-inventory.json --json
```

Refresh the Kanto script inventory using the pinned checkouts linked above.

```sh
node scripts/reconcile-kanto-trainers.mjs /path/to/pokered /path/to/pokeyellow /path/to/pokegreen /path/to/japanese-pokeblue
```
