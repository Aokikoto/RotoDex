// Usage: node scripts/audit-trainer-embeds.mjs [--inventory FILE] [--games EDITION,...] [--json] [--strict]
import {readFileSync} from 'node:fs';
import {namesFor,nativeChoices} from '../src/discord-autocomplete.js';
import {renderTrainerRecords,trainerRecords} from '../src/discord-guides.js';
import {trainerBattles} from '../src/discord-trainer-picker.js';
import {trainerModeCard,unovaTrainerModes} from '../src/discord-trainer-conditions.js';
import {gameVersions} from '../src/discord-locations.js';
import {battlePokemonTypes} from '../src/pokemon-battle-typing.js';
import {normalize} from '../src/pokeapi.js';
import {trainerComparisonBattles,referenceTrainerBattles,referenceTrainerNames} from '../src/trainer-references.js';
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
 .replace(/^(?:gym leaders?|leaders?|elite four|champion|rival|pok[eé]mon trainer|pkmn trainer)\s+/i,'')
 .replace(/^(?:pkmn|pokemon) ranger\b/i,'Pokémon Ranger')
 .replace(/^pkmn breeder\b/i,'Pokémon Breeder')
 .replace(/^(?:team )?rocket(?: grunt)?$/i,'Team Rocket Grunt')
 .replace(/^(?:team )?galactic grunt$/i,'Team Galactic Grunt')
 .replace(/^police officer\b/i,'Policeman')
 .replace(/^madame\b/i,'Madam')
 .replace(/^Tuber\s+[FM]\s+/i,'Tuber ')
 .replace(/^(Jr\.? Trainer|Cooltrainer)\s+([MF])\b/i,(_,role,sex)=>role+(sex.toUpperCase()==='M'?'♂':'♀'))
 .replace(/^Cooltrainer(?:[♂♀]| [MF])$/i,'Cooltrainer')
 .replace(/^Fisher$/i,'Fisherman').replace(/\bSwimmer\s+(?:[MF]\b|[♀♂])/i,'Swimmer')
 .replace(/^(?:Businessman|Office Lady)\s+/i,'Office Worker ')
 .replace(/\bSwimmer\s*[♀♂]/i,'Swimmer').replace(/\s+and\s+/gi,' & '));
