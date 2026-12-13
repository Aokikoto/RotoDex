// Galar location evidence matched by edition, trainer, and complete party.
const venues=[
 ["ballonlea","Ballonlea","https://bulbapedia.bulbagarden.net/wiki/Ballonlea#Trainers"],
 ["galar-mine","Galar Mine","https://bulbapedia.bulbagarden.net/wiki/Galar_Mine#Trainers"],
 ["galar-mine-no-2","Galar Mine No. 2","https://bulbapedia.bulbagarden.net/wiki/Galar_Mine_No._2#Trainers"],
 ["galar-route-10","Galar Route 10","https://bulbapedia.bulbagarden.net/wiki/Galar_Route_10#Trainers"],
 ["galar-route-2","Galar Route 2","https://bulbapedia.bulbagarden.net/wiki/Galar_Route_2#Trainers"],
 ["galar-route-3","Galar Route 3","https://bulbapedia.bulbagarden.net/wiki/Galar_Route_3#Trainers"],
 ["galar-route-4","Galar Route 4","https://bulbapedia.bulbagarden.net/wiki/Galar_Route_4#Trainers"],
 ["galar-route-5","Galar Route 5","https://bulbapedia.bulbagarden.net/wiki/Galar_Route_5#Trainers"],
 ["galar-route-6","Galar Route 6","https://bulbapedia.bulbagarden.net/wiki/Galar_Route_6#Trainers"],
 ["galar-route-7","Galar Route 7","https://bulbapedia.bulbagarden.net/wiki/Galar_Route_7#Trainers"],
 ["galar-route-8","Galar Route 8","https://bulbapedia.bulbagarden.net/wiki/Galar_Route_8#Trainers"],
 ["galar-route-9","Galar Route 9","https://bulbapedia.bulbagarden.net/wiki/Galar_Route_9#Trainers"],
 ["glimwood-tangle","Glimwood Tangle","https://bulbapedia.bulbagarden.net/wiki/Glimwood_Tangle#Trainers"],
 ["hammerlocke","Hammerlocke","https://bulbapedia.bulbagarden.net/wiki/Hammerlocke#Trainers"],
 ["motostoke-outskirts","Motostoke Outskirts","https://bulbapedia.bulbagarden.net/wiki/Motostoke_Outskirts#Trainers"],
 ["rose-tower","Rose Tower","https://bulbapedia.bulbagarden.net/wiki/Rose_Tower#Trainers"],
 ["rose-tower","Rose Tower, 1F","https://bulbapedia.bulbagarden.net/wiki/Rose_Tower#Trainers"],
 ["tower-of-darkness","Tower of Darkness, 1F","https://bulbapedia.bulbagarden.net/wiki/Tower_of_Darkness#Trainers"],
 ["tower-of-darkness","Tower of Darkness, 2F","https://bulbapedia.bulbagarden.net/wiki/Tower_of_Darkness#Trainers"],
 ["tower-of-darkness","Tower of Darkness, 3F","https://bulbapedia.bulbagarden.net/wiki/Tower_of_Darkness#Trainers"],
 ["tower-of-darkness","Tower of Darkness, 4F","https://bulbapedia.bulbagarden.net/wiki/Tower_of_Darkness#Trainers"],
 ["tower-of-waters","Tower of Waters, 1F","https://bulbapedia.bulbagarden.net/wiki/Tower_of_Waters#Trainers"],
 ["tower-of-waters","Tower of Waters, 2F","https://bulbapedia.bulbagarden.net/wiki/Tower_of_Waters#Trainers"],
 ["tower-of-waters","Tower of Waters, 3F","https://bulbapedia.bulbagarden.net/wiki/Tower_of_Waters#Trainers"],
 ["tower-of-waters","Tower of Waters, 4F","https://bulbapedia.bulbagarden.net/wiki/Tower_of_Waters#Trainers"],
 ["wyndon","Wyndon","https://bulbapedia.bulbagarden.net/wiki/Wyndon#Trainers"],
];

