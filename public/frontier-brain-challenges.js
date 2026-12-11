// Published player-facing challenges at the Battle Frontier and Battle Park.
const fixedChallenges=[
 ["de44e8219bc20790","diamond pearl","Palmer","On 21st consecutive Single Battle","On_21st_consecutive_battle","21st","b4150585f7fd3ad5",[
  [350,"Milotic","Salac Berry","Hydro Pump|Dragon Pulse|Recover|Hypnosis","Timid",[0,0,252,0,0,252]],
  [464,"Rhyperior","Expert Belt","Rock Wrecker|Ice Beam|Thunderbolt|Flamethrower","Quiet",[0,252,0,252,0,0]],
  [149,"Dragonite","Wide Lens","Dragon Rush|Aqua Tail|Iron Tail|Stone Edge","Adamant",[252,252,0,0,0,0]],
 ]],
 ["535e62231c2b121f","diamond pearl","Palmer","On 49th consecutive Single Battle","On_49th_consecutive_battle","49th","a4f98aa33a9625dc",[
  [486,"Regigigas","Chople Berry","Crush Grip|Ice Punch|Stone Edge|Brick Break","Adamant",[252,252,0,0,0,0]],
  [485,"Heatran","BrightPowder","Explosion|Magma Storm|Dark Pulse|Flash Cannon","Quiet",[170,170,0,170,0,0]],
  [488,"Cresselia","Leftovers","Calm Mind|Moonlight|Psychic|Shadow Ball","Bold",[252,0,252,0,0,0]],
 ]],
 ["b2b5d993353d6b45","platinum","Palmer","Silver Print challenge","Silver_Print_challenge","21st","1bfbf0d39ae48f1d",[
  [350,"Milotic","Shell Bell","Surf|Ice Beam|Attract|Hypnosis","Modest",[252,0,0,252,0,0]],
  [464,"Rhyperior","Focus Band","Rock Wrecker|Earthquake|Crunch|Roar","Adamant",[0,252,252,0,0,0]],
  [149,"Dragonite","Lum Berry","Dragon Claw|Aerial Ace|Thunder Wave|Dragon Dance","Adamant",[0,252,0,0,252,0]],
 ]],
 ["1afc9a5ba2dd9db7","platinum","Palmer","Gold Print challenge","Gold_Print_challenge","49th","ed10bf3ef66b1581",[
  [486,"Regigigas","BrightPowder","Crush Grip|Earthquake|Stone Edge|Drain Punch","Adamant",[252,252,0,0,0,0]],
  [485,"Heatran","Focus Sash","Magma Storm|Flash Cannon|Earth Power|Explosion","Quiet",[0,252,0,252,0,0]],
  [488,"Cresselia","Leftovers","Psychic|Ice Beam|Signal Beam|Moonlight","Modest",[170,0,170,0,170,0]],
 ]],
 ["c938db043c563479","platinum","Dahlia","Silver Print challenge","Silver_Print_challenge","21st",null,[
  [477,"Dusknoir",null,"Shadow Punch|Fling|Will-O-Wisp|Trick Room","Brave",[0,252,252,0,0,0]],
  [308,"Medicham",null,"Zen Headbutt|Reversal|Endure|Fake Out","Jolly",[0,252,0,0,0,252]],
  [272,"Ludicolo",null,"Waterfall|Razor Leaf|Drain Punch|Swords Dance","Adamant",[0,252,0,0,252,0]],
 ]],
 ["3528a29755cd67c1","platinum","Dahlia","Gold Print challenge","Gold_Print_challenge","49th",null,[
  [145,"Zapdos",null,"Thunderbolt|Air Cutter|Heat Wave|Signal Beam","Modest",[0,0,0,252,0,252]],
  [257,"Blaziken",null,"Flare Blitz|Superpower|ThunderPunch|Night Slash","Adamant",[0,252,0,0,0,252]],
  [468,"Togekiss",null,"Hyper Beam|Air Slash|Aura Sphere|Psychic","Modest",[0,0,0,252,0,252]],
 ]],
 ["4af271fcee46ebfe","platinum","Darach","Silver Print challenge","Silver_Print_challenge","21st",null,[
  [229,"Houndoom","Focus Sash","Fire Fang|Crunch|Roar|Counter","Jolly",[0,252,0,0,0,252],"Fire Fang|Thunder Fang|Reversal|Endure"],
  [395,"Empoleon","Razor Claw","Waterfall|Metal Claw|Brick Break|Knock Off","Adamant",[0,252,0,0,252,0],"Drill Peck|Aqua Jet|Shadow Claw|Rock Slide"],
  [398,"Staraptor","King's Rock","Return|Aerial Ace|Double Team|Roost","Jolly",[0,252,0,0,0,252],"Endeavor|Aerial Ace|Endure|Quick Attack"],
 ]],
 ["112dc68bfb713a19","platinum","Darach","Gold Print challenge","Gold_Print_challenge","49th",null,[
  [244,"Entei","Shuca Berry","Fire Blast|SolarBeam|Hyper Beam|Sunny Day","Modest",[0,0,0,252,0,252],"Overheat|Extrasensory|Shadow Ball|Calm Mind"],
  [395,"Empoleon","Quick Claw","Surf|Earthquake|Blizzard|Signal Beam","Brave",[0,252,0,252,0,0],"Hydro Cannon|Flash Cannon|Drill Peck|Earthquake"],
  [475,"Gallade","Scope Lens","Psycho Cut|Stone Edge|Aerial Ace|X-Scissor","Adamant",[0,252,0,0,252,0],"Psycho Cut|Close Combat|Leaf Blade|Night Slash"],
 ]],
];

