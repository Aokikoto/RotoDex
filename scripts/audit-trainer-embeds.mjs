// Usage: node scripts/audit-trainer-embeds.mjs [--inventory FILE] [--games EDITION,...] [--json] [--strict]
import {readFileSync} from 'node:fs';
import {namesFor} from '../src/discord-autocomplete.js';
import {renderTrainerRecords,trainerRecords} from '../src/discord-guides.js';
import {trainerBattles} from '../src/discord-trainer-picker.js';
import {gameVersions} from '../src/discord-locations.js';
import {battlePokemonTypes} from '../src/pokemon-battle-typing.js';
import {referenceTrainerBattles,referenceTrainerNames} from '../src/trainer-references.js';
import {titledTrainer,trainerLookupKey} from '../src/trainer-roles.js';
import {trainerMoves} from '../src/trainer-team-moves.js';

const args=process.argv.slice(2);
const inventoryFile=args[args.indexOf('--inventory')+1];
const inventory=args.includes('--inventory')?JSON.parse(readFileSync(inventoryFile,'utf8')):null;
const games=args.includes('--games')?args[args.indexOf('--games')+1]?.split(','):gameVersions;
if(!games?.length||games.some(game=>!gameVersions.includes(game)))throw new Error('Specify known release keys after --games.');
const origin='https://example.com';
const nameKey=value=>String(value??'').normalize('NFKD').toLowerCase().replace(/[^a-z0-9♀♂]/g,'');
const trainerKey=value=>nameKey(String(value??'').replace(/^(.+) the (.+)$/i,'$2 $1')
 .replace(/^(?:gym leader|elite four|champion|rival|pokémon trainer|team rocket boss)\s+/i,'')
 .replace(/^(Jr\.? Trainer|Cooltrainer)\s+([MF])\b/i,(_,role,sex)=>role+(sex.toUpperCase()==='M'?'♂':'♀'))
 .replace(/^Fisher$/i,'Fisherman').replace(/\bSwimmer\s+(?:[MF]\b|[♀♂])/i,'Swimmer')
 .replace(/^(?:Businessman|Office Lady)\s+/i,'Office Worker ')
 .replace(/\bSwimmer\s*[♀♂]/i,'Swimmer').replace(/\s+and\s+/gi,' & '));