const battles=[
 ["shield sword","10",4,"Battle",null,null,0],
 ["shield sword","12",5,"Battle",null,null,0],
 ["shield sword","13",5,"Battle",null,null,0],
 ["shield sword","139",16,"Battle",null,null,0],
 ["shield sword","14",5,"Battle",null,null,0],
 ["shield sword","140",15,"Battle",null,null,0],
 ["shield sword","141",15,"Battle",null,null,0],
 ["shield sword","142",15,"Battle",null,null,0],
 ["shield sword","15",5,"Battle",null,null,0],
 ["shield sword","16",5,"Battle",null,null,0],
 ["shield sword","160",2,"Battle","Team Yell Grunt",null,0],
 ["shield sword","17",5,"Battle",null,null,0],
 ["shield sword","176",8,"Battle",null,null,0],
 ["shield sword","177",11,"Battle",null,null,0],
 ["shield sword","178",11,"Battle",null,null,0],
 ["shield sword","179",11,"Battle",null,null,0],
 ["shield sword","18",1,"Battle",null,null,0],
 ["shield sword","180",11,"Battle",null,null,0],
 ["shield sword","181",11,"Battle",null,null,0],
 ["shield sword","182",3,"Battle",null,null,0],
 ["shield sword","183",9,"Battle",null,null,0],
 ["shield sword","184",9,"Battle",null,null,0],
 ["shield sword","187",11,"Battle",null,null,0],
 ["shield sword","19",1,"Battle",null,null,0],
 ["shield sword","2",4,"Battle",null,null,0],
 ["shield sword","20",1,"Battle",null,null,0],
 ["shield sword","206",7,"Battle","Team Yell Grunt",null,0],
 ["shield sword","208",8,"Battle","Team Yell Grunt",null,0],
 ["shield sword","21",1,"Battle",null,null,0],
 ["shield sword","22",14,"Battle","Madame Caroline",null,0],
 ["shield sword","24",6,"Battle",null,null,0],
 ["shield sword","245",13,"Battle",null,null,0],
 ["shield sword","246",0,"Battle",null,null,0],
 ["shield sword","25",6,"Battle",null,null,0],
 ["shield sword","26",6,"Battle",null,null,0],
 ["shield sword","27",6,"Battle",null,null,0],
 ["shield sword","28",6,"Battle",null,null,0],
 ["shield sword","286",25,"Battle",null,null,0],
 ["shield sword","287",25,"Battle",null,null,0],
 ["shield sword","3",4,"Battle",null,null,0],
 ["shield sword","309",15,"Battle",null,null,0],
 ["shield sword","310",15,"Battle",null,null,0],
 ["shield sword","331",17,"Battle","Master Dojo Student",null,0],
 ["shield sword","332",22,"Battle","Master Dojo Student",null,0],
 ["shield sword","333",19,"Battle","Master Dojo Student",null,0],
 ["shield sword","334",24,"Battle","Master Dojo Student",null,0],
 ["shield sword","335",21,"Battle","Master Dojo Student",null,0],
 ["shield sword","336",18,"Battle","Master Dojo Student",null,0],
 ["shield sword","337",23,"Battle","Master Dojo Student",null,0],
 ["shield sword","338",20,"Battle","Master Dojo Student",null,0],
 ["shield sword","40",7,"Battle",null,null,0],
 ["shield sword","41",7,"Battle",null,null,0],
 ["shield sword","42",7,"Battle",null,null,0],
 ["shield sword","43",14,"Battle",null,null,0],
 ["shield sword","44",7,"Battle",null,null,0],
 ["shield sword","48",2,"Battle",null,null,0],
 ["shield sword","49",2,"Battle",null,null,0],
 ["shield sword","50",2,"Battle","Rail Staff Vincent",null,0],
 ["shield sword","51",8,"Battle",null,null,0],
 ["shield sword","54",7,"Battle",null,null,0],
 ["shield sword","55",8,"Battle",null,null,0],
 ["shield sword","56",8,"Battle",null,null,0],
 ["shield sword","57",8,"Battle",null,null,0],
 ["shield sword","59",12,"Battle",null,null,0],
 ["shield sword","68",12,"Battle","Madame Judy",null,0],
 ["shield sword","69",9,"Battle",null,null,0],
 ["shield sword","70",10,"Battle",null,null,0],
 ["shield sword","72",10,"Battle",null,null,0],
 ["shield sword","73",10,"Battle",null,null,0],
 ["shield sword","76",10,"Battle",null,null,0],
 ["shield sword","88",11,"Battle",null,null,0],
 ["shield sword","89",11,"Battle",null,null,0],
 ["shield sword","92",3,"Battle",null,null,0],
 ["shield sword","93",3,"Battle",null,null,0],
 ["shield sword","94",3,"Battle",null,null,0],
 ["shield sword","96",3,"Battle",null,null,0],
 ["shield sword","97",3,"Battle",null,null,0],
];

