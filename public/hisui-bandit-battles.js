const pokearth='https://www.serebii.net/pokearth/hisui/';
const banditGuide='https://www.serebii.net/legendsarceus/missfortune.shtml';
const beforeCredits='Wandering Rematch (Before the credits)';
const afterCredits='Wandering Rematch (After the credits)';
const roamingConditions=[
 'Random encounter after completing Mission 10, “The Lordless Island”. Return to Jubilife Village and re-enter for another chance to find the bandit.',
 'Random encounter after completing Mission 18, “The Counterpart”. Return to Jubilife Village and re-enter for another chance to find the bandit.',
];

const fieldRegions=[
 ['obsidian-fieldlands','Obsidian Fieldlands'],
 ['crimson-mirelands','Crimson Mirelands'],
 ['cobalt-coastlands','Cobalt Coastlands'],
 ['coronet-highlands','Coronet Highlands'],
 ['alabaster-icelands','Alabaster Icelands'],
];

const moltenArena='In Mission 10, “The Lordless Island”, during the rescue of Palina’s Growlithe.';
const storyStages=['First Battle','Second Battle'];
const sisters=[
 {
  name:'The Bandit Charm',wiki:'Charm_(Hisui)',portrait:'f/f7/VSCharm.png',japanese:'omatsu',
  story:[
   ['9cabda57deab1942','molten-arena','Molten Arena',moltenArena+' Battle Clover and Coin first.',
    [['Rhydon',34,'Stealth Rock|Bulldoze|Rock Slide'],['Gengar',35,'Dark Pulse|Hypnosis|Hex|Venoshock']]],
   ['00ce177b547d799e','primeval-grotto','Primeval Grotto',
    'In Mission 18, “The Counterpart”, at the Origin Ore deposit after catching Dialga or Palkia.',
    [['Rhydon',61,'Stealth Rock|Bulldoze|High Horsepower'],['Gengar',62,'Dark Pulse|Hypnosis|Shadow Ball']]],
  ],
  places:[
   ['deertrack-heights','Deertrack Heights','On the cliff overlooking Nature’s Pantry.'],
   ['sludge-mound','Near Sludge Mound','Between Scarlet Bog and Sludge Mound.'],
   ['castaway-shore','Near Castaway Shore','On the ridge below Veilstone Cape.'],
   ['clamberclaw-cliffs','Clamberclaw Cliffs','Below the cliffs, north of Highlands Camp.',
    ['639410737be901da','19cdb9af9f672201'],
    ['05f4ad99ac1a7cf6','cc2a5870b60b7260','aaf74f3114ff3a33','df15bd1039b90a94','27f15c498990611b','106a54dd63489164','aa201a967b94bd05','f5211ae0a153a09c']],
   ['icebound-falls','Icebound Falls','Across the cliffs from Avalanche Slopes.'],
  ],
  roaming:[
   [['Rhydon',[37,40],'Stealth Rock|Bulldoze|High Horsepower'],['Gengar',[38,41],'Dark Pulse|Hypnosis|Hex']],
   [['Rhydon',[43,46,49,52,55,58,61,64],'Stealth Rock|Bulldoze|High Horsepower'],
    ['Gengar',[44,47,50,53,56,59,62,65],'Dark Pulse|Hypnosis|Shadow Ball']],
  ],
 },
 {
  name:'The Bandit Clover',wiki:'Clover',portrait:'f/f6/VSClover.png',japanese:'otake',
  story:[
   ['a6ed528a0d0bc0b3','molten-arena','Molten Arena',moltenArena+' Clover is the first sister you battle here.',
    [['Abomasnow',35,'Icicle Crash|Energy Ball|Ice Shard']]],
  ],
  places:[
   ['natures-pantry','Nature’s Pantry','Below the cliff where Charm can appear.'],
   ['cottonsedge-prairie','Cottonsedge Prairie','In the flower fields.',
    ['e7f622163640ee1c','c6905f7018656e05'],
    ['0ad510a3e2001564','c3a4a95c930ad412','738d61663c9d7d96','ea426dd6860dfbe5','faf49874c503e317','502b261c06cdde0f','1014d88f7f195cf3','96d4c2bff4289ba3']],
   ['hideaway-bay','Hideaway Bay','Near the coastal cove.',
    ['5d971224802d1c68','2388e57070ba2708'],
    ['160b4c6bf268a211','7bcb83082490c64f','1dbfd467a67c8206','ca4d32feb394353b','29affa4854a5e0f4','39db44bfb256acfd','3c0a20032953a8a9']],
   ['wayward-wood','Wayward Wood','South of Ancient Quarry.'],
   ['avaluggs-legacy','Near Avalugg’s Legacy','Between Avalugg’s Legacy and Bonechill Wastes.'],
  ],
  roaming:[
   [['Abomasnow',[38,41],'Icicle Crash|Energy Ball|Ice Shard']],
   [['Abomasnow',[44,47,50,53,56,59,62,65],'Icicle Crash|Wood Hammer|Ice Shard']],
  ],
 },
 {
  name:'The Bandit Coin',wiki:'Coin_(Hisui)',portrait:'4/48/VSCoin.png',japanese:'oume',
  story:[
   ['b055816b0416e4fe','golden-lowlands','Golden Lowlands',
    'In Mission 8, “Arezu’s Predicament”, while recovering the Wall Fragment for the Solaceon Ruins.',
    [['Toxicroak',23,'Venoshock|Rock Smash']]],
   ['b016f656420dfda4','molten-arena','Molten Arena',moltenArena+' Battle Clover first.',
    [['Toxicroak',34,'Poison Jab|Mud Bomb|Rock Smash']]],
  ],
  places:[
   ['deertrack-path','Deertrack Path','On the southern climb toward Heights Camp.'],
   ['gapejaw-bog','Near Gapejaw Bog','West of Gapejaw Bog.'],
   ['spring-path','Spring Path','On the southern cliffs.'],
   ['celestica-trail','Near Celestica Trail','South of Celestica Trail.',
    ['4d96148a1037abc9','90887b60385f95d3','fbf856427e49f890'],
    ['fe93a40bc2b72a9e','167f128ae11b9316','4644cfc2808d19eb','5c446d0f72919ad7','c9ca3cd3ab452e5d','bd3575d9ff18d3f7','48f20c8e5bc5d660']],
   ['avalanche-slopes','Avalanche Slopes','On the north side of Avalanche Slopes.',
    ['33b93d57d9ce46d4','33da9afbcbda3fb8','875637122e096bc0'],
    ['abee3ee15e10d668','a8e210c26a2d7374','e46ea8bb0e4ffe76','48bb8bd6e0e09d1e','96ed476d977ee47c','0a3fc858a42a810c','2e1f5b580f733117']],
  ],
  roaming:[
   [['Toxicroak',[37,40,43],'Poison Jab|Earth Power|Rock Smash']],
   [['Toxicroak',[46,49,52,55,58,61,64],'Poison Jab|Earth Power|Close Combat']],
  ],
 },
];

