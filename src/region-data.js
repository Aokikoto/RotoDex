// Regional roles follow the selected game's story. A shared profile supplies only roles
// common to its releases; edition overrides cover version-exclusive characters.
const frontierSinnoh='Palmer, Thorton, Dahlia, Darach, Argenta';
const kanto={
 professor:'Professor Oak',starters:'Bulbasaur, Charmander, Squirtle',champion:'Blue',
 villains:'Team Rocket',gyms:'Brock, Misty, Lt. Surge, Erika, Koga, Sabrina, Blaine, Giovanni',
 league:'Lorelei, Bruno, Agatha, Lance',
};
const indigo={
 champion:'Lance',league:'Will, Koga, Bruno, Karen',villains:'Team Rocket',
};
const johto={
 ...indigo,professor:'Professor Elm',starters:'Chikorita, Cyndaquil, Totodile',
 gyms:'Falkner, Bugsy, Whitney, Morty, Chuck, Jasmine, Pryce, Clair',
};
const kantoRevisit={
 ...indigo,professor:'Professor Oak',
 gyms:'Brock, Misty, Lt. Surge, Erika, Janine, Sabrina, Blaine, Blue',
};
const hoenn={
 professor:'Professor Birch',starters:'Treecko, Torchic, Mudkip',champion:'Steven',
 gyms:'Roxanne, Brawly, Wattson, Flannery, Norman, Winona, Tate & Liza, Wallace',
 league:'Sidney, Phoebe, Glacia, Drake',
};
const hoennTeams=(magma,aqua)=>({[magma]:{villains:'Team Magma'},[aqua]:{villains:'Team Aqua'}});
const sinnoh={
 professor:'Professor Rowan',starters:'Turtwig, Chimchar, Piplup',champion:'Cynthia',
 villains:'Team Galactic',gyms:'Roark, Gardenia, Maylene, Crasher Wake, Fantina, Byron, Candice, Volkner',
 league:'Aaron, Bertha, Flint, Lucian',
};
const unova={
 professor:'Professor Juniper',starters:'Snivy, Tepig, Oshawott',villains:'Team Plasma',
 league:'Shauntal, Grimsley, Caitlin, Marshal',
};
const unovaGyms='Cilan / Chili / Cress, Lenora, Burgh, Elesa, Clay, Skyla, Brycen';
const kalos={
 professor:'Professor Sycamore',starters:'Chespin, Fennekin, Froakie',champion:'Diantha',
 villains:'Team Flare',gyms:'Viola, Grant, Korrina, Ramos, Clemont, Valerie, Olympia, Wulfric',
 league:'Malva, Siebold, Wikstrom, Drasna',
};
const lumiose={
 professor:'Mable (Acting Director of the Pokémon Research Lab)',starters:'Chikorita, Tepig, Totodile',
 other:{'Z-A Royale':'Rise through the ranks in Lumiose City’s nightly Battle Zones.','Story Groups':'Team MZ, Quasartico Inc., Rust Syndicate, Fist of Justice, SBC'},
};
const alola={
 professor:'Professor Kukui',starters:'Rowlet, Litten, Popplio',champion:'The player becomes Alola’s first Champion',
 villains:'Team Skull and Lusamine of the Aether Foundation',
 other:{'Trial Captains':'Ilima, Lana, Kiawe, Mallow, Sophocles, Acerola, Mina','Island Kahunas':'Hala, Olivia, Nanu, Hapu'},
};
const galarGyms=(fourth,sixth)=>'Milo, Nessa, Kabu, '+fourth+', Opal, '+sixth+', Piers, Raihan';
const sourceBase='https://bulbapedia.bulbagarden.net/wiki/';
const region=(name,article,games,aliases=[])=>({name,source:sourceBase+article,games,aliases});

