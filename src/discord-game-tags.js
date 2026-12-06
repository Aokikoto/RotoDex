import {mapBundleFor} from './map-game-bundles.js';

// Keep a standard Discord color square available before the app emoji is registered.
export const editionBadges={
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

export const editionEmojiName=game=>'rd_'+game.replaceAll('-','_');
const customBadge=(game,ids)=>(Object.hasOwn(editionBadges,game)||mapBundleFor(game)?.editions.length>1)&&/^\d{1,22}$/.test(ids?.[game]??'')
 ?{id:ids[game],name:editionEmojiName(game)}:null;
const standardSquare=game=>editionBadges[game]?.[1]??'';
// Discord slash autocomplete names accept plain text and Unicode, without a select-option emoji field.
export const gameChoiceLabel=bundle=>[bundle.editions.map(standardSquare).join(''),bundle.name].filter(Boolean).join(' ');
export function gameSquare(game,ids){
 const emoji=customBadge(game,ids);
 return emoji?`<:${emoji.name}:${emoji.id}>`:standardSquare(game);
}
export function gameTag(game,ids){
 const emoji=customBadge(game,ids);
 return emoji?`<:${emoji.name}:${emoji.id}>`:Object.hasOwn(editionBadges,game)?`${standardSquare(game)} **${editionBadges[game][0]}**`:'';
}
export const gameTags=(games,ids)=>games.map(game=>gameTag(game,ids)).filter(Boolean).join(' ');
export function gameOptionEmoji(game,ids){
 const edition=mapBundleFor(game)?.editions[0]??game;
 const custom=customBadge(game,ids)??customBadge(edition,ids);
 const name=standardSquare(edition);
 return custom?{emoji:custom}:name?{emoji:{name}}:{};
}
