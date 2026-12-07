// https://bulbapedia.bulbagarden.net/wiki/Pokémon_breeding#Inheriting_Natures
const everstoneRules=[
 {games:['emerald','dp','platinum'],text:'A female parent or Ditto holding an Everstone has a 50% chance to pass on its Nature.'},
 {games:['hgss','bw'],text:'Either parent holding an Everstone has a 50% chance to pass on its Nature.'},
 {games:['b2w2','xy','oras','sm','usum','swsh','bdsp','sv'],text:'Give an Everstone to the parent with the desired Nature to guarantee it passes on. If both parents hold one, each has an equal chance.'},
];

export function everstoneRule(game){
 const rule=everstoneRules.find(rule=>rule.games.includes(game));
 if(!rule)return '';
 return rule.text+(['dp','platinum','hgss'].includes(game)?' In these games, the effect requires parents from games in the same language.':'');
}
