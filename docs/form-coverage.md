# Discord form coverage

`/form` accepts a Pokémon form name or form ID. Autocomplete suggests the base form and variants of Pokémon with multiple documented main-series forms. The game picker lists main-series bundles with documented compatibility for that form. The card uses the form’s sprite or official artwork and the selected generation’s type, stat, and ability records. Temporary forms such as Mega Evolution and Gigantamax are labeled on the card. [PokéAPI form data](https://pokeapi.co/docs/v2#pokemon-forms) · [Type catalog coverage](type-coverage.md)

The card prioritizes the selected editions’ form-specific Pokédex entries. It labels a species entry when that is the available record for an edition. The supplemental archive covers Rotom, Deoxys, Oricorio, Ogerpon, Vivillon, Zygarde, and Charizard. [Wash Rotom and its Pokédex entries](https://bulbapedia.bulbagarden.net/wiki/Rotom_(Pok%C3%A9mon)#Pok%C3%A9dex_entries)

**How to Get This Form** uses verified form change instructions, documented field encounters, and the matching edition’s evolution records where available. Art, entry, and acquisition coverage varies by form and release. [Rotom Catalog](https://bulbapedia.bulbagarden.net/wiki/Rotom_Catalog) · [Platinum’s Secret Key](https://www.serebii.net/platinum/rotom.shtml) · [Deoxys form changes](https://bulbapedia.bulbagarden.net/wiki/Deoxys_(Pok%C3%A9mon)#Form_data) · [Mega Evolution](https://bulbapedia.bulbagarden.net/wiki/Mega_Evolution) · [Gigantamax](https://bulbapedia.bulbagarden.net/wiki/Gigantamax) · [Evolution catalog coverage](evolution-coverage.md)

After regenerating the type catalog, run `python scripts/import-form-catalog.py /tmp/rotodex-form-sources` using Python with `lxml`, Node.js, and curl.