export const regions={
 kanto:region('Kanto','Kanto',{
  rby:{...kanto,editions:{yellow:{starters:'Pikachu'}}},
  'rbg-jp':kanto,
  gsc:kantoRevisit,
  frlg:kanto,
  hgss:kantoRevisit,
  lgpe:{...kanto,champion:'Trace',editions:{
   'lets-go-pikachu':{starters:'Partner Pikachu'},'lets-go-eevee':{starters:'Partner Eevee'},
  }},
 }),
 johto:region('Johto','Johto',{
  gsc:johto,hgss:{...johto,frontier:frontierSinnoh},
 }),
 hoenn:region('Hoenn','Hoenn',{
  rs:{...hoenn,editions:hoennTeams('ruby','sapphire')},
  emerald:{...hoenn,champion:'Wallace',villains:'Team Magma and Team Aqua',
   gyms:'Roxanne, Brawly, Wattson, Flannery, Norman, Winona, Tate & Liza, Juan',
   frontier:'Noland, Greta, Tucker, Spenser, Lucy, Brandon, Anabel'},
  oras:{...hoenn,editions:hoennTeams('omega-ruby','alpha-sapphire'),other:{'Battle Maison Chatelaines':'Nita, Evelyn, Dana, Morgan'}},
 }),
 sinnoh:region('Sinnoh','Sinnoh',{
  dp:sinnoh,
  platinum:{...sinnoh,gyms:'Roark, Gardenia, Fantina, Maylene, Crasher Wake, Byron, Candice, Volkner',frontier:frontierSinnoh},
  bdsp:{...sinnoh,other:{'Battle Tower Tycoon':'Palmer'}},
 }),
 unova:region('Unova','Unova',{
  bw:{...unova,champion:'Alder',editions:{black:{gyms:unovaGyms+', Drayden'},white:{gyms:unovaGyms+', Iris'}}},
  b2w2:{...unova,champion:'Iris',gyms:'Cheren, Roxie, Burgh, Elesa, Clay, Skyla, Drayden, Marlon'},
 }),
 kalos:region('Kalos','Kalos',{
  xy:kalos,za:{...lumiose,setting:'The story takes place in Lumiose City.'},
 }),
 alola:region('Alola','Alola',{
  sm:{...alola,league:'Hala, Olivia, Acerola, Kahili',other:{...alola.other,'Battle to Claim the Title':'Professor Kukui'}},
  usum:{...alola,league:'Molayne, Olivia, Acerola, Kahili',villains:alola.villains+'; Team Rainbow Rocket in the postgame',
   other:{...alola.other,'Battle to Claim the Title':'Hau'}},
 }),
 galar:region('Galar','Galar',{
  swsh:{professor:'Professor Magnolia, then Sonia',starters:'Grookey, Scorbunny, Sobble',champion:'Leon',
   villains:'Macro Cosmos, led by Chairman Rose',editions:{
    sword:{gyms:galarGyms('Bea','Gordie')},shield:{gyms:galarGyms('Allister','Melony')},
   },other:{'Pokémon League':'The Champion Cup in Wyndon determines who challenges Leon.'}},
 }),
 hisui:region('Hisui','Hisui',{
  pla:{professor:'Professor Laventon',starters:'Rowlet, Cyndaquil, Oshawott',villains:'Volo and Giratina',
   other:{'Survey Corps':'The Galaxy Expedition Team’s surveyors work from Jubilife Village.',
    'Noble Pokémon':'Kleavor, Hisuian Lilligant, Hisuian Arcanine, Hisuian Electrode, Hisuian Avalugg'}},
 }),
 paldea:region('Paldea','Paldea',{
  sv:{starters:'Sprigatito, Fuecoco, Quaxly',champion:'Geeta (Top Champion), Nemona (Champion rank)',
   gyms:'Katy, Brassius, Iono, Kofu, Larry, Ryme, Tulip, Grusha',league:'Rika, Poppy, Larry, Hassel',
   editions:{scarlet:{professor:'Professor Sada'},violet:{professor:'Professor Turo'}},
   other:{'Story Groups':'Team Star (Starfall Street), Arven and the Titan Pokémon (Path of Legends)'}},
 }),
 'sevii-islands':region('Sevii Islands','Sevii_Islands',{
  frlg:{villains:'Team Rocket',setting:'The main story first takes you to One, Two and Three Island after defeating Blaine. Unlock the remaining islands in the postgame.'},
 },['sevii']),
 'ultra-space':region('Ultra Space','Ultra_Space',{
  sm:{setting:'The story takes you to the Ultra Deep Sea through a wormhole at the Altar of the Sunne or Moone.'},
  usum:{setting:'Ultra Warp Ride opens routes to Ultra Megalopolis and other worlds.',other:{'Story Groups':'Ultra Recon Squad, Necrozma'}},
 }),
 'isle-of-armor':region('Isle of Armor','The_Isle_of_Armor',{
  swsh:{releases:['the-isle-of-armor-sword','the-isle-of-armor-shield'],setting:'The Isle of Armor expansion takes place off the coast of Galar.',
   editions:{'the-isle-of-armor-sword':{other:{'Master Dojo':'Mustard, Klara'}},
    'the-isle-of-armor-shield':{other:{'Master Dojo':'Mustard, Avery'}}}},
 }),
 'crown-tundra':region('Crown Tundra','The_Crown_Tundra',{
  swsh:{releases:['the-crown-tundra-sword','the-crown-tundra-shield'],setting:'The Crown Tundra expansion takes place in southern Galar.',
   other:{'Expedition Guide':'Peony','Max Lair':'Dynamax Adventures'}},
 }),
 kitakami:region('Kitakami','Kitakami',{
  sv:{releases:['the-teal-mask-scarlet','the-teal-mask-violet'],setting:'The Teal Mask takes place on a school trip to the land of Kitakami.',
   other:{'Story Characters':'Carmine, Kieran, Ogerpon and the Loyal Three'}},
 }),
 'blueberry-academy':region('Blueberry Academy','Blueberry_Academy',{
  sv:{releases:['the-indigo-disk-scarlet','the-indigo-disk-violet'],setting:'The Indigo Disk takes you to an academy off the coast of Unova and its underwater Terarium.',
   champion:'Kieran (BB League Champion at the start of the League story)',league:'Crispin, Amarys, Lacey, Drayton',
   other:{'Director':'Cyrano'}},
 },['terarium','terrarium','blueberry']),
 lumiose:region('Lumiose City','Lumiose_City',{
  xy:{professor:kalos.professor,gyms:'Clemont',villains:'Team Flare'},
  za:lumiose,
 },['lumiose-city']),
 'hyperspace-lumiose':region('Hyperspace Lumiose','Hyperspace_Lumiose',{
  za:{releases:['mega-dimension'],setting:'Mega Dimension opens portals to distorted versions of Lumiose City.',
   other:{'Expedition Partners':'Ansha and Hoopa'}},
 },['hyperspace']),
};

// Preserve the existing PokéAPI numeric lookups for its main-series regions.
export const regionIdKeys=['kanto','johto','hoenn','sinnoh','unova','kalos','alola','galar','hisui','paldea'];
export const gameReleaseSource=sourceBase+'List_of_games_by_release_date';