const wiki='https://bulbapedia.bulbagarden.net/wiki/';
const serebii='https://www.serebii.net/';
const archives='https://archives.bulbagarden.net/media/upload/';
const johtoEditions=['heartgold','soulsilver'];
const johtoGuides=serebii+'heartgoldsoulsilver/';
const johtoAccess='After entering the Hall of Fame, enter through Frontier Access west of Olivine City.';
const johtoAccessSource=wiki+'Frontier_Access';
const johtoPortraits={
 Palmer:'8/83/Spr_Pt_Palmer.png',Dahlia:'3/36/Spr_Pt_Dahlia.png',Darach:'f/f6/Spr_Pt_Darach_Caitlin.png',
 Thorton:'1/18/Spr_Pt_Thorton.png',Argenta:'f/f5/Spr_Pt_Argenta.png',
};
const gen4Tower='pokearth/sinnoh/4th/battlepark.shtml';
const platinumTower='pokearth/sinnoh/battlefrontier.shtml';
const platinumArcade='platinum/battleroulette.shtml';
const platinumCastle='platinum/battlecastle.shtml';
const japaneseCastle='https://wiki.pokemonwiki.com/wiki/コクラン#プラチナ・ハートゴールド・ソウルシルバー';
const evLabels=['HP','Atk','Def','Sp. Atk','Sp. Def','Spe'];
const fixedTrainers={
 Palmer:['Tower Tycoon','Battle Tower','sinnoh-battle-tower','battletower.shtml'],
 Dahlia:['Arcade Star','Battle Arcade','battle-arcade','battleroulette.shtml'],
 Darach:['Castle Valet','Battle Castle','battle-castle','battlecastle.shtml'],
};
const movesFor=value=>value.split('|').map(name=>({name}));

const fixedOpponents=fixedChallenges.flatMap(([id,games,name,stage,section,when,previousReference,party])=>{
 const [role,venue,locationKey,johtoGuide]=fixedTrainers[name];
 const prefix=name==='Dahlia'?' The game board sets the starting battle effect.'+(when==='49th'?' It can grant held items at this stage.':''):
  name==='Darach'?' Darach can use either listed moveset for each Pokémon.':'';
 const note=when+' consecutive Single Battle. Awards 20 BP.'+prefix;
 const primary=wiki+name+'#'+section;
 const corroboration=name==='Palmer'?(games==='platinum'?platinumTower:gen4Tower):
  name==='Dahlia'?platinumArcade:platinumCastle;
 const team=party.map(([id,name,heldItem,moves,nature,evs,alternateMoves])=>({
  id,name,level:50,heldItem,nature,moves:movesFor(moves),
  effortValues:evs.flatMap((points,index)=>points?[evLabels[index]+' '+points]:[]),
  ...(alternateMoves?{alternateMoves:movesFor(alternateMoves)}:{}),
 }));
 const darachSources=name==='Darach'?[japaneseCastle]:[];
 const darachAliases=name==='Darach'?['pool:'+id]:undefined;
 const battleAliases=previousReference?['reference:'+previousReference]:darachAliases;
 const battle=[id,games.split(' '),name,role,venue,stage,null,null,primary,note,true,team,{
  locationKey,extraSources:[serebii+corroboration,...darachSources],battleAliases,
 }];
 if(games!=='platinum')return [battle];
 return [battle,[id,johtoEditions,name,role,venue,stage,null,null,primary,johtoAccess+' '+note,true,team,{
  locationKey:'frontier-access',portrait:archives+johtoPortraits[name],
  extraSources:[johtoGuides+johtoGuide,johtoAccessSource,...darachSources],battleAliases:darachAliases,
 }]];
});

