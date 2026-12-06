# Modern encounter locations

The shared encounter archive supplies documented locations for Brilliant Diamond/Shining Pearl, Legends: Arceus, Scarlet/Violet, and Legends: Z-A. It also covers The Teal Mask, The Indigo Disk and Mega Dimension. The website and Discord's `/pokemon`, `/location` and `/encounters` use the same records.

| Game bundle | Sources and methods |
| --- | --- |
| Brilliant Diamond/Shining Pearl | [Sinnoh area encounters](https://www.serebii.net/pokearth/sinnoh/), [gifts](https://www.serebii.net/brilliantdiamondshiningpearl/gift.shtml), [NPC trades](https://www.serebii.net/brilliantdiamondshiningpearl/ingametrades.shtml), [legendary encounters](https://www.serebii.net/brilliantdiamondshiningpearl/legendary.shtml), and [Ramanas Park](https://www.serebii.net/brilliantdiamondshiningpearl/ramanaspark.shtml) |
| Legends: Arceus | [Hisui area encounters](https://www.serebii.net/pokearth/hisui/), [space-time distortions](https://www.serebii.net/legendsarceus/space-timedistortions.shtml), [mass outbreaks](https://www.serebii.net/legendsarceus/massoutbreaks.shtml), and [massive mass outbreaks](https://www.serebii.net/legendsarceus/massivemassoutbreaks.shtml) |
| Scarlet/Violet | [Paldea](https://www.serebii.net/pokearth/paldea/), [Kitakami](https://www.serebii.net/pokearth/kitakami/), [Terarium](https://www.serebii.net/pokearth/terarium/), [Tera raids](https://www.serebii.net/scarletviolet/teraraidbattles.shtml), [recurring mass outbreaks](https://www.serebii.net/scarletviolet/massoutbreaks.shtml), [NPC trades](https://www.serebii.net/scarletviolet/ingametrades.shtml), and [gifts and starters](https://www.serebii.net/scarletviolet/giftpokemon.shtml) |
| Legends: Z-A | [Lumiose City](https://www.serebii.net/pokearth/lumiosecity/), [Hyperspace Wild Zones](https://www.serebii.net/legendsz-a/hyperspacelumiose.shtml), [gifts](https://www.serebii.net/legendsz-a/giftpokemon.shtml), [legendary encounters](https://www.serebii.net/legendsz-a/legendary.shtml), and [NPC trades](https://bulbapedia.bulbagarden.net/wiki/List_of_in-game_trade_Pok%C3%A9mon_in_Pok%C3%A9mon_Legends%3A_Z-A) |

Each row retains its source URL, edition, encounter method, documented levels and conditions. A missing probability means the source did not supply an applicable area-wide rate. The import includes permanent encounters and selected unlockable encounters. Time-limited distributions, some rare spawns and form-specific details still require reconciliation. Missing records describe a coverage gap.

## Refresh the archive

Run from the repository root in a Python environment with `lxml` installed. Use a new cache directory to refresh the upstream snapshots. Keep the generated encounter data and leave downloaded pages out of Git.

```sh
python scripts/fetch-modern-encounters.py /tmp/rotodex-encounter-sources
python scripts/import-modern-encounters.py /tmp/rotodex-encounter-sources
npm test
```

Review the edition, species and area counts printed by the importer before committing `src/modern-encounter-data.js`. Verify any changed or removed records against the original source pages. The production Worker uses the bundled archive alongside PokéAPI.
