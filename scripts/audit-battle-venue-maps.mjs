// Audit playable Gyms and the published rooms of endgame League venues by edition.
import {gymVenuesByBundle} from '../public/battle-venue-index.js';
import {mapsFor} from '../public/map-assets.js';
import {worldDirectory} from '../public/world-directory.js';
import {mapGameBundles} from '../src/map-game-bundles.js';

const room = (name,pattern) => ({name,pattern});
const lobby = room('Lobby',/league lobby|entrance room|central chamber|league Pokémon Center/i);
const champion = room('Champion room',/champion[’'s ]*(?:room|chamber)|radiant chamber|cynthia[’'s ]*chamber/i);
const hall = room('Hall of Fame',/hall of fame/i);
const chamber = name => room(name+' chamber',new RegExp(name+"(?:[’']s)? chamber",'i'));
const indigo = ['indigo-plateau',[lobby,...['Lorelei','Bruno','Agatha','Lance'].map(chamber),champion,hall]];
const johto = ['indigo-plateau',[lobby,...['Will','Koga','Bruno','Karen'].map(chamber),champion,hall]];
const hoenn = ['hoenn-pokemon-league',[lobby,...['Sidney','Phoebe','Glacia','Drake'].map(chamber),champion,hall]];
const sinnoh = ['pokemon-league',[lobby,...['Aaron','Bertha','Flint','Lucian'].map(chamber),champion,hall]];
const unova = ['unova-pokemon-league',[lobby,...['Shauntal','Grimsley','Caitlin','Marshal'].map(chamber),champion,hall]];
const alola = (first) => ['alola-pokemon-league',[lobby,...[first,'Olivia','Acerola','Kahili'].map(chamber),champion]];
const galar = ['wyndon-stadium',[room('Stadium lobby',/lobby|reception/i),room('Champion Cup arena',/arena|battle court/i)]];
const leagues = {
  rby:indigo,'rbg-jp':indigo,gsc:johto,rs:hoenn,emerald:hoenn,frlg:indigo,hgss:johto,
  dp:sinnoh,platinum:sinnoh,bdsp:sinnoh,bw:unova,b2w2:unova,oras:hoenn,
  xy:['kalos-pokemon-league',[lobby,...['Blazing','Flood','Ironworks','Dragonmark'].map(chamber),champion,hall]],
  sm:alola('Hala'),usum:alola('Molayne'),lgpe:indigo,swsh:galar,
  sv:['pokemon-league',[room('Entrance room',/entrance room|league lobby/i),room('Elite Test room',/elite test/i),
    room('Champion rooftop',/rooftop|geeta.*arena/i)]],
};
const leagueSources = {
  'indigo-plateau':'Indigo_Plateau#Superstructure',
  'hoenn-pokemon-league':'Pokémon_League_(Hoenn)',
  'unova-pokemon-league':'Pokémon_League_(Unova)#Layout',
  'kalos-pokemon-league':'Pokémon_League_(Kalos)',
  'alola-pokemon-league':'Pokémon_League_(Alola)#Structure',
  'wyndon-stadium':'Wyndon_Stadium',
};

const gymRoomsByBundle = {
  gsc:{'blackthorn-gym':['1F','2F']},
  rs:{'lavaridge-gym':['1F','B1F'],'sootopolis-gym':['1F','B1F']},
  emerald:{'lavaridge-gym':['1F','B1F'],'sootopolis-gym':['1F','B1F']},
  oras:{'lavaridge-gym':['1F','B1F'],'sootopolis-gym':['1F','B1F']},
  dp:{'canalave-gym':['1F','2F','3F','4F'],'sunyshore-gym':['First room','Second room','Third room']},
  platinum:{'canalave-gym':['1F','2F','3F','4F'],'sunyshore-gym':['First room','Second room','Third room']},
  bw:{'nacrene-gym':['Library','Basement'],'driftveil-gym':['Main','Bottom']},
  b2w2:{'castelia-gym':['Main','Top floor']},
  xy:{'santalune-gym':['1F','B1F'],'lumiose-gym':['1F','2F','3F','4F','5F','6F']},
};

function gymRooms(bundle,venue){
  if(bundle==='sv')return [room('Gym reception',/reception|lobby/i),room('Battle court',/battle court|arena/i)];
  if(bundle==='swsh')return [room('Gym mission area',/mission/i),room('Battle court',/battle court|arena/i)];
  const floors=gymRoomsByBundle[bundle]?.[venue];
  if(floors)return floors.map(floor=>room(floor,
    floor==='Main'?/Gym$/i:floor==='1F'&&venue==='santalune-gym'?/Santalune Gym (?:1F )?view/i:new RegExp('\\b'+floor+'\\b','i')
  ));
  return [room('Gym interior or court',/gym(?!.*(?:exterior|outside|entrance|leader area|guide|viewpoint))|mission area/i)];
}

const results=[];
function examine(game,venue,type,target){
  const matches=mapsFor(venue,game).filter(asset=>asset.kind!=='locator'&&target.pattern.test(asset.title));
  const status=matches.some(asset=>asset.kind!=='view')?'layout':matches.length?'view':'missing';
  const article=leagueSources[venue]??(venue==='pokemon-league'?
    (game==='scarlet'||game==='violet'?'Pokémon_League_(Paldea)':'Pokémon_League_(Sinnoh)'):null);
  const source=article?'https://bulbapedia.bulbagarden.net/wiki/'+article:worldDirectory[venue]?.source;
  results.push({game,venue,type,section:target.name,status,files:matches.map(asset=>asset.file),
    source});
}

for(const bundle of mapGameBundles){
  for(const game of bundle.editions){
    for(const venue of gymVenuesByBundle[bundle.key]??[]){
      for(const target of gymRooms(bundle.key,venue))examine(game,venue,'Gym',target);
    }
    const league=leagues[bundle.key];
    if(league)for(const target of league[1])examine(game,league[0],'League',target);
  }
  if(bundle.key==='sv'){
    for(const game of bundle.versions.filter(id=>id.startsWith('the-indigo-disk-'))){
      for(const place of ['savanna','coastal','canyon','polar','central']){
        examine(game,place+'-plaza','League',room('BB League battle court',/plaza/i));
      }
    }
  }
}

if(process.argv.includes('--json'))console.log(JSON.stringify(results,null,2));
else{
  const groups=Map.groupBy(results,row=>row.game);
  console.table([...groups].map(([game,rows])=>({
    game,layouts:rows.filter(r=>r.status==='layout').length,views:rows.filter(r=>r.status==='view').length,
    missing:rows.filter(r=>r.status==='missing').length,
  })));
}
if(process.argv.includes('--strict')&&results.some(row=>row.status!=='layout'))process.exitCode=1;
