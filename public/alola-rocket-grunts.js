// Published encounters identify the story area and room for each Episode RR grunt.
const name='Team Rainbow Rocket Grunt';
const games=['ultra-moon','ultra-sun'];
const episode='https://bulbapedia.bulbagarden.net/wiki/Episode_RR';
const walkthrough='https://bulbapedia.bulbagarden.net/wiki/Walkthrough:Pok%C3%A9mon_Ultra_Sun_and_Ultra_Moon/Part_31';
const serebii='https://www.serebii.net/ultrasunultramoon/teamrainbowrocket.shtml';
const exteriorTrainers='https://bulbapedia.bulbagarden.net/wiki/Aether_Paradise#Trainers';
const castleTrainers='https://bulbapedia.bulbagarden.net/wiki/Team_Rocket%27s_Castle#Trainers';
const castleFrench='https://www.pokepedia.fr/Ch%C3%A2teau_Rocket';
const festivalGrunt={
 name,games,order:0,location:'festival-plaza',area:'Festival Plaza',encounterLocation:'Festival Plaza',
 battleKind:'Battle Agency Takeover',source:walkthrough+'#Festival_Plaza',extraSources:[episode,serebii],sourcedRival:true,
 condition:'After becoming Champion and clearing the Ultra Beast outbreak in Poni Grove, Sophocles brings you to Festival Plaza. Battle using three Battle Agency rentals. Sophocles gives you an Eject Button after the win.',
 team:[
  {name:'Raticate',level:50,heldItem:'Oran Berry',moves:[]},
  {name:'Arbok',level:50,heldItem:'Lum Berry',moves:[]},
  {name:'Golbat',level:50,heldItem:'Rocky Helmet',moves:[]},
 ],
};

