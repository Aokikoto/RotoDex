// https://bulbapedia.bulbagarden.net/wiki/Fossil#In_the_core_series_games
const singleFossils={
 'helix-fossil':'omanyte',
 'dome-fossil':'kabuto',
 'old-amber':'aerodactyl',
 'root-fossil':'lileep',
 'claw-fossil':'anorith',
 'skull-fossil':'cranidos',
 'armor-fossil':'shieldon',
 'cover-fossil':'tirtouga',
 'plume-fossil':'archen',
 'jaw-fossil':'tyrunt',
 'sail-fossil':'amaura',
};

const galarPairs=[
 ['fossilized-bird','fossilized-drake','dracozolt'],
 ['fossilized-bird','fossilized-dino','arctozolt'],
 ['fossilized-fish','fossilized-drake','dracovish'],
 ['fossilized-fish','fossilized-dino','arctovish'],
];

export function fossilRevivals(key){
 if(Object.hasOwn(singleFossils,key))return [{pokemon:singleFossils[key]}];
 return galarPairs.flatMap(([upper,lower,pokemon])=>{
  if(key===upper)return [{pokemon,partner:lower}];
  if(key===lower)return [{pokemon,partner:upper}];
  return [];
 });
}
