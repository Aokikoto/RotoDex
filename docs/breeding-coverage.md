# Discord breeding coverage

`/breeding` uses the English Egg Group names, including Field, Grass, Human-Like, Amorphous, and Undiscovered. PokéAPI identifiers such as `ground` and numeric Egg Group IDs also work. The card opens to **Breeding Guide** and uses the latest breeding-compatible bundle by default. [Egg Groups](https://bulbapedia.bulbagarden.net/wiki/Egg_Group)

The guide covers compatible pairs, Day Care and Nursery locations, Scarlet/Violet picnics, hatching, inheritance, and passing down Egg Moves. It includes Ditto’s compatibility rules, Nursery move transfer in Sword/Shield and BDSP, and Mirror Herb move transfer in Scarlet/Violet. [Breeding mechanics](https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9mon_breeding) · [Day Care](https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9mon_Day_Care) · [Nursery](https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9mon_Nursery) · [Scarlet/Violet breeding](https://www.serebii.net/scarletviolet/breeding.shtml)

The Pokémon list uses the pinned PokéAPI Egg Group tables and documented game compatibility from the type catalog. It lists each species once and shows both memberships when applicable. It includes supported transfers and expansion Pokémon. The game picker includes the 16 main-series bundles that support breeding. Historical rosters apply the Generation VIII changes documented for the Ralts, Trapinch, Hawlucha, Bergmite, and Noibat families. [Pinned PokéAPI tables](https://github.com/PokeAPI/pokeapi/tree/5787c890a4d0650e4c624bf1d17e5e7286b4500c/data/v2/csv) · [Historical Egg Groups](https://bulbapedia.bulbagarden.net/wiki/List_of_Pok%C3%A9mon_by_breeding_attributes)

After regenerating the type catalog, run `python scripts/import-breeding-catalog.py /tmp/rotodex-breeding-sources` with Python and curl.