const hisuiName=value=>trainerLookupKey(value.replace(/^Survey Corps[’']? |^Clan Leader /i,''));
function lumioseName(value){
 try{return trainerLookupKey(value);}
 catch{return trainerKey(value);}
}
const areaKey=value=>nameKey(String(value??'')
 .replace(/\s*\(Kanto\)$/, '')
 .replace(/^(?:johto|kanto|hoenn|sinnoh|unova|kalos|alola|galar|paldea)[ -](?=(?:sea[ -])?route[ -]\d)/i,'')
 .replace(/^sea[ -](?=route[ -]\d)/i,'')
 .replace(/^team rocket hideout$/i,'Rocket Hideout')
 .replace(/^jubilife tv lobby$/i,'Jubilife TV'));
const venueKey=value=>areaKey(String(value??'').split(/\s+—\s+|, (?:B?\d+F|Deck)\b/i)[0]);
const partyKey=team=>JSON.stringify(team.map(([name,level])=>[nameKey(name),level]).sort());
const article=source=>/^https:\/\/(?:www\.serebii\.net|bulbapedia\.bulbagarden\.net)\//.test(source??'');
const wikiByGame=Map.groupBy(inventory?.battles??[],row=>row[0]);

function inspectBattle(row,game){
 const {t,battle,battleLabel}=row;
 const source=[t.source,...(t.extraSources??[])].find(article);
 const location=t.encounterLocation||battleLabel.split(' — ').slice(1).join(' — ');
 const flags=[];
 if(!source)flags.push('needs published source');
 if(!location||/location unverified|archive record|version dependent/i.test(location))flags.push('missing battle location');
 if(t.roster!==true&&/^Battle \d+(?: —|$)/.test(row.choiceLabel??battleLabel))flags.push('unnamed battle stage');
 if(t.team.some(mon=>!trainerMoves(mon).length))flags.push('missing moves');
 if(t.team.some(mon=>mon.level==null))flags.push('level absent or variable');
 if(t.team.some(mon=>!battlePokemonTypes(mon,game).length))flags.push('missing typing');
 if(!t.team.length||t.team.length>6)flags.push('unsupported party size');
 const rendered=renderTrainerRecords([row],game,origin,1).embeds;
 if(rendered.length!==Math.min(t.team.length,6)+1)flags.push('party size differs in embed');
 for(const [i,mon] of t.team.slice(0,6).entries()){
  const card=rendered[i+1];
  if(!card.thumbnail?.url&&!flags.includes('missing Pokémon sprite'))flags.push('missing Pokémon sprite');
  if(trainerMoves(mon).length&&!card.description?.includes('**Moves**\n• '))flags.push('recorded moves absent from embed');
 }
 const trainer=titledTrainer(t.name,t.role);
 const slot=mon=>[mon.name,mon.level,trainerMoves(mon).map(move=>move.name)];
 const ownParty=t.team.filter(mon=>mon.trainer&&trainerKey(mon.trainer)===trainerKey(trainer));
 return {battle,trainer,location,locationKey:row.key,label:row.choiceLabel??battleLabel,starter:t.starter??null,
  source:source??t.source??null,party:t.team.map(slot),...(ownParty.length?{ownParty:ownParty.map(slot)}:{}),flags};
}

const editions=games.map(game=>{
 const lookups=namesFor('trainer',game);
 const cards=new Map();
 const emptyLookups=[];
 const repeatedBattleLabels=[];
 for(const lookup of lookups){
  const records=trainerRecords(lookup,game);
  if(!records.length)emptyLookups.push(lookup);
  const options=trainerBattles(records).map(battle=>battle.label.slice(0,100));
  const counts=Map.groupBy(options,label=>label);
  const repeats=[...counts].filter(([,labels])=>labels.length>1).map(([label,labels])=>[label,labels.length]);
  if(repeats.length)repeatedBattleLabels.push({lookup,repeats});
  for(const row of records){
   const k=JSON.stringify([row.t.name,row.battle,row.t.starter,row.t.team]);
   if(!cards.has(k))cards.set(k,inspectBattle(row,game));
  }
 }
 const visible=[...cards.values()];
 const identity=game==='legends-arceus'?hisuiName:game.startsWith('the-indigo-disk-')?
  value=>trainerKey(value.replace(/^(.*) the Student$/i,'$1').replace(/^(?:League Club|Student)\s+/i,'')):
  game==='legends-za'||game==='mega-dimension'?lumioseName:trainerKey;
 const partyIdentity=game==='legends-za'||game==='mega-dimension'?party=>partyKey(party.map(([name,level])=>[
  name.replace(/\s*\((?:Male |Female )?Mega(?: [XYZ])?\)|\s*\((?:Male|Female)\)/gi,''),level,
 ])):partyKey;
 const visibleByTrainer=Map.groupBy(visible,card=>identity(card.trainer));
 const pending=visible.filter(card=>card.flags.length);
 const flags={};
 for(const row of pending)for(const flag of row.flags)flags[flag]=(flags[flag]??0)+1;
 const pokearthParties=new Map();
 for(const name of referenceTrainerNames(game))for(const row of referenceTrainerBattles(name,game)){
  if(row.t.source.startsWith('https://www.serebii.net/pokearth/'))pokearthParties.set(JSON.stringify([row.battle,row.t.starter,row.t.team]),row);
 }
 function compareParty(location,trainer,party,source){
  const locationId=areaKey(location);
  const listed=(visibleByTrainer.get(identity(trainer))??[]).filter(row=>
   [areaKey(row.location),venueKey(row.location),areaKey(row.locationKey)].includes(locationId));
  const signature=partyIdentity(party);
  if(listed.some(row=>partyIdentity(row.party)===signature||(row.ownParty&&partyIdentity(row.ownParty)===signature)))return null;
  return {trainer,location,party,source,reason:listed.length?'party differs':'trainer or venue does not match a visible card'};
 }
 const pokearthUnmatched=[...pokearthParties.values()].map(({t})=>compareParty(t.encounterLocation,titledTrainer(t.name,t.role),
  t.team.map(mon=>[mon.name,mon.level]),t.source)).filter(Boolean);
 const wiki=wikiByGame.get(game)??[];
 const publishedUnmatched=wiki.map(([,location,trainer,party,source])=>compareParty(location,trainer,party,source)).filter(Boolean);
 return {game,lookups:lookups.length,partyVariants:visible.length,withPublishedCitation:visible.filter(row=>article(row.source)).length,
  flaggedVariants:pending.length,flags,pokearthParties:pokearthParties.size,pokearthMatches:pokearthParties.size-pokearthUnmatched.length,
  bulbapediaParties:wiki.length,bulbapediaMatches:wiki.length-publishedUnmatched.length,complete:false,
  emptyLookups,repeatedBattleLabels,pokearthUnmatched,publishedUnmatched,cards:visible};
});

const summary=editions.map(({game,lookups,partyVariants,withPublishedCitation,flaggedVariants,flags,pokearthParties,pokearthMatches,bulbapediaParties,bulbapediaMatches,emptyLookups})=>
 ({game,lookups,partyVariants,withPublishedCitation,flaggedVariants,withoutMoves:flags['missing moves']??0,
  withoutVenue:flags['missing battle location']??0,pokearthParties,pokearthMatches,bulbapediaParties,bulbapediaMatches,emptyLookups:emptyLookups.length}));
if(args.includes('--json')){
 const {battles:_,...inventoryStatus}=inventory??{};
 console.log(JSON.stringify({inventory:inventoryStatus,editions}));
}else console.table(summary);
if(args.includes('--strict')&&editions.some(edition=>!edition.complete))process.exitCode=1;