const factoryPool=wiki+'List_of_Battle_Frontier_Pok%C3%A9mon_in_Generation_IV/Group_2';
const hallPool=wiki+'List_of_Battle_Hall_Pok%C3%A9mon';
const factoryModeNote='Level 50 and Open Level use Lv. 50 and Lv. 100 Pokémon, respectively.';
const randomChallenges=[
 ['thorton','Thorton','Factory Head','Battle Factory','factory','Silver','21st',
  'Thorton draws three rental Pokémon. The Silver Print pool normally uses each species’s first set, excludes Legendary Pokémon and uses 12 IVs in each stat. '+
  factoryModeNote,
  'Battle_Factory_(Generation_IV)#Factory_Head','battlefactory.shtml',factoryPool,
  'The Japanese and English versions of Platinum use the Gold pool for this challenge in Open Level.'],
 ['thorton','Thorton','Factory Head','Battle Factory','factory','Gold','49th',
  'Thorton draws three rental Pokémon. The Gold Print pool normally uses each species’s fourth set, allows any set for Legendary Pokémon and uses 31 IVs in each stat. '+
  factoryModeNote,
  'Battle_Factory_(Generation_IV)#Factory_Head','battlefactory.shtml',factoryPool,
  'The Japanese and English versions of Platinum use the Silver pool for this challenge in Level 50.'],
 ['argenta','Argenta','Hall Matron','Battle Hall','hall','Silver','50th',
  'Argenta brings one random Pokémon from your Pokémon’s base stat total group (339 or lower, 340–439, 440–499, or 500 and above). It matches your Pokémon’s level. The type you choose does not limit the draw.',
  'Battle_Hall#Hall_Matron','battlestage.shtml',hallPool],
 ['argenta','Argenta','Hall Matron','Battle Hall','hall','Gold','170th',
  'Appears in the final Rank 10 challenge after 169 wins. Argenta brings one random Pokémon with a base stat total of 500 or higher. It matches your Pokémon’s level.',
  'Battle_Hall#Hall_Matron','battlestage.shtml',hallPool+'#Group_4'],
];
const randomOpponents=randomChallenges.flatMap(([key,name,role,venue,slug,rank,when,condition,article,guide,pool,platinumNote])=>{
 const details=when+' consecutive Single Battle. '+condition;
 const sourceLink='[Published Pokémon sets]('+pool+')';
 const rankLabel=rank+' Print challenge';
 const battleKey=key+':'+rank.toLowerCase();
 return [
  ['sinnoh-frontier:'+battleKey,['platinum'],name,role,venue,rankLabel,null,null,wiki+article,
   [details,platinumNote,sourceLink].filter(Boolean).join(' '),true,[],{
    locationKey:'battle-'+slug,extraSources:[serebii+'platinum/'+guide,pool],variableParty:true,
   }],
  ['johto-frontier:'+battleKey,johtoEditions,name,role,venue,rankLabel,null,null,wiki+article,
   [johtoAccess,details,sourceLink].join(' '),true,[],{
    locationKey:'frontier-access',portrait:archives+johtoPortraits[name],
    extraSources:[johtoGuides+guide,johtoAccessSource,pool],variableParty:true,
   }],
 ];
});

