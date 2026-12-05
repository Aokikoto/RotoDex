// Match each release to the closest standard Discord color square.
const badges={
 red:['R','🟥'],blue:['B','🟦'],yellow:['Y','🟨'],
 'red-japan':['R-JP','🟥'],'green-japan':['G-JP','🟩'],'blue-japan':['B-JP','🟦'],
 gold:['G','🟨'],silver:['S','⬜'],crystal:['C','🟦'],
 ruby:['R','🟥'],sapphire:['S','🟦'],emerald:['E','🟩'],
 firered:['FR','🟧'],leafgreen:['LG','🟩'],diamond:['D','🟦'],pearl:['P','🟪'],platinum:['Pt','⬜'],
 heartgold:['HG','🟨'],soulsilver:['SS','⬜'],black:['B','⬛'],white:['W','⬜'],
 'black-2':['B2','⬛'],'white-2':['W2','⬜'],x:['X','🟦'],y:['Y','🟥'],
 'omega-ruby':['OR','🟥'],'alpha-sapphire':['AS','🟦'],sun:['S','🟧'],moon:['M','🟦'],
 'ultra-sun':['US','🟧'],'ultra-moon':['UM','🟦'],
 'lets-go-pikachu':['LP','🟨'],'lets-go-eevee':['LE','🟫'],
 sword:['Sw','🟦'],shield:['Sh','🟥'],
 'the-isle-of-armor-sword':['Sw IoA','🟦'],'the-isle-of-armor-shield':['Sh IoA','🟥'],
 'the-crown-tundra-sword':['Sw CT','🟦'],'the-crown-tundra-shield':['Sh CT','🟥'],
 'brilliant-diamond':['BD','🟦'],'shining-pearl':['SP','🟪'],'legends-arceus':['LA','🟦'],
 scarlet:['S','🟥'],violet:['V','🟪'],
 'the-teal-mask-scarlet':['S TM','🟥'],'the-teal-mask-violet':['V TM','🟪'],
 'the-indigo-disk-scarlet':['S ID','🟥'],'the-indigo-disk-violet':['V ID','🟪'],
 'legends-za':['ZA','🟩'],'mega-dimension':['MD','🟪'],
};

export const gameSquare=game=>badges[game]?.[1]??'';
export const gameTag=game=>badges[game]?`${gameSquare(game)} **${badges[game][0]}**`:'';
export const gameTags=games=>games.map(gameTag).filter(Boolean).join(' ');
export function gameOptionEmoji(game){
 const name=gameSquare(game);
 return name?{emoji:{name}}:{};
}
