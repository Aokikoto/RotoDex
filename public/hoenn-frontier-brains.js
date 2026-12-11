// Emerald Frontier Brain matchups, moves, items and stat spreads.
// https://bulbapedia.bulbagarden.net/wiki/Battle_Frontier_(Generation_III)
// https://www.serebii.net/emerald/frontier.shtml
const trainers=[
 ["Noland","Factory Head","Knowledge","Battle Factory","factory","c/c2/Spr_E_Noland.png",[
  ["21st Single Battle of a win streak, in round 3. Noland draws three random Pokémon from that round’s rental pool. The Pokémon have 15 IVs in every stat."],
  ["42nd Single Battle of a win streak, in round 6. Noland draws three random Pokémon from that round’s rental pool. The Pokémon have 31 IVs in every stat."],
 ]],
 ["Greta","Arena Tycoon","Guts","Battle Arena","arena","f/fc/Spr_E_Greta.png",[
  ["28th Single Battle of a win streak.","75a87d72422caa04",[
   [214,"Heracross","Salac Berry","Megahorn|Rock Tomb|Endure|Reversal","Jolly",[106,152,0,0,0,100]],
   [197,"Umbreon","Leftovers","Body Slam|Confuse Ray|Psychic|Faint Attack","Calm",[152,0,100,152,106,0]],
   [292,"Shedinja","BrightPowder","Shadow Ball|Return|Confuse Ray|Aerial Ace","Adamant",[0,252,6,0,0,252]],
  ]],
  ["56th Single Battle of a win streak.","dd0f389fa1b9753b",[
   [197,"Umbreon","Chesto Berry","Double-Edge|Confuse Ray|Rest|Psychic","Calm",[252,0,0,252,6,0]],
   [94,"Gengar","Leftovers","Psychic|Hypnosis|Dream Eater|Destiny Bond","Modest",[252,0,252,6,0,0]],
   [286,"Breloom","Lum Berry","Spore|Focus Punch|Giga Drain|Headbutt","Jolly",[6,252,0,0,0,252]],
  ]],
 ]],
 ["Tucker","Dome Ace","Tactics","Battle Dome","dome","b/bd/Spr_E_Tucker.png",[
  ["Final of the fifth consecutive Singles tournament. Each trainer chooses two Pokémon from their three-Pokémon lineup.","5b561cec11ce2a12",[
   [260,"Swampert","Focus Band","Surf|Earthquake|Ice Beam|Counter","Brave",[152,152,106,100,0,0]],
   [373,"Salamence","Lum Berry","Earthquake|Brick Break|Dragon Claw|Aerial Ace","Adamant",[152,152,106,0,0,100]],
   [6,"Charizard","White Herb","Overheat|Rock Slide|Aerial Ace|Earthquake","Quiet",[100,152,106,0,0,152]],
  ]],
  ["Final of the tenth consecutive Singles tournament. Each trainer chooses two Pokémon from their three-Pokémon lineup.","fcd82daecab9989d",[
   [260,"Swampert","Leftovers","Surf|Earthquake|Ice Beam|Mirror Coat","Brave",[252,252,6,0,0,0]],
   [376,"Metagross","Quick Claw","Psychic|Meteor Mash|Earthquake|Protect","Brave",[252,252,6,0,0,0]],
   [380,"Latias","Chesto Berry","Thunderbolt|Psychic|Calm Mind|Rest","Modest",[252,0,252,0,0,6]],
  ]],
 ]],
 ["Spenser","Palace Maven","Spirits","Battle Palace","palace","1/12/Spr_E_Spenser.png",[
  ["21st Single Battle of a win streak. Pokémon select their own moves.","164d10fdad64dc73",[
   [169,"Crobat","BrightPowder","Confuse Ray|Double Team|Toxic|Fly","Adamant",[152,0,0,100,106,152]],
   [289,"Slaking","Scope Lens","Earthquake|Swagger|Shadow Ball|Brick Break","Hardy",[152,152,0,100,0,106]],
   [131,"Lapras","Quick Claw","Ice Beam|Horn Drill|Confuse Ray|Protect","Quiet",[0,0,252,106,152,0]],
  ]],
  ["42nd Single Battle of a win streak. Pokémon select their own moves.","ed1e307b9e084a3d",[
   [59,"Arcanine","White Herb","Overheat|ExtremeSpeed|Roar|Protect","Hasty",[6,252,252,0,0,0]],
   [289,"Slaking","Scope Lens","Hyper Beam|Earthquake|Shadow Ball|Yawn","Hardy",[6,252,0,0,0,252]],
   [245,"Suicune","King's Rock","Blizzard|Surf|Bite|Calm Mind","Hasty",[252,0,252,0,0,6]],
  ]],
 ]],
 ["Lucy","Pike Queen","Luck","Battle Pike","pike","5/5d/Spr_E_Lucy.png",[
  ["End of the second consecutive pass through the Pike.","c10d12eb89625670",[
   [336,"Seviper","Quick Claw","Swagger|Crunch|Poison Fang|Giga Drain","Brave",[252,0,252,6,0,0]],
   [213,"Shuckle","Chesto Berry","Toxic|Sandstorm|Protect|Rest","Bold",[252,0,0,106,252,0]],
   [350,"Milotic","Leftovers","Ice Beam|Mirror Coat|Surf|Recover","Modest",[152,0,100,152,106,0]],
  ]],
  ["End of the tenth consecutive pass through the Pike. Lucy returns every four passes thereafter.","e0cdfb68849e7082",[
   [336,"Seviper","Focus Band","Swagger|Crunch|Sludge Bomb|Giga Drain","Bold",[252,0,0,252,6,0]],
   [208,"Steelix","BrightPowder","Earthquake|Rock Slide|Explosion|Screech","Brave",[252,0,0,6,252,0]],
   [130,"Gyarados","Chesto Berry","Dragon Dance|Return|Rest|Roar","Adamant",[252,6,0,0,252,0]],
  ]],
 ]],
 ["Brandon","Pyramid King","Brave","Battle Pyramid","pyramid","2/2c/Spr_E_Brandon.png",[
  ["At the top after clearing 21 floors in a streak, or three rounds.","af7610427d283aa7",[
   [377,"Regirock","Quick Claw","Explosion|Superpower|Earthquake|AncientPower","Adamant",[152,152,0,106,100,0]],
   [379,"Registeel","Leftovers","Earthquake|Metal Claw|Toxic|Iron Defense","Adamant",[152,152,0,6,200,0]],
   [378,"Regice","Chesto Berry","Ice Beam|Amnesia|Thunder|Rest","Modest",[106,0,152,100,152,0]],
  ]],
  ["At the top after clearing 70 floors in a streak, or ten rounds.","e9654b3990ee3802",[
   [144,"Articuno","Scope Lens","Blizzard|Water Pulse|Aerial Ace|Reflect","Mild",[6,0,252,0,0,252]],
   [145,"Zapdos","Lum Berry","Thunder|Detect|Drill Peck|Light Screen","Mild",[6,0,252,0,0,252]],
   [146,"Moltres","BrightPowder","Fire Blast|Hyper Beam|Aerial Ace|Safeguard","Mild",[6,0,252,0,0,252]],
  ]],
 ]],
 ["Anabel","Salon Maiden","Ability","Battle Tower","tower","d/d1/Spr_E_Anabel.png",[
  ["35th Single Battle of a win streak.","06766ae3e6b0cd39",[
   [65,"Alakazam","BrightPowder","ThunderPunch|Fire Punch|Ice Punch|Disable","Modest",[106,0,152,100,0,152]],
   [244,"Entei","Lum Berry","Fire Blast|Calm Mind|Return|Roar","Lonely",[100,152,152,100,6,0]],
   [143,"Snorlax","Quick Claw","Body Slam|Belly Drum|Yawn|Shadow Ball","Adamant",[152,152,0,106,100,0]],
  ]],
  ["70th Single Battle of a win streak. Later rematches use this team.","dc78fcae08cc8804",[
   [243,"Raikou","Lum Berry","Thunderbolt|Calm Mind|Reflect|Rest","Modest",[158,0,252,0,0,100]],
   [381,"Latios","BrightPowder","Psychic|Dragon Claw|Calm Mind|Recover","Modest",[252,0,252,0,0,6]],
   [143,"Snorlax","Chesto Berry","Curse|Return|Rest|Shadow Ball","Adamant",[252,252,0,6,0,0]],
  ]],
 ]],
];