// The first Doubles team is identical in both published patch groups.
const bdspTeams=[
 ["e1e34c970f644133","21st Singles Battle","normal","On_21st_consecutive_battle_2",null,[
  [350,"Milotic","Marvel Scale","Salac Berry","Dragon Pulse|Hypnosis|Hydro Pump|Recover"],
  [464,"Rhyperior","Solid Rock","Expert Belt","Rock Wrecker|Ice Beam|Thunderbolt|Flamethrower"],
  [149,"Dragonite","Multiscale","Wide Lens","Dragon Rush|Aqua Tail|Iron Tail|Stone Edge"],
 ]],
 ["90526fec6460ce2d","49th Singles Battle","normal","On_49th_consecutive_battle_2",null,[
  [485,"Heatran","Flash Fire","Bright Powder","Earth Power|Magma Storm|Dark Pulse|Flash Cannon"],
  [488,"Cresselia","Levitate","Leftovers","Calm Mind|Moonlight|Stored Power|Substitute"],
  [486,"Regigigas","Slow Start","Chople Berry","Crush Grip|Ice Punch|Stone Edge|Protect"],
 ]],
 ["a48891bd21845678","Rank 10 Master Class Singles · Team 1","singles","Master_Class_Single_Battles_(Rank_10)",null,[
  [149,"Dragonite","Multiscale","Lum Berry","Dragon Dance|Outrage|Earthquake|Thunder Punch"],
  [485,"Heatran","Flash Fire","Focus Sash","Magma Storm|Flash Cannon|Earth Power|Dragon Pulse"],
  [488,"Cresselia","Levitate","Sitrus Berry","Lunar Dance|Thunder Wave|Moonlight|Ice Beam"],
 ]],
 ["b9b86dc199347455","Rank 10 Master Class Singles · Team 2","singles","Master_Class_Single_Battles_(Rank_10)",null,[
  [486,"Regigigas","Slow Start","Life Orb","Crush Grip|Earthquake|Knock Off|Protect"],
  [149,"Dragonite","Multiscale","Choice Band","Fire Punch|Outrage|Earthquake|Thunder Punch"],
  [350,"Milotic","Marvel Scale","Flame Orb","Scald|Icy Wind|Mirror Coat|Recover"],
 ]],
 ["c52cb5d668bafab2","Rank 10 Master Class Singles · Team 3","singles","Master_Class_Single_Battles_(Rank_10)",null,[
  [485,"Heatran","Flash Fire","Focus Sash","Magma Storm|Flash Cannon|Earth Power|Dragon Pulse"],
  [464,"Rhyperior","Solid Rock","Sitrus Berry","Earthquake|Rock Blast|Ice Punch|Horn Drill"],
  [149,"Dragonite","Multiscale","Lum Berry","Dragon Dance|Outrage|Earthquake|Thunder Punch"],
 ]],
 ["870a2c4f886f2f64","Rank 10 Master Class Doubles · Team 1","doubles","Master_Class_Doubles_Battles_(Rank_10)","Available in both documented patch groups.",[
  [395,"Empoleon","Defiant","Shuca Berry","Waterfall|Drill Peck|Protect|Aqua Jet"],
  [398,"Staraptor","Intimidate","Choice Scarf","Close Combat|Brave Bird|Double-Edge|U-turn"],
  [464,"Rhyperior","Lightning Rod","Expert Belt","Earthquake|Rock Blast|Ice Punch|Thunder Punch"],
  [485,"Heatran","Flash Fire","Leftovers","Heat Wave|Protect|Flash Cannon|Magma Storm"],
 ]],
 ["cd04626f259a8ba6","Rank 10 Master Class Doubles · Team 2 (v1.1.1+)","doubles","Master_Class_Doubles_Battles_(Rank_10)","From version 1.1.1 onward.",[
  [214,"Heracross","Moxie","Choice Scarf","Close Combat|Rock Slide|Earthquake|Bullet Seed"],
  [392,"Infernape","Iron Fist","Focus Sash","Fake Out|Close Combat|Fire Punch|Acrobatics"],
  [149,"Dragonite","Multiscale","Choice Band","Fire Punch|Outrage|Earthquake|Thunder Punch"],
  [488,"Cresselia","Levitate","Sitrus Berry","Moonblast|Thunder Wave|Moonlight|Ice Beam"],
 ]],
 ["75d97a25ad02eaf5","Rank 10 Master Class Doubles · Team 3 (v1.1.1+)","doubles","Master_Class_Doubles_Battles_(Rank_10)","From version 1.1.1 onward.",[
  [389,"Torterra","Shell Armor","Quick Claw","Bulldoze|Wood Hammer|Crunch|Synthesis"],
  [143,"Snorlax","Gluttony","Mago Berry","Body Slam|Curse|Fire Punch|Crunch"],
  [350,"Milotic","Competitive","White Herb","Muddy Water|Ice Beam|Hydro Pump|Protect"],
  [485,"Heatran","Flash Fire","Focus Sash","Heat Wave|Flash Cannon|Dragon Pulse|Earth Power"],
 ]],
 ["palmer-doubles-launch-2","Rank 10 Master Class Doubles · Team 2 (v1.0.0–1.1.0)","doubles","Master_Class_Doubles_Battles_(Rank_10)","In versions 1.0.0 through 1.1.0.",[
  [214,"Heracross","Moxie","Expert Belt","Close Combat|Megahorn|Earthquake|Bullet Seed"],
  [392,"Infernape","Iron Fist","Focus Sash","Fake Out|Close Combat|Fire Punch|Acrobatics"],
  [149,"Dragonite","Multiscale","Choice Band","Fire Punch|Outrage|Earthquake|Thunder Punch"],
  [488,"Cresselia","Levitate","Sitrus Berry","Lunar Dance|Thunder Wave|Moonlight|Ice Beam"],
 ]],
 ["palmer-doubles-launch-3","Rank 10 Master Class Doubles · Team 3 (v1.0.0–1.1.0)","doubles","Master_Class_Doubles_Battles_(Rank_10)","In versions 1.0.0 through 1.1.0.",[
  [389,"Torterra","Shell Armor","Leftovers","Leech Seed|Wood Hammer|Crunch|Synthesis"],
  [143,"Snorlax","Gluttony","Mago Berry","Body Slam|Curse|Fire Punch|Recycle"],
  [350,"Milotic","Competitive","Sitrus Berry","Muddy Water|Ice Beam|Dragon Pulse|Recover"],
  [485,"Heatran","Flash Fire","Focus Sash","Heat Wave|Flash Cannon|Dragon Pulse|Earth Power"],
 ]],
];