const castleWings={
 'Southwest Wing':['Warp Maze Battle','Explore the southwest warp-panel maze on the way to Archie.'],
 'Southeast Wing':['Memory Wing Battle','Explore the southeast wing’s colored-panel puzzles on the way to Maxie.'],
 'Northwest Wing':['Spin Tile Wing Battle','Press the switches after Archie and Maxie to unlock the north wings. Follow the spin tiles on the way to Cyrus.'],
 'Northeast Wing':['Meowth Statue Wing Battle','Press the switches after Archie and Maxie to unlock the north wings. Avoid the Meowth statues’ lines of sight on the way to Lysandre.'],
};
const encounters=[
 ["aether-paradise","Aether Paradise, Exterior",[["Primeape",61,["Screech","Stomping Tantrum","Outrage","Final Gambit"],null]],null],
 ["aether-paradise","Aether Paradise, Exterior",[["Persian",61,["Nasty Plot","Assurance","Captivate","Night Slash"],null]],null],
 ["aether-paradise","Aether Paradise, Exterior",[["Haunter",61,["Dark Pulse","Destiny Bond","Hex","Nightmare"],null]],null],
 ["aether-paradise","Aether Paradise, Exterior",[["Golbat",61,["Haze","Venoshock","Air Slash","Quick Guard"],null]],null],
 ["team-rockets-castle","Team Rocket’s Castle, Entrance Room",[["Raticate",62,["Sucker Punch","Super Fang","Double-Edge","Endeavor"],"First Grunt"],["Fearow",62,["Focus Energy","Roost","Drill Peck","Drill Run"],"Second Grunt"]],"https://www.serebii.net/pokearth/alola/teamrocket'scastle.shtml#trainersusummainbuilding"],
 ["team-rockets-castle","Team Rocket’s Castle, Southwest Wing, Second room",[["Tentacruel",62,["Scald"],null]],"https://www.serebii.net/pokearth/alola/teamrocket'scastle.shtml#trainersusumleftaccessroom2"],
 ["team-rockets-castle","Team Rocket’s Castle, Southwest Wing, Side room 1",[["Arbok",62,["Ice Fang","Thunder Fang","Fire Fang","Crunch"],null]],"https://www.serebii.net/pokearth/alola/teamrocket'scastle.shtml#trainersusumleftaccessroom3"],
 ["team-rockets-castle","Team Rocket’s Castle, Southwest Wing, Side room 2",[["Primeape",62,["Brick Break","Thunder Punch","Ice Punch","Fire Punch"],null]],"https://www.serebii.net/pokearth/alola/teamrocket'scastle.shtml#trainersusumleftaccessroom4"],
 ["team-rockets-castle","Team Rocket’s Castle, Southwest Wing, Side room 4",[["Hypno",62,["Hypnosis","Dream Eater"],null]],"https://www.serebii.net/pokearth/alola/teamrocket'scastle.shtml#trainersusumleftaccessroom6"],
 ["team-rockets-castle","Team Rocket’s Castle, Southwest Wing, Side room 5",[["Tentacruel",62,[],null]],null],
 ["team-rockets-castle","Team Rocket’s Castle, Southwest Wing, Side room 6",[["Raticate",62,["Blizzard","Thunder","Shadow Ball","Grass Knot"],null]],"https://www.serebii.net/pokearth/alola/teamrocket'scastle.shtml#trainersusumleftaccessroom8"],
 ["team-rockets-castle","Team Rocket’s Castle, Southwest Wing, Side room 7",[["Haunter",62,[],null]],null],
 ["team-rockets-castle","Team Rocket’s Castle, Southwest Wing, Side room 9",[["Persian",62,[],null]],null],
 ["team-rockets-castle","Team Rocket’s Castle, Southwest Wing, Side room 11",[["Golbat",62,[],null]],null],
 ["team-rockets-castle","Team Rocket’s Castle, Southwest Wing, Fourth room",[["Raticate",62,[],null]],null],
 ["team-rockets-castle","Team Rocket’s Castle, Southwest Wing, Side room 13",[["Hypno",62,["Dazzling Gleam","Psychic","Shadow Ball","Signal Beam"],null],["Primeape",62,["Close Combat"],null]],null],
 ["team-rockets-castle","Team Rocket’s Castle, Southwest Wing, Side room 14",[["Arbok",62,[],null]],null],
 ["team-rockets-castle","Team Rocket’s Castle, Southwest Wing, Fifth room",[["Fearow",62,["Sky Attack","Drill Run"],null]],"https://www.serebii.net/pokearth/alola/teamrocket'scastle.shtml#trainersusumleftaccessroom10"],
 ["team-rockets-castle","Team Rocket’s Castle, Southwest Wing",[["Muk",62,[],null]],null],
 ["team-rockets-castle","Team Rocket’s Castle, Southeast Wing, Second room",[["Golbat",62,["Heat Wave","Sludge Bomb"],null]],"https://www.serebii.net/pokearth/alola/teamrocket'scastle.shtml#trainersusumrightaccessroom2"],
 ["team-rockets-castle","Team Rocket’s Castle, Southeast Wing, Fourth room",[["Primeape",62,[],null]],"https://www.serebii.net/pokearth/alola/teamrocket'scastle.shtml#trainersusumrightaccessroom4"],
 ["team-rockets-castle","Team Rocket’s Castle, Southeast Wing",[["Tentacruel",62,["Toxic Spikes","Barrier"],null],["Persian",62,["Play Rough","Protect","Slash","Fake Out"],null]],null],
 ["team-rockets-castle","Team Rocket’s Castle, Southeast Wing, Side room",[["Muk",62,["Toxic","Pain Split"],null]],"https://www.serebii.net/pokearth/alola/teamrocket'scastle.shtml#trainersusumrightaccessroom5"],
 ["team-rockets-castle","Team Rocket’s Castle, Southeast Wing, Fifth room",[["Haunter",62,["Spite"],null]],"https://www.serebii.net/pokearth/alola/teamrocket'scastle.shtml#trainersusumrightaccessroom6"],
 ["team-rockets-castle","Team Rocket’s Castle, Southeast Wing",[["Hypno",62,[],null]],null],
 ["team-rockets-castle","Team Rocket’s Castle, Northwest Wing, First room",[["Fearow",62,["Double Team","Roost","Fly"],null]],"https://www.serebii.net/pokearth/alola/teamrocket'scastle.shtml#trainersusum2fleftroom1"],
 ["team-rockets-castle","Team Rocket’s Castle, Northwest Wing, Second room",[["Haunter",62,["Night Shade"],null]],"https://www.serebii.net/pokearth/alola/teamrocket'scastle.shtml#trainersusum2fleftroom2"],
 ["team-rockets-castle","Team Rocket’s Castle, Northwest Wing, Third room",[["Raticate",62,["Sucker Punch","Quick Attack"],null]],"https://www.serebii.net/pokearth/alola/teamrocket'scastle.shtml#trainersusum2fleftroom3"],
 ["team-rockets-castle","Team Rocket’s Castle, Northwest Wing, Fifth room",[["Hypno",62,["Psychic","Psyshock"],null]],"https://www.serebii.net/pokearth/alola/teamrocket'scastle.shtml#trainersusum2fleftroom5"],
 ["team-rockets-castle","Team Rocket’s Castle, Northwest Wing",[["Arbok",62,["Glare","Gunk Shot"],null],["Golbat",62,["Air Slash"],null]],null],
 ["team-rockets-castle","Team Rocket’s Castle, Northeast Wing, First room",[["Muk",62,["Gunk Shot","Thunder Punch","Ice Punch","Fire Punch"],null]],"https://www.serebii.net/pokearth/alola/teamrocket'scastle.shtml#trainersusum2frightroom1"],
 ["team-rockets-castle","Team Rocket’s Castle, Northeast Wing, Second room",[["Persian",62,["Power Gem","Hyper Voice","Dark Pulse","Thunderbolt"],null]],"https://www.serebii.net/pokearth/alola/teamrocket'scastle.shtml#trainersusum2frightroom2"],
 ["team-rockets-castle","Team Rocket’s Castle, Northeast Wing, Third room",[["Arbok",62,["Spite"],null]],"https://www.serebii.net/pokearth/alola/teamrocket'scastle.shtml#trainersusum2frightroom3"],
 ["team-rockets-castle","Team Rocket’s Castle, Northeast Wing, Fifth room",[["Muk",62,["Explosion"],null],["Fearow",62,["Giga Impact"],null]],"https://www.serebii.net/pokearth/alola/teamrocket'scastle.shtml#trainersusum2frightroom5"],
 ["team-rockets-castle","Team Rocket’s Castle, Northeast Wing",[["Tentacruel",62,[],null]],null],
];