const editions=['emerald'];
const wiki='https://bulbapedia.bulbagarden.net/wiki/';
const archives='https://archives.bulbagarden.net/media/upload/';
const effortStats=['HP','Atk','Def','Sp. Atk','Sp. Def','Spe'];
const rankNames=['Silver','Gold'];

export const hoennFrontierOpponents=trainers.flatMap(([name,role,symbol,venue,guide,portrait,stages])=>
 stages.map(([trigger,previousReference,party],index)=>{
  const rank=rankNames[index];
  const source=party?wiki+name+'#'+rank+'_Symbol_challenge':wiki+'Battle_Factory_(Generation_III)#Factory_Head';
  const team=(party??[]).map(([id,name,heldItem,moves,nature,evs])=>({
   id,name,level:null,heldItem,nature,moves:moves.split('|').map(name=>({name})),
   effortValues:evs.flatMap((points,index)=>points?[effortStats[index]+' '+points]:[]),
  }));
  const levelRule=party?'Level 50 uses Lv. 50 Pokémon. Open Level scales with your party.':
   'Level 50 and Open Level draw from different rental sets.';
  const lookup=name==='Anabel'?'anabel':`${role.toLowerCase().replaceAll(' ','-')}-${name.toLowerCase()}`;
  return [`hoenn-frontier:${name.toLowerCase()}:${rank.toLowerCase()}`,editions,name,role,venue,`${rank} ${symbol} Symbol`,
   null,null,source,trigger+' '+levelRule,true,team,{
    lookup,locationKey:'hoenn-battle-frontier',portrait:archives+portrait,
    extraSources:[`https://www.serebii.net/emerald/${guide}.shtml`],
    battleAliases:previousReference?['reference:'+previousReference]:undefined,
    variableLevels:true,rentalParty:!party,
   }];
 }));

const supersededReferences=new Set(trainers.flatMap(([, , , , , ,stages])=>stages.map(([,reference])=>reference).filter(Boolean)));
export const retiredHoennFrontierReference=(game,id)=>game==='emerald'&&supersededReferences.has(id);
