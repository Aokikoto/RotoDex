// First partners from the playable openings, joined to PokéAPI gift locations.
// https://bulbapedia.bulbagarden.net/wiki/First_partner_Pok%C3%A9mon
const firstPartners=[
 ['pallet-town-area','red blue red-japan blue-japan green-japan firered leafgreen','bulbasaur charmander squirtle'],
 ['pallet-town-area','yellow lets-go-pikachu','pikachu'],
 ['pallet-town-area','lets-go-eevee','eevee'],
 ['new-bark-town-area','gold silver crystal heartgold soulsilver','chikorita cyndaquil totodile'],
 ['hoenn-route-101-area','ruby sapphire emerald omega-ruby alpha-sapphire','treecko torchic mudkip'],
 ['lake-verity-before-galactic-intervention','diamond pearl brilliant-diamond shining-pearl','turtwig chimchar piplup'],
 ['sinnoh-route-201-area','platinum','turtwig chimchar piplup'],
 ['nuvema-town-area','black white','snivy tepig oshawott'],
 ['aspertia-city-area','black-2 white-2','snivy tepig oshawott'],
 ['aquacorde-town-area','x y','chespin fennekin froakie'],
 ['iki-town-area','sun moon','rowlet litten popplio'],
 ['alola-route-1-west','ultra-sun ultra-moon','rowlet litten popplio'],
 ['postwick-area','sword shield','grookey scorbunny sobble'],
].map(([location,games,pokemon])=>({location,games:games.split(' '),pokemon:pokemon.split(' ')}));

export function encounterMethod(method,pokemon,game,location){
 if(method==='gift'&&firstPartners.some(choice=>choice.location===location&&choice.games.includes(game)&&choice.pokemon.includes(pokemon)))return 'starter';
 return method;
}

export function areaRows(area,location=area.name){
 return (area.pokemon_encounters??[]).flatMap(p=>(p.version_details??[]).flatMap(v=>(v.encounter_details??[]).map(e=>({
  pokemon:p.pokemon.name,pokemonId:p.pokemon.url?.match(/pokemon\/(\d+)\/?$/)?.[1]??null,game:v.version.name,
  method:encounterMethod(e.method.name,p.pokemon.name,v.version.name,location),
  min:e.min_level,max:e.max_level,chance:e.chance,conditions:(e.condition_values??[]).map(x=>x.name),
 }))));
}
export function filterRows(rows,{game='',method='',query=''}={}){const q=query.trim().toLowerCase().replace(/\s+/g,'-');return rows.filter(r=>(!game||r.game===game)&&(!method||r.method===method)&&(!q||r.pokemon.includes(q)));}
export const distinct=(rows,key)=>[...new Set(rows.map(r=>r[key]))].sort();
