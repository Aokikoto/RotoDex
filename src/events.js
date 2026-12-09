// Curated historical records, not an exhaustive or live feed.
const source='https://press.pokemon.com/en-CA/POKEMON-REVEALS-NEW-ENTERTAINMENT-EXPERIENCES-AND-UPDATES-ACROSS-THE-F';
const promotion='Get Mew & Mewtwo!';
const code='GETY0URMEW';
const records=[
 {
  pokemon:'mew',games:['scarlet','violet'],title:promotion+' — Mew gift',promotion,code,
  method:'Mystery Gift',location:'Mystery Gift menu',endsAt:'2023-09-18T14:59:00Z',
  details:'Password '+code+' · One per save file',source,
  gift:{
   level:5,types:['psychic'],ability:'Synchronize',teraType:'Random (any of the 18 types)',
   moves:['Swift','Light Screen','Life Dew'],moveVariation:'One move varies by Tera Type',
   nature:'Random',ivs:'Three at 31. Others vary.',evs:'0 in every stat',
   originalTrainer:'Player’s',heldItem:null,ribbon:'Classic Ribbon',shiny:'Shiny-locked',
   baseStats:{hp:100,attack:100,defense:100,'special-attack':100,'special-defense':100,speed:100},
   source:'https://bulbapedia.bulbagarden.net/wiki/List_of_event_Pok%C3%A9mon_distributions_in_Pok%C3%A9mon_Scarlet_and_Violet#My_very_own_Mew',
   baseStatsSource:'https://www.serebii.net/pokedex-sv/mew/',
  },
 },
 {pokemon:'mewtwo',games:['scarlet','violet'],title:promotion+' — Mewtwo raid',promotion,method:'Limited-time Tera Raid',location:'Special Tera Raid Battles',endsAt:'2023-09-17T23:59:00Z',details:'Historical special seven-star raid.',source}
];
export function eventsFor(name,game=null){return records.filter(e=>e.pokemon===name&&(!game||e.games.includes(game))).map(e=>({...e,status:'Ended'}));}

export const eventPokemon=()=>[...new Set(records.map(r=>r.pokemon))];