const redundantReferences=[
 ["shield sword","0eb3d99d75c99344","255269cc1742c845","2964e82cd3342e65","5956f1270d3389d9","6134e295cd054d06","6e7936ec4be8a970","726bc37c6bdaad02","7aa9acc308937dcd","8b9b33f727cdc4cb","a4bf699232ab1373","c06db223d767bb04","c98481bb4c23bb60","d2a760e88e581913","e341aa3c2da87565","f10b8cab25ddc9f4","f217323e37eeeb2d"],
 ["the-crown-tundra-shield the-crown-tundra-sword","10390c73b551dc46","48c9d547781597b2","511df0f9ccd94ccc","51cfa4cdbe83823f","63887808f059e060","758ef5733b72ec16","8f10552f8edb68b5","9cb9f1f7e976d5d5"],
 ["the-isle-of-armor-shield the-isle-of-armor-sword","50d653e73719407b","53e6252c13be4eaa","55ac935ae48925cc","616bb18d8dc65f98","64d95787e3880930","692c65c0f39b0a0a","7563136766528db1","8bf85e5fad498fd0","ccc1039908be8362","f1215daa580966d0","f2f86b0f3f0f3e05"],
];

const reviewed=new Map();
for(const [editions,id,venue,kind,alias,condition,order,partyOrder] of battles){
 const [key,area,source]=venues[venue];
 const data={key,area,kind,alias,condition,order,partyOrder,verified:true,sources:[source],encounterLocation:area};
 for(const game of editions.split(' '))reviewed.set(game+'|'+id,data);
}
const baseGames=['sword','shield'];
const restoredTitles=[
 ['17','Postman Tad'],['25','Poké Kid Shane'],['26','Poké Kid Rhys'],['27','Poké Kid Mia'],['28','Poké Kid Sunny'],
 ['176','Model Nicola'],['184','Model Mila'],['69','Cabbie Bruce'],['70','Doctor Joanna'],
 ['76','Police Officer Bobby'],['92','Doctor Graham'],['96','Cabbie Geoffrey'],['182','Postman Harper'],
 ['43','Police Officer Raymond'],
 ['23','Pokémon Breeder Jaime','Galar Route 4'],['87','Dancer Zoe','Galar Route 9'],['98','Gentleman Glenn','Galar Route 10'],
 ['139','Macro Cosmos’s Elijah'],['143','Macro Cosmos’s Oleana'],
];
const pairs=[
 ['38','39','Interviewers Gillian & Cam','Gillian','Cam','galar-route-5','Galar Route 5','Double Battle',1,null],
 ['185','186','Medical Team Iwan & Evelyn','Iwan','Evelyn','galar-route-6','Galar Route 6','Double Battle',1,null],
 ['74','75','Colleagues Jordan & Alison','Jordan','Alison','galar-route-8','Galar Route 8','Double Battle',1,null],
 ['52','53','Music Crew Owen & Andrea','Owen','Andrea','galar-route-9','Galar Route 9','Double Battle',1,null],
 ['99','100','Interviewers Gillian & Cam','Gillian','Cam','galar-route-10','Galar Route 10','Rematch',2,null],
 ['60','61','Daring Couple Robert & Jacqueline','Robert','Jacqueline','glimwood-tangle','Glimwood Tangle','Double Battle',1,null],
 ['309','140','Macro Cosmos’s Jane & Mateo','Jane','Mateo','rose-tower','Rose Tower, elevator','First Multi Battle',1,'Hop partners with the player on the elevator.'],
 ['141','310','Macro Cosmos’s Kevin & Carla','Kevin','Carla','rose-tower','Rose Tower, elevator','Second Multi Battle',2,'Hop partners with the player on the elevator.'],
 ['142','311','Macro Cosmos’s Adalyn & Justin','Adalyn','Justin','rose-tower','Rose Tower, elevator','Third Multi Battle',3,'Hop partners with the player on the elevator.'],
];
const pairedSlots=new Set([...pairs.map(([,second])=>second),'35','160']);
const chloeVenues=['Rolling Fields','East Lake Axewell','Axew’s Eye','Giant’s Seat','Bridge Field','Stony Wilderness','Dusty Bowl'];
const areaSource=area=>'https://bulbapedia.bulbagarden.net/wiki/'+encodeURIComponent(area.replaceAll(' ','_').replaceAll('’',"'"))+'#Trainers';
// Slots reconciled to the stadium's published trial and Pokéarth's full movesets.
const gymMissions=[
 ['turffield','Turffield Stadium',['sword','shield'],[
  ['29','Samuel',1536],['30','Mark',1632],['31','Leah',1632],
 ]],
 ['hulbury','Hulbury Stadium',['sword','shield'],[
  ['46','Heather',1920],['47','Lynn',2016],['45','Julia',2016],
 ]],
 ['stow-on-side','Stow-on-Side Stadium',['sword'],[
  ['62','Ian',3072,'First course.'],['64','Claire',3072,'Second course.'],['63','Simon',3168,'Third course.'],
 ]],
 ['stow-on-side','Stow-on-Side Stadium',['shield'],[
  ['65','Clive',2976,'First course.'],['67','Lynne',3072,'Second course.'],['66','Roy',3168,'Third course.'],
 ]],
 ['ballonlea','Ballonlea Stadium',['sword','shield'],[
  ['113','Annette',3264],['114','Teresa',3264],['115','Theodora',3360],
 ]],
 ['circhester','Circhester Stadium',['sword'],[
  ['80','Abigail',3648,'First maze.'],['81','Kiera',3648,'Second maze.'],
  ['79','Oliver',3744,'Second maze.'],['82','Wendy',3744,'Third maze.'],
 ]],
 ['circhester','Circhester Stadium',['shield'],[
  ['83','Lewis',3648,'First maze.'],['84','Liana',3648,'Second maze.'],
  ['85','Alexander',3744,'Second maze.'],['86','Micah',3744,'Third maze.'],
 ]],
 ['hammerlocke','Hammerlocke Vault',['sword','shield'],[
  ['150','Sebastian',4320,'First Double Battle.'],['151','Camilla',4320,'Second Double Battle.'],['152','Aria',4320,'Third Double Battle.'],
 ],'Hammerlocke Stadium','Gym Mission Double Battle'],
];
const unavailableGymTrainers=new Set();
for(const [key,area,editions,trainers,article=area,kind='Gym Mission Battle'] of gymMissions){
 const sources=[areaSource(article),`https://www.serebii.net/pokearth/galar/${key}.shtml`];
 for(const [id,name,reward,condition] of trainers)for(const game of baseGames){
  const slot=game+'|'+id;
  if(!editions.includes(game))unavailableGymTrainers.add(slot);
  else reviewed.set(slot,{key,area,kind,alias:'Gym Trainer '+name,lookup:'gym-trainer-'+name.toLowerCase(),reward,condition,sources,
   sharedBattle:`galar-gym-mission:${id}`});
 }
}
const excludedBaseSlots=new Set([
 '161','162','163', // Allies in Kabu’s competitive wild encounters.
 '241','242','243','244', // Replaced by the sourced Battle Café lineups.
]);
const spikemuthSources=[areaSource('Spikemuth Gym')+'_2','https://www.serebii.net/pokearth/galar/spikemuth.shtml'];
const cupSources=['https://www.serebii.net/swordshield/championcuprematch.shtml','https://www.serebii.net/pokearth/galar/wyndonstadium.shtml'];
const cupChallengers=['Yue','Polaire','Kent','Vega','Cher','Deneb','Icla','Wei','Izar','Dunne','Pia','Corvin','Terry','Theemin','Phoebus'];
pairedSlots.add('105');
for(const game of baseGames){
 reviewed.set(game+'|247',{key:'wyndon',area:'Wyndon, second house on the east side',kind:'Optional Battle',
  alias:'League Staff Isaac',lookup:'league-staff-isaac',condition:'Win to receive the Rotom Catalog.',
  sources:['https://www.serebii.net/pokearth/galar/wyndon.shtml'],sharedBattle:'wyndon-isaac'});
 for(const [i,name] of cupChallengers.entries())for(const [stage,start] of [270,398].entries()){
  const id=start+i;
  const condition=stage?'After completing the Galarian Star Tournament.':'After becoming Champion, before completing the Galarian Star Tournament.';
  const kind=stage?'Champion Cup Battle (after Star Tournament)':'Champion Cup Battle';
  reviewed.set(game+'|'+id,{key:'wyndon-stadium',area:'Wyndon Stadium',kind,alias:'Gym Challenger '+name,
   lookup:'gym-challenger-'+name.toLowerCase(),condition,order:stage+1,sources:cupSources,sharedBattle:`champion-cup:${id}`});
 }
 for(const [i,id] of ['101','103','102','104'].entries()){
  reviewed.set(game+'|'+id,{key:'spikemuth',area:'Spikemuth Gym',kind:`Gym Mission Battle ${i+1}`,
   alias:'Team Yell Grunt',lookup:'team-yell-grunt',order:i+1,reward:i===3?3440:3360,sources:spikemuthSources,
   sharedBattle:`spikemuth-gym-mission:${id}`});
 }
 reviewed.set(game+'|106',{key:'spikemuth',area:'Spikemuth Gym',kind:'Gym Mission Double Battle',
  alias:'Gym Trainer Joshua & Team Yell Grunt',lookup:'gym-trainer-joshua',aliases:['team-yell-grunt'],order:5,
  partner:['105','Gym Trainer Joshua','Team Yell Grunt'],sources:spikemuthSources,sharedBattle:'spikemuth-gym-mission:106'});
 for(const [id,alias,area] of restoredTitles){
  const slot=game+'|'+id;
  const existing=reviewed.get(slot);
  if(existing)reviewed.set(slot,{...existing,alias});
  else if(area)reviewed.set(slot,{key:area.toLowerCase().replaceAll(' ','-'),area,kind:'Battle',alias,sources:[areaSource(area)]});
  if(id==='143')reviewed.set(slot,{key:'rose-tower',area:'Rose Tower, rooftop',kind:'Battle',alias,
   condition:'Oleana Gigantamaxes Garbodor.',sources:[areaSource('Rose Tower')],order:4});
 }
 for(const [first,second,alias,firstName,secondName,key,area,kind,order,condition] of pairs){
  const lookup=alias.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9\s-]/g,'').replace(/\s+/g,'-');
  reviewed.set(game+'|'+first,{key,area,kind,alias,lookup,order,condition,
   aliases:[firstName.toLowerCase(),secondName.toLowerCase()],partner:[second,firstName,secondName],
   sources:[areaSource(area.split(',')[0])],verified:true});
 }
 for(const [i,id] of ['304','305','306'].entries()){
  const stages=['Early Team','Stronger Team','Fully Evolved Team'];
  reviewed.set(game+'|'+id,{key:'rolling-fields',area:'Rolling Fields',kind:stages[i],alias:'Pokémon Breeder Chloe',order:i+1,
   condition:'Chloe can appear in any of seven Wild Area locations.',alternateLocations:chloeVenues,
   sources:chloeVenues.map(areaSource),verified:true});
 }
 const boosts=['Speed','Defense and Sp. Def','Attack and Sp. Atk'];
 for(const [i,id] of ['285','286','287'].entries()){
  reviewed.set(game+'|'+id,{key:'wyndon',area:'Wyndon, plaza',kind:['First Battle','Second Battle','Third Battle'][i],
   alias:'Macro Cosmos’s Eric',order:i+1,sources:[areaSource('Wyndon')],
   condition:`At the end of the first turn, Team Yell and Marnie raise the player’s Pokémon’s ${boosts[i]} by two stages.`});
 }
 const gruntStages=[
  ['33','motostoke','Motostoke, Budew Drop Inn','First Battle',1,null],
  ['201','motostoke','Motostoke, Budew Drop Inn','Second Battle',2,null],
  ['34','motostoke','Motostoke, Budew Drop Inn','Multi Battle with Hop',3,['35','Male Grunt','Female Grunt']],
  ['205','galar-route-5','Galar Route 5','First Battle',1,null],
  ['207','galar-route-6','Galar Route 6','First Battle',1,null],
  ['137','galar-route-9','Galar Route 9','Battle',1,null],
  ['159','galar-mine-no-2','Galar Mine No. 2','Multi Battle with Hop',1,['160','First Grunt','Second Grunt']],
 ];
 for(const [id,key,area,kind,order,partner] of gruntStages){
  reviewed.set(game+'|'+id,{key,area,kind,alias:'Team Yell Grunt',order,partner,
   sources:[areaSource(area.split(',')[0])],verified:true});
 }
}
// Public Max Raid ally tables identify these recorded names, Pokémon and fixed moves.
const raidSource='https://bulbapedia.bulbagarden.net/wiki/Max_Raid_Battle';
const randomRaidCondition='This ally can fill an empty slot in a Max Raid Battle. Its Pokémon’s level is 70% of the host’s Pokémon’s level, rounded down, with a minimum of Lv. 1 and a maximum of Lv. 70. NPC allies do not Dynamax.';
const randomRaidNPCs=[
 ["165","max-raid-youngster-noah","Youngster Noah","Qwilfish","Intimidate","Focus Sash","Brine|Waterfall|Poison Jab|Pin Missile"],
 ["166","max-raid-office-worker-dean","Office Worker Dean","Throh","Inner Focus",null,"Mega Punch|Revenge|Bind|Brick Break"],
 ["167","max-raid-gentleman-martin","Gentleman Martin","Solrock","Levitate",null,"Cosmic Power|Rock Throw|Psychic|Rock Polish"],
 ["168","max-raid-pokemon-breeder-kit","Pokémon Breeder Kit","Dhelmise","Steelworker",null,"Gyro Ball|Slam|Shadow Ball|Giga Drain"],
 ["169","max-raid-office-worker-portia","Office Worker Portia","Heatmor","Gluttony",null,"Fire Lash|Bind|Thunder Punch|Slash"],
 ["170","max-raid-madame-sophie","Madame Sophie","Maractus","Water Absorb",null,"Sucker Punch|Giga Drain|Solar Beam|Pin Missile"],
 ["171","max-raid-beauty-catherine","Beauty Catherine","Togepi","Serene Grace","Focus Sash","Life Dew|Ancient Power|Draining Kiss|Swift"],
 ["172","max-raid-doctor-janet","Doctor Janet","Snorlax","Immunity",null,"Giga Impact|Body Slam|Crunch|Stomping Tantrum"],
 ["173","max-raid-police-officer-sean","Police Officer Sean","Torkoal","Drought",null,"Rapid Spin|Flame Wheel|Flamethrower|Clear Smog"],
 ["174","max-raid-dancer-patricia","Dancer Patricia","Wishiwashi","Schooling",null,"Liquidation|Aqua Tail|Whirlpool|Brine"],
 ["294","max-raid-schoolboy-william","Schoolboy William","Mudbray","Own Tempo","Focus Sash","Strength|Rock Tomb|High Horsepower|Superpower"],
 ["295","max-raid-schoolgirl-isabella","Schoolgirl Isabella","Magikarp","Swift Swim","Focus Sash","Flail|Tackle|Hydro Pump"],
 ["296","max-raid-model-nicki","Model Nicki","Jolteon","Volt Absorb",null,"Double Kick|Quick Attack|Electro Ball|Swift"],
 ["297","max-raid-cabbie-alfie","Cabbie Alfie","Wobbuffet","Shadow Tag",null,"Counter|Mirror Coat|Safeguard|Amnesia"],
 ["298","max-raid-black-belt-oscar","Black Belt Oscar","Hawlucha","Limber",null,"Wing Attack|Feather Dance|Flying Press|Thunder Punch"],
 ["299","max-raid-backpacker-amelia","Backpacker Amelia","Clefairy","Magic Guard","Focus Sash","Life Dew|Follow Me|Dazzling Gleam|Disarming Voice"],
 ["300","max-raid-pokemon-breeder-poppy","Pokémon Breeder Poppy","Pikachu","Static","Focus Sash","Thunderbolt|Quick Attack|Iron Tail|Electroweb"],
 ["301","max-raid-lass-ivy","Lass Ivy","Weavile","Pressure",null,"Metal Claw|Slash|Assurance|Ice Shard"],
 ["302","max-raid-poke-kid-freya","Poké Kid Freya","Eevee","Adaptability","Focus Sash","Helping Hand|Round|Quick Attack|Bite"],
 ["303","max-raid-musician-arthur","Musician Arthur","Salazzle","Corrosion",null,"Flamethrower|Fire Lash|Sludge Bomb"],
 ["366","max-raid-master-dojo-student","Master Dojo Student","Poliwhirl","Swift Swim",null,"Waterfall|Body Slam|Ice Punch|Brick Break"],
 ["367","max-raid-master-dojo-student","Master Dojo Student","Krokorok","Anger Point",null,"Stomping Tantrum|Crunch|Thunder Fang|Fire Fang"],
 ["370","peonia","Pokémon Trainer Peonia","Tyrantrum","Strong Jaw",null,"Stone Edge|Crunch|Dragon Claw|High Horsepower"],
];
for(const game of baseGames)for(const [id,lookup,alias,name,ability,item,moves] of randomRaidNPCs){
 const isle=id==='366'||id==='367';
 const tundra=id==='370';
 const expansion=isle?'the-isle-of-armor':tundra?'the-crown-tundra':null;
 const source=raidSource+(isle?'#Isle_of_Armor_only':tundra?'#Crown_Tundra_only':'#Trainers');
 reviewed.set(game+'|'+id,{
  key:expansion??'wild-area',area:isle?'Isle of Armor Pokémon Dens':tundra?'Crown Tundra Pokémon Dens':'Galar Pokémon Dens',
  ...(expansion?{edition:expansion+'-'+game}:{}),kind:'Max Raid Battle Ally',lookup,alias,
  condition:randomRaidCondition,publishedSource:source,sources:[source],verified:true,variableLevels:true,
  partyNames:[name],moves:[moves.split('|')],abilities:[ability],heldItems:[item],showTeamInChoice:isle,
 });
}

