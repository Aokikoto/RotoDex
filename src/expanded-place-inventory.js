const hisui = ('jubilife-village obsidian-fieldlands crimson-mirelands cobalt-coastlands coronet-highlands alabaster-icelands ancient-retreat ' +
  'diamond-settlement pearl-settlement aspiration-hill horseshoe-plains deertrack-path deertrack-heights obsidian-falls oreburrow-tunnel ' +
  'natures-pantry the-heartwood grandtree-arena grueling-grove hisui-lake-verity sandgem-flats tidewater-dam floaro-gardens ramanas-island ' +
  'windswept-run worn-bridge golden-lowlands hisui-solaceon-ruins gapejaw-bog sludge-mound scarlet-bog bolderoll-slope hisui-lake-valor ' +
  'cloudpool-ridge shrouded-ruins holm-of-trials droning-meadow cottonsedge-prairie brava-arena ursas-ring diamond-heath coastlands-camp ' +
  'crossing-slope ginkgo-landing deadwood-haunt hideaway-bay tombolo-walk veilstone-cape seagrass-haven firespit-island hisui-spring-path ' +
  'lunkers-lair islespy-shore windbreak-stand seaside-hollow hisui-turnback-cave castaway-shore sands-reach molten-arena aipom-hill ' +
  'bathers-lagoon tranquility-cove heavenward-lookout wayward-wood ancient-quarry celestica-trail lonely-spring fabled-spring bolderoll-ravine ' +
  'stonetooth-rows primeval-grotto clamberclaw-cliffs celestica-ruins moonview-arena cloudcap-pass hisui-wayward-cave temple-of-sinnoh ' +
  'sonorous-path sacred-plaza whiteout-valley crevasse-passage bonechill-wastes avaluggs-legacy glacier-terrace hisui-lake-acuity ' +
  'hisui-snowpoint-temple icebound-falls avalanche-slopes arenas-approach hearts-crag ice-column-chamber icepeak-cavern icepeak-arena ' +
  'snowfall-hot-spring heights-camp').split(' ');

const paldea = ('cabo-poco los-platos mesagoza cortondo alfornada pokemon-league artazon levincia zapapico cascarrafa porto-marinada medali ' +
  'montenevera paldea-south-province-area-one paldea-south-province-area-two paldea-south-province-area-three paldea-south-province-area-four ' +
  'paldea-south-province-area-five paldea-south-province-area-six south-paldean-sea poco-path inlet-grotto alfornada-cavern grasswither-shrine ' +
  'paldea-east-province-area-one paldea-east-province-area-two paldea-east-province-area-three east-paldean-sea tagtree-thicket schedar-squads-base ' +
  'navi-squads-base paldea-west-province-area-one paldea-west-province-area-two paldea-west-province-area-three asado-desert west-paldean-sea ' +
  'segin-squads-base icerend-shrine paldea-north-province-area-one paldea-north-province-area-two paldea-north-province-area-three casseroya-lake ' +
  'dalizapa-passage glaseado-mountain socarrat-trail groundblight-shrine firescourge-shrine north-paldean-sea ruchbah-squads-base caph-squads-base ' +
  'area-zero zero-gate zero-lab').split(' ');

const kitakami = ('mossui-town kitakami-hall kitakami-road apple-hills loyalty-plaza revelers-road mossfell-confluence fellhorn-gorge ' +
  'wistful-fields paradise-barrens kitakami-wilds timeless-woods chilling-waterhead oni-mountain onis-maw dreaded-den infernal-pass crystal-pool').split(' ');

const indigoDisk = ('blueberry-academy blueberry-cafeteria league-club-room terarium central-plaza savanna-plaza coastal-plaza canyon-plaza ' +
  'polar-plaza savanna-biome coastal-biome canyon-biome polar-biome chargestone-cavern torchlit-labyrinth area-zero-underdepths').split(' ');

const lumiose = ['lumiose-city', ...Array.from({length: 20}, (_, index) => 'legends-za-wild-zone-' + (index + 1))];

const orreShared=('orre outskirt-stand phenac-city phenac-stadium pyrite-town agate-village relic-cave relic-stone '+
  'mt-battle realgam-tower snagem-hideout orre-colosseum').split(' ');

export const expandedPlaceInventory = {
  // https://serebii.net/pokearth/orre/ and https://bulbapedia.bulbagarden.net/wiki/Orre
  colosseum:[...orreShared,'shadow-pokemon-lab','pyrite-bldg','pyrite-cave','pyrite-colosseum',
    'the-under','the-under-subway','under-colosseum','deep-colosseum'],
  xd:[...orreShared,'pokemon-hq-lab','gateon-port','cipher-lab','pokespot','onbs','cipher-key-lair','citadark-isle',
    'kaminkos-house','ss-libra','rock-poke-spot','oasis-poke-spot','cave-poke-spot','tower-colosseum'],
  // https://bulbapedia.bulbagarden.net/wiki/Hisui#Notable_locations
  'legends-arceus': hisui,
  // https://bulbapedia.bulbagarden.net/wiki/Paldea
  scarlet: [...paldea, 'naranja-academy'],
  violet: [...paldea, 'uva-academy'],
  // https://bulbapedia.bulbagarden.net/wiki/Kitakami
  'the-teal-mask-scarlet': kitakami,
  'the-teal-mask-violet': kitakami,
  // https://bulbapedia.bulbagarden.net/wiki/Terarium
  'the-indigo-disk-scarlet': indigoDisk,
  'the-indigo-disk-violet': indigoDisk,
  // https://bulbapedia.bulbagarden.net/wiki/Wild_zone
  'legends-za': lumiose,
  // https://bulbapedia.bulbagarden.net/wiki/Hyperspace_Lumiose
  'mega-dimension': ['hyperspace-lumiose'],
};