const listedTrainerKey=value=>{
 try{
  const canonical=trainerLookupKey(value);
  if(canonical!==normalize(value.replace(/\s*&\s*/g,' ')))return trainerKey(canonical.replaceAll('-',' '));
 }catch{ /* Some published labels contain punctuation unsupported by the lookup. */ }
 return trainerKey(value);
};
const hisuiName=value=>trainerLookupKey(value.trim().replace(
 /^(?:The )?(?:(?:Survey Corps|Security Corps|Galaxy Team|Diamond Clan|Pearl Clan)(?:[’']s?| s)?|Clan Leader|Warden|Bandit) /i,''));
function lumioseName(value){
 try{return trainerLookupKey(value);}
 catch{return trainerKey(value);}
}
const areaKey=value=>nameKey(String(value??'')
 .replace(/\s*\(Kanto\)$/, '')
 .replace(/^Victory Road \(Kalos\)$/i,'Victory Road')
 .replace(/^(?:johto|kanto|hoenn|sinnoh|unova|kalos|alola|galar|paldea)[ -](?=(?:sea[ -])?route[ -]\d)/i,'')
 .replace(/^sea[ -](?=route[ -]\d)/i,'')
 .replace(/^team rocket hideout$/i,'Rocket Hideout')
 .replace(/^celadon city — game corner$/i,'Celadon Game Corner')
 .replace(/^rocket game corner$/i,'Celadon Game Corner')
 .replace(/^saffron city — fighting dojo$/i,'Fighting Dojo')
 .replace(/^cinnabar gym, seafoam islands$/i,'Cinnabar Gym')
 .replace(/^nimbasa gym, former roller coaster$/i,'Nimbasa Gym')
 .replace(/^Pok[eé]mon League, Mount Lanakila$/i,'Pokémon League')
 .replace(/^goldenrod tunnel$/i,'Goldenrod Underground')
 .replace(/^mount mortar$/i,'Mt. Mortar')
 .replace(/^magma hideout \(jagged pass\)$/i,'Magma Hideout')
 .replace(/^underground path\s*\((?:kanto routes|rt\.)\s*(\d)[–-](\d)\)$/i,'Underground Path $1-$2')
 .replace(/^jubilife tv lobby$/i,'Jubilife TV'));
const venueKey=value=>areaKey(String(value??'').split(/\s+—\s+|, (?:B?\d+F|Deck|Survival Area|Pokémon Road|upper level|(?:first|second|third) (?:room|platform))\b/i)[0]);
const partyKey=team=>JSON.stringify(team.map(([name,level])=>[nameKey(name),level]).sort());
const moveKey=name=>nameKey(name).replace(/^faintattack$/,'feintattack').replace(/^vicegrip$/,'visegrip').replace(/^hijumpkick$/,'highjumpkick');
const article=source=>/^https:\/\/(?:www\.serebii\.net|bulbapedia\.bulbagarden\.net|www\.pokewiki\.de)\//.test(source??'');
const wikiByGame=Map.groupBy(inventory?.battles??[],row=>row[0]);
const hoennRemakes=['omega-ruby','alpha-sapphire'];
const reviewedPublishedPartyDifferences=[
 {editions:['ultra-sun','ultra-moon'],trainer:'Black Belt Walter',location:'Battle Buffet',
  source:'https://bulbapedia.bulbagarden.net/wiki/Battle_Buffet#Trainers',
  published:[['Machop',14]],displayed:[['Machop',15]],
  evidence:["https://www.serebii.net/pokearth/alola/hau'olicity.shtml",'https://wiki.pokemonwiki.com/wiki/バトルバイキング']},
 {editions:['ultra-sun','ultra-moon'],trainer:'Pokémon Trainer Hau',location:'Paniola Town',
  source:'https://bulbapedia.bulbagarden.net/wiki/Paniola_Town#Trainers',
  published:[['Torracat',16],['Pikachu',15],['Noibat',14],['Eevee',16]],
  displayed:[['Torracat',16],['Pikachu',15],['Noibat',14],['Eevee',14]],
  evidence:['https://bulbapedia.bulbagarden.net/wiki/Hau#Fourth_battle_2','https://wiki.pokemonwiki.com/wiki/ハウ','https://www.pokepedia.fr/Tili']},
 {editions:['the-indigo-disk-scarlet','the-indigo-disk-violet'],trainer:'Pokémon Trainer Lacey',location:'Blueberry Academy',
  source:'https://bulbapedia.bulbagarden.net/wiki/Blueberry_Academy#Trainers',
  published:[['Plusle',70],['Minun',70],['Excadrill',70]],displayed:[['Plusle',70],['Minun',70],['Excadrill',72]],
  evidence:['https://www.serebii.net/pokearth/terarium/blueberryacademy.shtml','https://www.pokepedia.fr/Taro#Pokémon']},
 {editions:hoennRemakes,trainer:'Swimmer ♂ Franklin',location:'Hoenn Route 133',
  source:'https://bulbapedia.bulbagarden.net/wiki/Hoenn_Route_133#Trainers',
  published:[['Whiscash',36],['Seadra',36]],displayed:[['Whiscash',38],['Seadra',36]],
  evidence:['https://wiki.pokemonwiki.com/wiki/133ばんすいどう_(ホウエン地方)','https://www.pokewiki.de/Route_133_(Hoenn)#Trainer_3']},
 {editions:hoennRemakes,trainer:'Mysterious Sisters Scall & Ion',location:'Sea Mauville',
  source:'https://bulbapedia.bulbagarden.net/wiki/Sea_Mauville#Trainers',
  published:[['Chimecho',45],['Gardevoir',45]],displayed:[['Chimecho',45],['Gardevoir',44]],
  evidence:['https://wiki.pokemonwiki.com/wiki/シーキンセツ','https://www.pokepedia.fr/Lavandia_Sea#Dresseurs',
   'https://bulbapedia.bulbagarden.net/wiki/Mysterious_Sisters_(Trainer_class)#Pokémon_Omega_Ruby_and_Alpha_Sapphire']},
 {editions:['omega-ruby'],trainer:'Team Magma Grunt',location:'Weather Institute',
  source:'https://bulbapedia.bulbagarden.net/wiki/Team_Magma_Grunt_(Trainer_class)#Pok%C3%A9mon_Omega_Ruby',
  published:[['Mightyena',28],['Golbat',28]],displayed:[['Mightyena',29],['Golbat',29]],
  evidence:['https://bulbapedia.bulbagarden.net/wiki/Weather_Institute#Trainers','https://www.serebii.net/pokearth/hoenn/route119.shtml',
   'https://wiki.pokemonwiki.com/wiki/てんきけんきゅうじょ','https://www.pokewiki.de/Klima-Institut#Trainer']},
];
const indigoDisk=['the-indigo-disk-scarlet','the-indigo-disk-violet'];
// The inventory uses species names even where the illustrated party gives the form.
const indigoForms=new Map([
 ['Oinkologne (Female)','Oinkologne'],['Rotom (Heat)','Rotom'],['Alolan Dugtrio','Dugtrio'],
 ['Alolan Ninetales','Ninetales'],['Galarian Slowbro','Slowbro'],['Alolan Sandslash','Sandslash'],
 ['Lycanroc (Dusk)','Lycanroc'],['Toxtricity (Low Key)','Toxtricity'],
 ['Tauros (Paldean Blaze Breed)','Tauros'],['Tauros (Paldean Aqua Breed)','Tauros'],
]);
const trainerSuggestions=new Map();
function suggestedTrainerKeys(query){
 if(!trainerSuggestions.has(query)){
  const choices=nativeChoices('trainer',[{name:'name',value:query,focused:true}]);
  trainerSuggestions.set(query,new Set(choices.map(choice=>choice.value)));
 }
 return trainerSuggestions.get(query);
}

function inspectBattle(row,game){
 const {t,battle,battleLabel}=row;
 const source=[t.source,...(t.extraSources??[])].find(article);
 const location=t.encounterLocation||battleLabel.split(' — ').slice(1).join(' — ');
 const flags=[];
 if(!source)flags.push('needs published source');
 if(!location||/location unverified|archive record|version dependent/i.test(location))flags.push('missing battle location');
 if(t.roster!==true&&/^Battle \d+(?: —|$)/.test(row.choiceLabel??battleLabel))flags.push('unnamed battle stage');
 if(t.team.some(mon=>!trainerMoves(mon).length))flags.push('missing moves');
 const disputedMoves=t.team.flatMap(mon=>mon.disputedMoves?.length?[{pokemon:mon.name,moves:mon.disputedMoves}]:[]);
 if(disputedMoves.length)flags.push('disputed move');
 if(!t.variableLevels&&t.team.some(mon=>mon.level==null&&!mon.possibleLevels?.length))flags.push('level absent or variable');
 if(t.team.some(mon=>!battlePokemonTypes(mon,game).length))flags.push('missing typing');
 if((!t.rentalParty&&!t.variableParty&&!t.team.length)||t.team.length>6)flags.push('unsupported party size');
 const rendered=renderTrainerRecords([row],game,origin,1).embeds;
 if(rendered.length!==Math.min(t.team.length,6)+1)flags.push('party size differs in embed');
 for(const [i,mon] of t.team.slice(0,6).entries()){
  const card=rendered[i+1];
  if(!card.thumbnail?.url&&!flags.includes('missing Pokémon sprite'))flags.push('missing Pokémon sprite');
  if(trainerMoves(mon).length&&!card.description?.includes('**Moves**\n• '))flags.push('recorded moves absent from embed');
  if(mon.possibleLevels?.length&&!card.description?.includes('**Possible levels** · '+mon.possibleLevels.join(', ')))flags.push('recorded level variants absent from embed');
  if(mon.alternateMoves?.length&&!card.description?.includes('**Alternate moves**\n• '))flags.push('alternate moves absent from embed');
 }
 const trainer=titledTrainer(t.name,t.role);
 const slot=mon=>[mon.name,mon.level,trainerMoves(mon).map(move=>move.name)];
 const owners=t.team.some(mon=>mon.trainer)?[...new Set(t.team.map(mon=>mon.trainer??trainer))]:[];
 const ownParty=t.team.filter(mon=>mon.trainer&&trainerKey(mon.trainer)===trainerKey(trainer));
 const opponentParties=owners.length>1?owners.map(owner=>t.team.filter(mon=>(mon.trainer??trainer)===owner).map(slot)):[];
 const alternateLocations=[...(t.alternateLocations??[]),...new Set(Object.values(t.dayLocations??{}))];
 const possibleLevels=t.team.flatMap(mon=>mon.possibleLevels?.length?[{pokemon:mon.name,levels:mon.possibleLevels}]:[]);
 return {battle,trainer,location,locationKey:row.key,label:row.choiceLabel??battleLabel,starter:t.starter??null,
  source:source??t.source??null,party:t.team.map(slot),...(ownParty.length?{ownParty:ownParty.map(slot)}:{}),
  ...(owners.length>1?{opponents:owners.join(' & ')}:{}),
  ...(opponentParties.length?{opponentParties}:{}),
  ...(disputedMoves.length?{disputedMoves}:{}),
  ...(possibleLevels.length?{possibleLevels}:{}),
  ...(alternateLocations.length?{alternateLocations}:{}),flags};
}

const editions=games.map(game=>{
 const lookups=namesFor('trainer',game);
 const sequel=game==='black-2'||game==='white-2';
 const cards=new Map();
 const lookupsByEncounter=new Map();
 const emptyLookups=[];
 const repeatedBattleLabels=[];
 for(const lookup of lookups){
  const stored=trainerRecords(lookup,game);
  const variants=sequel?unovaTrainerModes(stored,lookup):null;
  const records=variants?.records.map(row=>trainerModeCard(row,row.mode))??stored;
  if(!records.length)emptyLookups.push(lookup);
  const modes=variants?.modes.length?variants.modes.map(option=>option.value):[null];
  for(const mode of modes){
   const pageRecords=mode?records.filter(row=>row.mode===mode||row.mode==='all'):records;
   const options=trainerBattles(pageRecords).map(battle=>battle.label.slice(0,100));
   const counts=Map.groupBy(options,label=>label);
   const repeats=[...counts].filter(([,labels])=>labels.length>1).map(([label,labels])=>[label,labels.length]);
   if(repeats.length)repeatedBattleLabels.push({lookup,...(mode?{mode}:{}),repeats});
  }
  for(const row of records){
   const k=JSON.stringify([row.t.name,row.battle,row.mode,row.t.starter,row.t.team]);
   if(!cards.has(k))cards.set(k,inspectBattle(row,game));
   const card=cards.get(k);
   if(!row.t.roster&&!row.t.alternateTrainers?.length&&!/\s(?:&|and|\/)\s/i.test(row.t.name)&&
    !card.flags.includes('missing battle location')){
    const lastWord=nameKey(row.t.name.trim().split(/\s+/).at(-1));
    const stage=areaKey(card.label.split(' — ')[0]);
    const encounter=JSON.stringify([lastWord,areaKey(card.location),stage,partyKey(card.party),card.starter]);
    if(!lookupsByEncounter.has(encounter))lookupsByEncounter.set(encounter,new Map());
    lookupsByEncounter.get(encounter).set(lookup,card);
   }
  }
 }
 const visible=[...cards.values()];
 const possibleDuplicateLookups=[];
 for(const [encounter,lookups] of lookupsByEncounter){
  if(lookups.size<2)continue;
  const [lastWord]=JSON.parse(encounter);
  const suggestions=suggestedTrainerKeys(lastWord);
  const visibleChoices=[...lookups].filter(([key])=>suggestions.has(key));
  if(visibleChoices.length<2)continue;
  possibleDuplicateLookups.push(visibleChoices.map(([key,{trainer,location,label,party,source}])=>({key,trainer,location,label,party,source})));
 }
 const alola=['sun','moon','ultra-sun','ultra-moon'].includes(game);
 const hoenn=['ruby','sapphire','emerald','omega-ruby','alpha-sapphire'].includes(game);
 const unova=['black','white','black-2','white-2'].includes(game);
 const kitakami=game.startsWith('the-teal-mask-');
 const sinnoh=['diamond','pearl','platinum','brilliant-diamond','shining-pearl'].includes(game);
 const johto=['gold','silver','crystal','heartgold','soulsilver'].includes(game);
 const identity=kitakami?value=>listedTrainerKey(value.replace(/^Kitakami Ogre Clan\s+|\s+of the Kitakami Ogre Clan$/i,'')):
  alola?value=>listedTrainerKey(value.replace(/^(?:Aether President|Team Skull(?= Gladion)|Team Plasma(?: Boss)?(?= Ghetsis)|Team Rainbow Rocket(?: Boss)?(?= Giovanni)) /i,'')
   .replace(/^Faba & Employee$/,'Faba & Aether Foundation Employee')):
  unova?value=>listedTrainerKey(value.replace(/^Team Plasma (?:Boss |Member )?(?=Ghetsis$|Colress$|Shadow$)/i,'')
   .replace(/^Clerk [♀♂] /i,'Clerk ').replace(/^Zinzolin & Grunt$/,'Zinzolin & Team Plasma Grunt')):
  game==='legends-arceus'?hisuiName:indigoDisk.includes(game)?
  value=>listedTrainerKey(value.replace(/^(.*) the Student$/i,'$1').replace(/^(?:League Club|Student|BB League Elite Four)\s+/i,'')):
  game==='legends-za'||game==='mega-dimension'?lumioseName:
  hoenn?value=>listedTrainerKey(value.replace(/^(?:Team )?(Aqua|Magma) Grunts?(?:\s+[♀♂])?$/i,'Team $1 Grunt')):listedTrainerKey;
 const partyIdentity=game==='legends-za'||game==='mega-dimension'?party=>partyKey(party.map(([name,level])=>[
  name.replace(/\s*\((?:Male |Female )?Mega(?: [XYZ])?\)|\s*\((?:Male|Female)\)/gi,''),level,
 ])):game==='legends-arceus'?party=>partyKey(party.map(([name,level])=>[
  name.replace(/^Hisuian (.+)$/i,'$1 (Hisuian)').replace(/ \(Hisuian\)$/i,'').replace(/ \(Origin\)$/i,''),level,
 ])):alola?party=>partyKey(party.map(([name,level])=>[
  name.replace(/^Zygarde \(10%\)$/i,'Zygarde').replace(/^Lycanroc \(Midday\)$/i,'Lycanroc')
   .replace(/^Florges \(Yellow Flower\)$/i,'Florges').replace(/^(Silvally|Oricorio) \(.+\)$/i,'$1'),level,
 ])):game==='sword'||game==='shield'||game.startsWith('the-isle-of-armor-')||game.startsWith('the-crown-tundra-')?party=>partyKey(party.map(([name,level])=>[
  name.replace(/^Galarian (.+)$/i,'$1 (Galarian)').replace(/ \(Galar\)$/i,' (Galarian)').replace(/^(Zacian|Zamazenta) \(Crowned\)$/,'$1'),level,
 ])):indigoDisk.includes(game)?party=>partyKey(party.map(([name,level])=>[indigoForms.get(name)??name,level])):
  game==='x'||game==='y'?party=>partyKey(party.map(([name,level])=>[
  name.replace(/^(Meowstic|Pumpkaboo|Gourgeist|Basculin|Pyroar) \(.+\)$/i,'$1'),level,
 ])):partyKey;
 const visibleByTrainer=Map.groupBy(visible.flatMap(card=>[card,...(card.opponents?[{...card,trainer:card.opponents}]:[])]),card=>identity(card.trainer));
 const pending=visible.filter(card=>card.flags.length);
 const flags={};
 for(const row of pending)for(const flag of row.flags)flags[flag]=(flags[flag]??0)+1;
 const pokearthParties=new Map();
 for(const name of referenceTrainerNames(game))for(const row of referenceTrainerBattles(name,game)){
  if(row.t.source.startsWith('https://www.serebii.net/pokearth/'))pokearthParties.set(JSON.stringify([row.battle,row.t.starter,row.t.team]),row);
 }
 for(const row of trainerComparisonBattles(game)){
  if(row.t.source.startsWith('https://www.serebii.net/pokearth/'))pokearthParties.set(JSON.stringify([row.battle,row.t.starter,row.t.team]),row);
 }
 function matchingParties(location,trainer,party,details){
  const locationId=areaKey(location);
  const unqualifiedSeaSpecies=sinnoh?['Shellos','Gastrodon'].filter(species=>
   party.some(([name])=>name===species)&&party.every(([name])=>!name.startsWith(species+' ('))):[];
  const comparisonIdentity=unqualifiedSeaSpecies.length?team=>partyIdentity(team.map(([name,...slot])=>{
   const species=name.replace(/ \((?:West|East) Sea\)$/,'');
   return [unqualifiedSeaSpecies.includes(species)?species:name,...slot];
  })):partyIdentity;
  if(sinnoh){
   if((locationId==='pastoriagym'||locationId==='battleground')&&/^(?:(?:Gym )?Leader )?Wake$/.test(trainer))trainer='Crasher Wake';
   const galactic=trainer.match(/^(?:Commander|(?:Team )?Galactic(?: Commander| Boss)?) (Jupiter|Saturn|Cyrus)$/);
   const hq=locationId==='veilstonegalacticbuilding'?'Team Galactic HQ':
    locationId==='eternagalacticbuilding'?'Team Galactic Eterna Building':
    locationId==='lakevalor'&&galactic?.[1]==='Saturn'?'Valor Cavern':null;
   if(galactic&&hq){
    const name=galactic[1];
    return matchingParties(hq, name==='Cyrus'?'Team Galactic Boss Cyrus':'Team Galactic Commander '+name,party,details);
   }
   // Pokéarth lists the gate fight with the city on its west side.
   if(game==='platinum'&&locationId==='hearthomecity'&&identity(trainer)==='barry'){
    return matchingParties('Route 209',trainer,party,details);
   }
   if(locationId.startsWith('victoryroad')){
    if(/^Double Team (?:Pat (?:&|and) Jo|Jo (?:&|and) Pat)$/.test(trainer)){
     trainer='Double Team '+(game==='platinum'?'Pat & Jo':'Jo & Pat');
    }
    const cards=(visibleByTrainer.get(identity(trainer))??[]).filter(row=>row.locationKey==='victory-road'&&
     (locationId==='victoryroad'||areaKey(row.location)===locationId));
    const matches=cards.map(row=>row.party).filter(team=>comparisonIdentity(team)===comparisonIdentity(party));
    return {matches,reason:cards.length?'party differs':'trainer or venue does not match a visible card'};
   }
  }
  if(['brilliant-diamond','shining-pearl'].includes(game)&&locationId==='sevenstarsrestaurant'&&
   ['Madame Rebecca','Gentleman Leonardo'].includes(trainer)){
   const matches=visible.filter(row=>row.locationKey==='seven-stars-restaurant'&&row.opponents?.split(' & ').includes(trainer))
    .flatMap(row=>row.opponentParties??[]).filter(team=>partyIdentity(team)===partyIdentity(party));
   if(matches.length)return {matches,reason:'party differs'};
  }
  if(locationId==='teamrockethq'&&['gold','silver','crystal','heartgold','soulsilver'].includes(game)){
   const opponent=trainer==='Rocket Executive'?'Team Rocket Executive':trainer;
   const matches=visible.filter(row=>row.locationKey==='team-rocket-hq'&&(!details?.floor||row.location.endsWith(details.floor))&&
    (identity(row.trainer)===identity(opponent)||trainer==='Ariana & Grunt'&&row.opponents==='Team Rocket Executive Ariana & Team Rocket Grunt'))
    .map(row=>row.party).filter(team=>partyIdentity(team)===partyIdentity(party));
   if(matches.length)return {matches,reason:'party differs'};
  }
  if(unova&&locationId==='nimbasacity'&&trainer==='Nate & Rosa'){
   const matches=visible.filter(row=>row.locationKey==='nimbasa-city'&&row.label.startsWith('Multi Battle Partner')&&
    ['Nate','Rosa'].includes(row.trainer.replace(/^Pokémon Trainer /,''))).map(row=>row.party).filter(team=>partyIdentity(team)===partyIdentity(party));
   if(matches.length)return {matches,reason:'party differs'};
  }
  if(unova&&locationId==='striatoncity'&&/^PKMN Trainer (Cilan|Chili|Cress)$/.test(trainer)){
   const name=trainer.split(' ').at(-1);
   const matches=visible.filter(row=>row.locationKey==='striaton-city'&&row.opponents?.split(' & ').includes(name))
    .flatMap(row=>row.opponentParties??[]).filter(team=>partyIdentity(team)===partyIdentity(party));
   if(matches.length)return {matches,reason:'party differs'};
  }
  if(unova&&locationId==='accumulatown'&&trainer==='Lass Diana'){
   const matches=(visibleByTrainer.get(identity(trainer))??[]).filter(row=>row.locationKey==='accumula-town')
    .map(row=>row.party.map(([name,level,moves],i)=>[name,i===0&&level===null?65:level,moves]))
    .filter(team=>partyIdentity(team)===partyIdentity(party));
   if(matches.length)return {matches,reason:'party differs'};
  }
  if(game==='yellow'&&trainer==='Rocket'&&['mtmoon','pokemontower','rockethideout','silphco'].includes(locationId)){
   const matches=(visibleByTrainer.get(identity('Jessie & James'))??[]).filter(row=>venueKey(row.location)===locationId)
    .map(row=>row.party).filter(team=>partyIdentity(team)===partyIdentity(party));
   if(matches.length)return {matches,reason:'party differs'};
  }
  if(game==='lets-go-pikachu'||game==='lets-go-eevee'){
   if(locationId==='diglettscave'&&trainer==='Hiker Collin')trainer='Hiker Colin';
   if(locationId==='silphco'&&trainer==='Archer & Grunt'){
    const matches=visible.filter(row=>row.locationKey==='silph-co'&&row.trainer==='Team Rocket Admin Archer'&&
     row.opponents?.includes('Team Rocket Grunt')).map(row=>row.party).filter(team=>partyIdentity(team)===partyIdentity(party));
    if(matches.length)return {matches,reason:'party differs'};
   }
  }
  if(['gold','silver','crystal'].includes(game)){
   if(locationId==='route42'&&trainer==='Fisher Chris/Tully')trainer='Fisher Tully';
   if(locationId==='cherrygrovecity'&&trainer==='???')trainer='Silver';
  }
  if(['ruby','sapphire','emerald'].includes(game)){
   if(locationId==='sstidal'&&trainer==='Gentleman Tucker/Micah')trainer='Gentleman Tucker';
   if(locationId==='sstidal'&&trainer==='Lady Anette/Naomi')trainer='Lady Anette';
   if(locationId==='route124'&&game!=='emerald'&&trainer==='Sis and Bro Lila & Roy')trainer='Sis and Bro Rita & Sam';
   if(locationId==='route111'&&trainer==='Interviewer Gabby and Ty')trainer='Interviewer Gabby & Ty';
  }
  if((game==='omega-ruby'||game==='alpha-sapphire')&&['meteorfalls','southernisland'].includes(locationId)){
   const pairedAdmin=trainer.match(/^(Tabitha|Courtney|Shelly|Matt) & Grunt$/)?.[1];
   if(pairedAdmin){
    const team=game==='omega-ruby'?'Team Magma':'Team Aqua';
    trainer=`${team} Admin ${pairedAdmin} & ${team} Grunt`;
   }
  }
  if(game==='platinum'&&locationId==='fightarea'&&trainer==='Flint & Volkner'){
   const matches=visible.filter(row=>areaKey(row.location)==='fightarea'&&/^(?:Elite Four Flint|Gym Leader Volkner)$/.test(row.trainer))
    .map(row=>row.party).filter(team=>partyIdentity(team)===partyIdentity(party));
   return {matches,reason:'trainer or venue does not match a visible card'};
  }
  if(game==='brilliant-diamond'||game==='shining-pearl'){
   if(locationId==='route209'&&trainer==='Young Couple Sue and Ty')trainer='Young Couple Ty & Sue';
   if(locationId==='route213'&&trainer==='Swimmer Sheltin')trainer='Swimmer Shelton';
   if(locationId==='route213'&&trainer==="GAME FREAK's Morimoto"){
    trainer='GAME FREAK Morimoto';
    return matchingParties('Hotel Grand Lake',trainer,party);
   }
   if(locationId==='spearpillar'&&trainer==='Mars & Jupiter'){
    const cards=visible.filter(row=>areaKey(row.location)==='spearpillar'&&row.opponents==='Mars & Jupiter');
    const matches=cards.map(row=>row.party).filter(team=>partyIdentity(team)===partyIdentity(party));
    return {matches,reason:cards.length?'party differs':'trainer or venue does not match a visible card'};
   }
  }
  if(['black','white','black-2','white-2'].includes(game)){
   if(trainer==='Team Plasma N'||trainer==='Team Plasma Ghetsis')trainer=trainer.slice('Team Plasma '.length);
   if(locationId==='casteliacity'&&trainer==='PKMN Trainer Bianca')return matchingParties('Castelia Gate',trainer,party,details);
  }
  if(alola&&locationId==='aetherparadise'&&trainer==='Faba & Employee'){
   const matches=visible.filter(row=>areaKey(row.locationKey)===locationId&&row.opponents==='Faba & Aether Foundation Employee')
    .map(row=>row.party).filter(team=>partyIdentity(team)===partyIdentity(party));
   return {matches,reason:'trainer or venue does not match a visible card'};
  }
  if((game==='sword'||game==='shield')&&locationId==='rosetower'&&/^Macro Cosmos['’]s /.test(trainer)){
   const owner=trainer.slice("Macro Cosmos's ".length);
   const matches=visible.filter(row=>areaKey(row.locationKey)===locationId&&row.opponents?.split(' & ').includes(owner))
    .flatMap(row=>row.opponentParties).filter(team=>partyIdentity(team)===partyIdentity(party));
   if(matches.length)return {matches,reason:'party differs'};
  }
  if((game==='sword'||game==='shield')&&locationId==='wyndon'&&trainer==='League Staff Isaac'){
   // The area table omits Rotom's forms, which Pokéarth identifies by sprite and type.
   const matches=(visibleByTrainer.get(identity(trainer))??[]).filter(row=>row.locationKey==='wyndon')
    .map(row=>row.party.map(([name,level,moves])=>[name.replace(/^Rotom \((Mow|Wash|Heat)\)$/,'Rotom'),level,moves]))
    .filter(team=>partyIdentity(team)===partyIdentity(party));
   if(matches.length)return {matches,reason:'party differs'};
  }
  if((game==='sword'||game==='shield')&&((trainer==='Team Yell Grunt'&&['motostoke','galarmineno2','spikemuth','spikemuthgym'].includes(locationId))||
     (trainer==='Gym Trainer Joshua'&&['spikemuth','spikemuthgym'].includes(locationId)))){
   const matches=visible.filter(row=>[areaKey(row.locationKey),areaKey(row.location)].includes(locationId)&&
    (row.trainer===trainer||row.opponents?.split(' & ').includes(trainer)))
    .flatMap(row=>[row.party,...(row.opponentParties??[])]).filter(team=>partyIdentity(team)===partyIdentity(party));
   if(matches.length)return {matches,reason:'party differs'};
  }
  if((game==='x'||game==='y')&&['Trevor & Tierno','Bryony & Celosia'].includes(trainer)){
   const pair=name=>name?.split(' & ').sort().join(' & ');
   const matches=visible.filter(row=>areaKey(row.locationKey)===locationId&&pair(row.opponents)===pair(trainer))
    .map(row=>row.party).filter(team=>partyIdentity(team)===partyIdentity(party));
   return {matches,reason:'trainer or venue does not match a visible card'};
  }
  if(game==='legends-arceus'&&trainer==='Rei & Akari'){
   const matches=visible.filter(row=>['rei','akari'].includes(identity(row.trainer))&&areaKey(row.locationKey)===locationId)
    .map(row=>row.party).filter(team=>partyIdentity(team)===partyIdentity(party));
   return {matches,reason:'party differs'};
  }
  if((game==='scarlet'||game==='violet')&&locationId==='southprovinceareaone'&&trainer==='Pokémon Trainer Nemona'){
   return matchingParties('Poco Path',trainer,party,details);
  }
  if((game==='scarlet'||game==='violet')&&['naranjaacademy','uvaacademy'].includes(locationId)&&identity(trainer)==='penny'&&
   party.some(([name,level])=>name==='Sylveon'&&level===63)){
   return matchingParties('Academy Schoolyard','Penny',party,details);
  }
  if((game==='legends-za'||game==='mega-dimension')&&details?.royaleStage){
   const candidates=/^Team MZ Taunie\s*\/\s*Urbain$/i.test(trainer)?
    ['taunie','urbain'].flatMap(name=>visibleByTrainer.get(name)??[]):visibleByTrainer.get(identity(trainer))??[];
   const matches=candidates.filter(row=>
    (details.royaleStage==='Promotion Match'&&row.label.startsWith('Rank '+details.royaleRank+' Promotion Match')||
     details.royaleRank==='INFINITY'&&row.locationKey==='quasartico-inc'&&row.label.startsWith('Infinite Z-A Royale')))
    .map(row=>row.party).filter(team=>partyIdentity(team)===partyIdentity(party));
   if(matches.length)return {matches,reason:'party differs'};
  }
  const factionHideout=hoenn&&locationId==='aquamagmahideout'&&trainer.match(/\b(Aqua|Magma) Grunts?\b/i)?.[1];
  const matchingLocation=factionHideout?areaKey('Team '+factionHideout+' Hideout'):locationId;
  const atVenue=row=>[areaKey(row.location),venueKey(row.location),areaKey(row.locationKey),
   ...(row.alternateLocations??[]).map(areaKey)].includes(matchingLocation);
  const signature=comparisonIdentity(party);
  if(game.startsWith('the-teal-mask-')){
   // Pokéarth lists some Mochi Mayhem opponents separately from their partners.
   const owner=trainerKey(trainer.replace(/^(?:Grandfather|Grandmother|Grandpa|Grandma) /i,''));
   const matches=visible.filter(row=>row.opponentParties&&atVenue(row)).flatMap(row=>
    row.opponentParties.filter((team,index)=>trainerKey(row.opponents.split(' & ')[index])===owner&&comparisonIdentity(team)===signature));
   if(matches.length)return {matches,reason:'party differs'};
  }
  const listed=(visibleByTrainer.get(identity(trainer))??[]).filter(row=>atVenue(row)&&
   (!(sinnoh||johto)||!details?.room||row.location.endsWith(', '+details.room))&&
   (!details?.solitudeRequirement||row.label.endsWith(' · '+details.solitudeRequirement)));
  const matches=listed.flatMap(row=>[row.party,row.ownParty,...(row.opponentParties??[])].filter(team=>team&&comparisonIdentity(team)===signature));
  return {matches,reason:listed.length?'party differs':'trainer or venue does not match a visible card'};
 }
 function compareParty(location,trainer,party,source,details){
  const {matches,reason}=matchingParties(location,trainer,party,details);
  if(matches.length)return null;
  const discrepancy={trainer,location,party,source,reason,...(details?.localization?{localization:details.localization}:{})};
  const reviewed=reviewedPublishedPartyDifferences.find(row=>row.editions.includes(game)&&row.trainer===trainer&&
   row.location===location&&row.source===source&&partyIdentity(row.published)===partyIdentity(party));
  if(reviewed&&matchingParties(location,trainer,reviewed.displayed,details).matches.length){
   return {...discrepancy,reason:'published sources disagree',displayedParty:reviewed.displayed,corroboratingSources:reviewed.evidence};
  }
  return discrepancy;
 }
 const pokearthUnmatched=[...pokearthParties.values()].map(({t})=>{
  // The Pokéarth League table shows Alolan Ninetales's sprite and Ice/Fairy typing under the species name.
  const kukuiLeague=alola&&t.name==='Kukui'&&areaKey(t.encounterLocation)==='pokemonleague';
  const party=t.team.map(mon=>[kukuiLeague&&mon.name==='Ninetales'?'Ninetales (Alolan)':
   alola&&((mon.name==='Raichu'&&mon.id===10100)||(mon.name==='Meowth'&&mon.id===10107))?mon.name+' (Alolan)':mon.name,
   mon.level]);
  return compareParty(t.encounterLocation,titledTrainer(t.name,t.role),party,t.source);
 }).filter(Boolean);
 const wiki=wikiByGame.get(game)??[];
 const publishedUnmatched=wiki.map(([,location,trainer,party,source,details])=>compareParty(location,trainer,party,source,details)).filter(Boolean);
 const documentedMoves=team=>JSON.stringify(team.map(([name,level,moves])=>
  [partyIdentity([[name,level]]),moves.map(moveKey).sort()]).sort());
 let bulbapediaMoveComparisons=0;
 const publishedMoveDiscrepancies=[];
 for(const [,location,trainer,party,source,details] of wiki){
  if(!details?.moves?.every(moves=>moves.length))continue;
  const {matches}=matchingParties(location,trainer,party,details);
  if(!matches.length)continue;
  bulbapediaMoveComparisons++;
  const expected=party.map(([name,level],i)=>[name,level,details.moves[i]]);
  if(!matches.some(team=>documentedMoves(team)===documentedMoves(expected))){
   publishedMoveDiscrepancies.push({trainer,location,source,expected,recorded:matches});
  }
 }
 return {game,lookups:lookups.length,partyVariants:visible.length,withPublishedCitation:visible.filter(row=>article(row.source)).length,
  flaggedVariants:pending.length,flags,pokearthParties:pokearthParties.size,pokearthMatches:pokearthParties.size-pokearthUnmatched.length,
  bulbapediaParties:wiki.length,bulbapediaMatches:wiki.length-publishedUnmatched.length,complete:false,
  bulbapediaMoveComparisons,emptyLookups,repeatedBattleLabels,possibleDuplicateLookups,
  pokearthUnmatched,publishedUnmatched,publishedMoveDiscrepancies,cards:visible};
});

const summary=editions.map(({game,lookups,partyVariants,withPublishedCitation,flaggedVariants,flags,pokearthParties,pokearthMatches,bulbapediaParties,bulbapediaMatches,bulbapediaMoveComparisons,publishedMoveDiscrepancies,possibleDuplicateLookups,emptyLookups})=>
 ({game,lookups,partyVariants,withPublishedCitation,flaggedVariants,withoutMoves:flags['missing moves']??0,disputedMoves:flags['disputed move']??0,
  withoutVenue:flags['missing battle location']??0,pokearthParties,pokearthMatches,bulbapediaParties,bulbapediaMatches,
  bulbapediaMoveComparisons,bulbapediaMoveDiscrepancies:publishedMoveDiscrepancies.length,
  possibleDuplicateLookups:possibleDuplicateLookups.length,emptyLookups:emptyLookups.length}));
if(args.includes('--json')){
 const {battles:_,...inventoryStatus}=inventory??{};
 console.log(JSON.stringify({inventory:inventoryStatus,editions}));
}else console.table(summary);
if(args.includes('--strict')&&editions.some(edition=>!edition.complete))process.exitCode=1;
