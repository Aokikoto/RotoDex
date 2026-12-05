export const categories='pokemon pokemon-species pokemon-form move ability item berry location location-area region version version-group generation pokedex nature type egg-group evolution-chain evolution-trigger evolution-variable machine stat characteristic growth-rate gender pokemon-color pokemon-habitat pokemon-shape encounter-method encounter-condition encounter-condition-value item-attribute item-category item-fling-effect item-pocket currency berry-firmness berry-flavor contest-type contest-effect super-contest-effect move-ailment move-battle-style move-category move-damage-class move-learn-method move-target pal-park-area pokeathlon-stat language'.split(' ');
export const unnamed=new Set(['characteristic','contest-effect','evolution-chain','machine','super-contest-effect']);
export const label=s=>s==='xd'?'XD: Gale of Darkness':String(s).replace(/[_-]/g,' ').replace(/\b\w/g,x=>x.toUpperCase());
export const aliases={game:'version',area:'location-area',tm:'machine',species:'pokemon-species',form:'pokemon-form',character:'character',person:'character',people:'character'};
export function resourceRef(url){
 try{const u=new URL(url);const m=u.pathname.match(/^\/api\/v2\/([^/]+)\/([a-z0-9-]+)\/?$/);if(u.origin==='https://pokeapi.co'&&m&&categories.includes(m[1]))return {category:m[1],key:m[2]};}catch{}return null;
}
