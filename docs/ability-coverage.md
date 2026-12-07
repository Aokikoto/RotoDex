# Ability and autocomplete coverage

`/ability` shows English game descriptions from PokéAPI. Battle effects apply available historical entries. Field effects are summarized by game from the individual Bulbapedia articles. Some changes and edge cases still need records. [PokéAPI abilities](https://pokeapi.co/docs/v2#abilities) · [Bulbapedia field effects](https://bulbapedia.bulbagarden.net/wiki/Category:Abilities_with_field_effects) · [Intimidate](https://bulbapedia.bulbagarden.net/wiki/Intimidate_(Ability))

Regular and Hidden Ability dropdowns use the game’s documented Pokémon roster and the historical Ability slots. The published snapshot includes 306 abilities across 15 main-series version groups with active Abilities. Learnset presence supplies roster evidence, so this view includes recorded compatible forms and is partial for expansions and special distributions. [Pinned PokéAPI tables](https://github.com/PokeAPI/pokeapi/tree/5787c890a4d0650e4c624bf1d17e5e7286b4500c/data/v2/csv)

Regenerate the Discord autocomplete and Ability holder assets with `python scripts/import-discord-catalog.py /tmp/rotodex-discord-catalog`. The Worker verifies global command settings when the slash-command schema changes. The manual registration script remains available.