const storyRaidLeaders=[
 ['218','sword','turffield','Turffield Stadium','Gym Leader Milo','Flapple','Ripen','Grav Apple|Dragon Pulse|Dragon Dance|Seed Bomb'],
 ['288','shield','turffield','Turffield Stadium','Gym Leader Milo','Appletun','Ripen','Apple Acid|Dragon Pulse|Round|Iron Defense'],
 ['219',null,'hulbury','Hulbury Stadium','Gym Leader Nessa','Drednaw','Shell Armor','Liquidation|Jaw Lock|Body Slam|Rock Tomb'],
 ['220',null,'motostoke','Motostoke Stadium','Gym Leader Kabu','Centiskorch','Flash Fire','Fire Spin|Crunch|X-Scissor'],
];
const reiRouteReference='73406231d6e5012e';
const reiTowerRoster='11e37a7188932f7a';
for(const game of baseGames){
 const source=areaSource('Galar Route 3');
 reviewed.set(game+'|12',{key:'galar-route-3',area:'Galar Route 3',kind:'Battle',alias:'Lass Rei',lookup:'lass-rei',
  reward:1008,publishedSource:source,sources:[source,'https://www.serebii.net/pokearth/galar/route3.shtml#trainerssm'],
  battleAliases:['reference:'+reiRouteReference],sharedBattle:'galar-route-3:lass-rei',
  moves:[['Quick Attack','Ember','Tail Whip']],verified:true});
}
export const galarReiTowerRoster=reiTowerRoster;
export function galarTrainerKeyForBattle(key,bundle,battle){
 if(bundle!=='bundle-swsh'||key!=='rei')return key;
 return battle==='pool:'+reiTowerRoster?'battle-tower-rei':'lass-rei';
}

