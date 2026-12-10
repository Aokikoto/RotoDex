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
for(const game of baseGames){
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
const redundant=new Set(redundantReferences.flatMap(([editions,...ids])=>editions.split(' ').flatMap(game=>ids.map(id=>game+'|'+id))));
const supersededBaseReferences=new Set([
 '752cc18279d869b8','b5ae3175e532361a','744ee8f3cb47fc92','f6643914634aa577',
 '576b59513609efe4','443a5852af26d279','40ffc9af389f1e31','686b907da37674cf',
 'a4c6666a1f2d9810','3d24a9daa6b383e0','cfd1a194199c63ec','f0ffe2f9d77a548b',
 'f5be70404516bc37','131237b1ec8918a7','7841def5caf5ee33','942ce45b1ecf3658',
 '3763ef8ee8388445','8ba1ee1b03e94d19','ae031799cefa0cba','3f14a07a978915a7','8cde6ae871d44904',
 'c64e61372391f1e6','8e6e3d54057d16c8','64559b3de4c724bd','e42407546c2d9216',
 'f6e53656eaa9d55f','64332c901b42b8d5','cdfd2aa8c40129b9','f6db4b86c3ae24d9','86f45a1d5186e376',
]);
export const galarTrainerReview=(game,id)=>reviewed.get(game+'|'+id);
export const retiredGalarReference=(game,id)=>redundant.has(game+'|'+id)||(baseGames.includes(game)&&supersededBaseReferences.has(id));
export const excludedGalarArchive=(game,id)=>baseGames.includes(game)&&pairedSlots.has(id);