const battleTeam=party=>party.map(([name,level,moves])=>({
 name,...(Array.isArray(level)?{possibleLevels:level}:{level}),moves:moves.split('|').map(name=>({name})),
}));
const referenceAliases=ids=>ids.map(id=>'reference:'+id);

export const hisuiBanditBattles=sisters.flatMap(({name,wiki,portrait:asset,japanese,story,places,roaming})=>{
 const article='https://bulbapedia.bulbagarden.net/wiki/'+wiki;
 const portrait='https://archives.bulbagarden.net/media/upload/thumb/'+asset+'/150px-'+asset.split('/').at(-1);
 const shared={name,games:['legends-arceus'],portrait,sourcedRival:true};
 const storyBattles=story.map(([id,location,area,condition,party],index)=>({
  ...shared,order:index+1,location,area,encounterLocation:area,battleKind:storyStages[index],condition,
  source:article+(index===0?'#First_battle':'#Second_battle'),
  extraSources:[pokearth+location.replaceAll('-','')+'.shtml',banditGuide],
  team:battleTeam(party),battleAliases:referenceAliases([id]),
 }));
 const rematches=places.flatMap(([location,landmark,directions,earlyIds=[],lateIds=[]],index)=>{
  const [region,label]=fieldRegions[index];
  const area=landmark+', '+label;
  const extraSources=[banditGuide,'https://pente.koro-pokemon.com/legendsarceus/trainer-'+japanese+'.shtml',
   'https://www.gamerguides.com/pokemon-legends-arceus/maps/'+region+'/miss-fortune-sisters'];
  return [beforeCredits,afterCredits].map((battleKind,phase)=>({
   ...shared,order:3+index*2+phase,location,alternateLocations:[region],area,encounterLocation:area,battleKind,
   menuLabel:name+(phase?' (After the credits)':' (Before the credits)'),
   condition:directions+' '+roamingConditions[phase],source:article+'#Rematches',extraSources,
   team:battleTeam(roaming[phase]),battleAliases:referenceAliases([earlyIds,lateIds][phase]),
  }));
 });
 return [...storyBattles,...rematches];
});

const replacedReferences=new Set(hisuiBanditBattles.flatMap(record=>record.battleAliases).map(alias=>alias.slice('reference:'.length)));
export const retiredHisuiBanditReference=(game,id)=>game==='legends-arceus'&&replacedReferences.has(id);
