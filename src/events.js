// Curated records of Pokémon distributions and special events.
const source='https://press.pokemon.com/en-CA/POKEMON-REVEALS-NEW-ENTERTAINMENT-EXPERIENCES-AND-UPDATES-ACROSS-THE-F';
const promotion='Get Mew & Mewtwo!';
const code='GETY0URMEW';
const yveltalCode='ENJ0YH0L1DAYS';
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
 {pokemon:'mewtwo',games:['scarlet','violet'],title:promotion+' — Mewtwo raid',promotion,method:'Limited-time Tera Raid',location:'Special Tera Raid Battles',endsAt:'2023-09-17T23:59:00Z',details:'Historical special seven-star raid.',source},
 {
  pokemon:'yveltal',games:['legends-za'],title:'Shiny Yveltal Gift',code:yveltalCode,
  method:'Mystery Gift',location:'Mystery Gift menu',startsOn:'2026-12-10',endsOn:'2027-02-04',
  details:'Password '+yveltalCode+' · One per save file\nMystery Gift → Get with Code/Password',
  source:'https://www.serebii.net/news/2026/10-December-2026.shtml',
  artwork:'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/home/shiny/717.png',
  gift:{
   level:100,types:['dark','flying'],ability:'Dark Aura (inactive in Legends: Z-A)',
   moves:['Oblivion Wing','Heat Wave','Dark Pulse','Hurricane'],
   nature:'Modest',ivs:'31 in every stat except Attack (20).',evs:'0 in every stat',
   originalTrainer:'Kalos (English) / 261210',heldItem:null,ball:'Cherish Ball',shiny:'Guaranteed Shiny',
   baseStats:{hp:126,attack:131,defense:95,'special-attack':131,'special-defense':98,speed:99},
   source:'https://bulbapedia.bulbagarden.net/wiki/List_of_event_Pok%C3%A9mon_distributions_in_Pok%C3%A9mon_Legends:_Z-A#Yveltal',
   baseStatsSource:'https://pokeapi.co/api/v2/pokemon/yveltal/',
  },
 },
];

export function eventsFor(name,game=null,now=new Date()){
 const selected=records.filter(event=>event.pokemon===name&&(!game||event.games.includes(game)));
 const date=now.toISOString().slice(0,10);
 return selected.map(event=>{
  const upcoming=event.startsOn&&date<event.startsOn;
  const ended=event.endsOn?date>event.endsOn:now>=Date.parse(event.endsAt);
  return {...event,status:upcoming?'Upcoming':ended?'Ended':'Available'};
 });
}

export const eventPokemon=()=>[...new Set(records.map(r=>r.pokemon))];
