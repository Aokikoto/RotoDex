// Curated historical records, not an exhaustive or live feed.
const source='https://press.pokemon.com/en-CA/POKEMON-REVEALS-NEW-ENTERTAINMENT-EXPERIENCES-AND-UPDATES-ACROSS-THE-F';
const records=[
 {pokemon:'mew',games:['scarlet','violet'],title:'Get Mew & Mewtwo! — Mew gift',method:'Mystery Gift',location:'Mystery Gift menu',endsAt:'2023-09-18T14:59:00Z',details:'Historical internet password distribution: GETY0URMEW.',source},
 {pokemon:'mewtwo',games:['scarlet','violet'],title:'Get Mew & Mewtwo! — Mewtwo raid',method:'Limited-time Tera Raid',location:'Special Tera Raid Battles',endsAt:'2023-09-17T23:59:00Z',details:'Historical special seven-star raid.',source}
];
export function eventsFor(name,game=null){return records.filter(e=>e.pokemon===name&&(!game||e.games.includes(game))).map(e=>({...e,status:'Ended'}));}

export const eventPokemon=()=>[...new Set(records.map(r=>r.pokemon))];