const palmerPatchTeams='https://www.pokewiki.de/Viktor';
const bdspTowerPath='brilliantdiamondshiningpearl/battletower/';
const bdspOpponents=bdspTeams.map(([id,stage,course,section,patch,party])=>{
 const doubles=course==='doubles';
 const defeat=course==='normal'?stage.split(' ')[0]+' Battle of the Normal Class Singles streak. Awards 20 BP.':
  doubles?'Seventh battle at Rank 10. Awards 50 BP.':'Seventh battle at Rank 10. Awards 35 BP.';
 const name=doubles?'Barry & Palmer':'Palmer';
 const role=doubles?null:'Tower Tycoon';
 const team=party.map(([id,name,ability,heldItem,moves],index)=>({
  id,name,level:50,ability,heldItem,moves:movesFor(moves),
  ...(doubles?{trainer:index<2?'Pokémon Trainer Barry':'Tower Tycoon Palmer'}:{}),
 }));
 const legacyPatch=doubles&&id.startsWith('palmer-doubles-launch-');
 const path=course==='normal'?(stage.startsWith('21st')?'singles/palmer-singles21.shtml':'singles/palmer-singles49.shtml'):
  doubles?'doubles/barryandpalmer.shtml':'singles/palmer-masters.shtml';
 return ['sinnoh-frontier:'+id,['brilliant-diamond','shining-pearl'],name,role,'Battle Tower',stage,
  null,null,legacyPatch?palmerPatchTeams:wiki+'Palmer#'+section,[defeat,patch].filter(Boolean).join(' '),true,team,{
   locationKey:'sinnoh-battle-tower',lookup:'palmer',
   ...(doubles?{lookupAliases:['barry']}:{}),
   extraSources:doubles?[serebii+bdspTowerPath+path,palmerPatchTeams]:[serebii+bdspTowerPath+path],
   ...(legacyPatch?{}:{battleAliases:['reference:'+id]}),
  }];
});

export const frontierBrainOpponents=[...fixedOpponents,...randomOpponents,...bdspOpponents];