const unavailableRaids=new Set();
for(const [id,exclusive,key,area,alias,name,ability,moves] of storyRaidLeaders)for(const game of baseGames){
 if(exclusive&&exclusive!==game){
  unavailableRaids.add(game+'|'+id);
  continue;
 }
 const condition='After becoming Champion, follow the postgame story to the Dynamax incident in '+area+'. Hop, Piers and the Gym Leader join you.';
 const source=raidSource+'#Ally_Trainers';
 reviewed.set(game+'|'+id,{key,area,kind:'Max Raid Battle Ally',alias,condition,
  publishedSource:source,sources:[source],verified:true,partyNames:[name],abilities:[ability],moves:[moves.split('|')]});
}

const redundant=new Set(redundantReferences.flatMap(([editions,...ids])=>editions.split(' ').flatMap(game=>ids.map(id=>game+'|'+id))));
const supersededBaseReferences=new Set([
 reiRouteReference, // Route 3's party is already published under Lass Rei.
 '752cc18279d869b8','b5ae3175e532361a','744ee8f3cb47fc92','f6643914634aa577',
 '576b59513609efe4','443a5852af26d279','40ffc9af389f1e31','686b907da37674cf',
 'a4c6666a1f2d9810','3d24a9daa6b383e0','cfd1a194199c63ec','f0ffe2f9d77a548b',
 'f5be70404516bc37','131237b1ec8918a7','7841def5caf5ee33','942ce45b1ecf3658',
 '3763ef8ee8388445','8ba1ee1b03e94d19','ae031799cefa0cba','3f14a07a978915a7','8cde6ae871d44904',
 'c64e61372391f1e6','8e6e3d54057d16c8','64559b3de4c724bd','e42407546c2d9216',
 'f6e53656eaa9d55f','64332c901b42b8d5','cdfd2aa8c40129b9','f6db4b86c3ae24d9','86f45a1d5186e376',
 '30834038b4848aa7','03648c50615925ab','390887b410abbca1','8509f5aec0f35af4','3b4b89b8c5984a61','bbebc29c71200561',
 'b304301ca41b1224','7565221ddf9ba6e0','c01327f2b6ccf9a0','744029d64e984fc3',
 'ab44ceac9a182ed5','d82605edd6e88229','ff69d4625d4e1ad5','eaa237d0553c9d88','f167e9e30101f5ea', // Pokéarth omits these forms.
 'da1e0e6d32861d53', // Repeats Shield’s Champion Cup final against Allister as a Gym battle.
]);
export const galarTrainerReview=(game,id)=>reviewed.get(game+'|'+id);
export const retiredGalarReference=(game,id)=>redundant.has(game+'|'+id)||(baseGames.includes(game)&&supersededBaseReferences.has(id));
export const excludedGalarArchive=(game,id)=>baseGames.includes(game)&&
 (pairedSlots.has(id)||excludedBaseSlots.has(id)||unavailableGymTrainers.has(game+'|'+id)||unavailableRaids.has(game+'|'+id));