export const rainbowRocketGrunts=[festivalGrunt,...encounters.map(([location,area,party,extra],index)=>{
 const exterior=location==='aether-paradise';
 const entrance=area.endsWith('Entrance Room');
 const [,wing,room]=area.split(', ');
 const [wingStage,wingCondition]=castleWings[wing]??[];
 const mon=party[0][0];
 const battleKind=exterior?'Grounds Battle ('+mon+')':entrance?'Multi Battle with Guzma':
  wingStage+(room?'':' ('+mon+')');
 const condition=exterior?'During Episode Rainbow Rocket, cross the grounds with Lillie after meeting Wicke. Fight the grunts before Faba at the castle entrance.':
  entrance?'Leave the bedroom after Lillie tries to open the warp panel. Guzma joins you against both grunts. Winning opens the southern wings.':wingCondition;
 return {name,games,order:index+1,location,area,encounterLocation:area,battleKind,condition,source:exterior?exteriorTrainers:castleTrainers,sourcedRival:true,
  reward:exterior?1952:entrance?3968:1984,
  extraSources:[walkthrough+(exterior?'#Aether_Paradise':'#Team_Rocket.27s_Castle'),extra,exterior?null:castleFrench].filter(Boolean),
  team:party.map(([name,level,moves,trainer])=>({name,level,moves:moves.map(name=>({name})),...(trainer?{trainer}:{})})),
 };
})];
