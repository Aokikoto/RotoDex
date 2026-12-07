# Discord Berry coverage

`/berry` starts with a game bundle and suggests Berries with documented acquisition records in that bundle. **Details** shows English bag text, held or direct-use effects, and planting and harvest data where recorded. The catalog includes 128 Berries across 19 main-series game bundles, from the original Gold/Silver/Crystal Berries through Mega Dimension. [Berry mechanics by generation](https://bulbapedia.bulbagarden.net/wiki/Berry) · [Sitrus Berry](https://bulbapedia.bulbagarden.net/wiki/Sitrus_Berry) · [Omega Ruby/Alpha Sapphire planting](https://www.serebii.net/omegarubyalphasapphire/berries.shtml)

**Where to Obtain** identifies documented pickups, gifts, renewable sources, and edition or expansion restrictions. Dream World transfers are historical. Some sources and rare acquisition conditions still have gaps. [Gold Berry](https://bulbapedia.bulbagarden.net/wiki/Gold_Berry) · [Legends: Z-A items](https://www.serebii.net/legendsz-a/items.shtml)

**Contest Use** shows documented Pokéblock blending or Poffin cooking results and the corresponding contest conditions. Sample recipes use the stated blender speed or cooking time. Other uses, such as curry or donut recipes, appear under **Outside Battle**. [Pokéblocks](https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9block) · [Poffins](https://bulbapedia.bulbagarden.net/wiki/Poffin) · [Donuts](https://bulbapedia.bulbagarden.net/wiki/Donut)

Regenerate the catalog with `python scripts/import-berry-catalog.py /tmp/rotodex-berry` and `lxml` installed. The script caches main-series Berry pages and Serebii game tables. Battle and field effect summaries are maintained in `src/berry-effects.js`.
