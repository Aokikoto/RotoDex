const wiki='https://bulbapedia.bulbagarden.net/wiki/';
const pokearth='https://www.serebii.net/pokearth/kanto/3rd/';
const frenchWiki='https://www.pokepedia.fr/';
const chineseWiki='https://wiki.52poke.com/wiki/';
const vsSeeker=wiki+'Vs._Seeker';
const rematchGuide=wiki+'Rematch';
const route2Doug=wiki+'Kanto_Route_2#Trainers';
const johtoJoey=wiki+'Johto_Route_30#Trainers';
const prizeMoney=wiki+'Prize_money';
const metapodLearnset=wiki+'Metapod_(Pokémon)/Generation_III_learnset';
const kakunaLearnset=wiki+'Kakuna_(Pokémon)/Generation_III_learnset';
const raticateLearnset=wiki+'Raticate_(Pokémon)/Generation_III_learnset';
const nuggetGuide=wiki+'Walkthrough:Pok%C3%A9mon_FireRed_and_LeafGreen/Part_5#Nugget_Bridge';
const harden=['Harden'];
const raticateBefore20=['Tackle','Tail Whip','Quick Attack','Hyper Fang'];
const raticateAfter20=['Tail Whip','Quick Attack','Hyper Fang','Scary Face'];

const initial={kind:'First Battle',order:1};
const firstRematch={kind:'First Rematch',order:2,condition:'After getting the Vs. Seeker • Defeat the opening team, then use the Vs. Seeker near this Trainer.'};
const secondFuchsia={kind:'Second Rematch',order:3,condition:'After reaching Fuchsia City • Use the Vs. Seeker after defeating the previous team.'};
const thirdSapphire={kind:'Third Rematch',order:4,condition:'After delivering the Sapphire to Celio • Use the Vs. Seeker after defeating the previous team.'};
const thirdChampion={kind:'Third Rematch',order:4,condition:'After becoming Champion • Use the Vs. Seeker after defeating the previous team.'};
const celadonRematch={kind:'Vs. Seeker Rematch',order:2,condition:'After reaching Celadon City • Use the Vs. Seeker after defeating the opening team.'};
const nuggetBridge={kind:'Nugget Bridge Battle',condition:'Defeat the five Trainers on the bridge, then speak to the man at the north end. He gives you a Nugget and battles when you decline to join Team Rocket.'};

// English area order, with abilities and moves from the corresponding Chinese party tables.
// Each Pokéarth reference was matched by Trainer, edition, venue and lineup before being retired.
const routes=[
 ['viridian-forest','Viridian Forest','Viridian_Forest#Generation_III_2',
  'For%C3%AAt_de_Jade#Troisième_génération_2','常青森林#训练家','viridianforest.shtml',[
   [102,'6719695f032109b6',['Shield Dust','Shield Dust']],
   [103,'fbe0e89028849c9f',['Shield Dust','Shed Skin','Shield Dust'],null,{lookup:'bug-catcher-doug-viridian-forest',moves:{1:harden},sources:[route2Doug,kakunaLearnset]}],
   [531,'1342e70420adcb7e',['Shield Dust','Shield Dust']],
   [532,'da1a6f5acd187ec2',['Shed Skin','Shield Dust','Shed Skin'],null,{moves:{0:harden,2:harden},sources:[metapodLearnset]}],
   [104,'3c4f9f72622297b7',['Shield Dust']],
 ]],
 ['kanto-route-3','Kanto Route 3','Kanto_Route_3#Generation_III_2',
  'Route_3_(Kanto)#Troisième_génération_2','３号道路（关都）#训练家','route3.shtml',[
   [116,'31760e8dd6dffcb2',['Keen Eye','Keen Eye'],initial],
   [105,'be61e1b13fd1488b',['Shield Dust','Shield Dust','Shield Dust'],initial],
   [89,'406c0f424db3b5d2',['Run Away','Intimidate'],initial],
   [106,'b9aaa054e5e77a86',['Shield Dust','Shed Skin','Shield Dust','Shed Skin'],null,{moves:{1:harden,3:harden},sources:[metapodLearnset,kakunaLearnset]}],
   [90,'85ccbee13cf0dc7c',['Keen Eye']],
   [117,'e377551a9950c7cb',['Run Away','Poison Point']],
   [107,'0dc27862c47382a3',['Shield Dust','Shed Skin'],null,{moves:{1:harden},sources:[metapodLearnset]}],
   [118,'7dbe7caaa68db491',['Cute Charm']],
   [507,'34f29e44f9892b6e',['Keen Eye','Keen Eye'],firstRematch],
   [508,'109232be32bbe622',['Keen Eye','Keen Eye'],secondFuchsia],
   [729,'f3ad203c40dad5ae',['Shed Skin','Shield Dust','Shed Skin'],firstRematch,{moves:{0:harden,2:harden},sources:[metapodLearnset]}],
   [730,'415d26037910fee4',['Compound Eyes','Shed Skin','Compound Eyes'],secondFuchsia,{moves:{1:harden},sources:[kakunaLearnset]}],
   [731,'bf2bb635e04d2aa6',['Compound Eyes','Swarm','Compound Eyes'],thirdSapphire],
   [101,'e9cdee7fd526d521',['Run Away','Intimidate'],firstRematch],
   [498,'048ae9ba474313f8',['Run Away','Intimidate'],secondFuchsia,{moves:{0:raticateAfter20},sources:[raticateLearnset]}],
   [499,'6e1886841d651ce8',['Run Away','Intimidate'],thirdChampion],
 ]],
 ['kanto-route-24','Kanto Route 24','Kanto_Route_24#Generation_III_2',
  'Route_24_(Kanto)#Troisième_génération_2','２４号道路（关都）#訓練家','route24.shtml',[
   [110,'df5266acf9373150',['Shield Dust','Shield Dust','Shed Skin','Shed Skin'],null,{moves:{2:harden,3:harden},sources:[metapodLearnset,kakunaLearnset]}],
   [123,'fc75186c8e2b0f55',['Keen Eye','Chlorophyll','Chlorophyll']],
   [92,'b3ed40b0f04f6b79',['Sand Veil','Intimidate'],initial],
   [122,'d44a386aeccfbbb6',['Poison Point','Poison Point'],initial],
   [144,'fb1731c68ef2cddd',['Vital Spirit']],
   [356,null,['Intimidate','Inner Focus'],nuggetBridge],
   [143,'9c79c7581ee791d3',['Run Away','Intimidate']],
   [503,'3b93110d53f30eef',['Run Away','Intimidate','Inner Focus'],firstRematch,{moves:{0:raticateBefore20},sources:[raticateLearnset]}],
   [504,'e0df99ceadfe5efe',['Run Away','Intimidate','Inner Focus'],secondFuchsia,{moves:{0:raticateAfter20},sources:[raticateLearnset]}],
   [505,'13f2b9d59ce1e4d1',['Run Away','Intimidate','Inner Focus'],thirdSapphire],
   [501,'b16bd93fafc745fe',['Keen Eye','Poison Point'],firstRematch],
   [502,'40242c343766875e',['Keen Eye','Poison Point'],secondFuchsia],
 ]],
 ['kanto-route-25','Kanto Route 25','Kanto_Route_25#Generation_III_2',
  'Route_25_(Kanto)#Troisième_génération_2','２５号道路（关都）/训练家（火红/叶绿）','route25.shtml',[
   [182,'46e48eb2784870a2',['Guts','Rock Head'],initial],
   [184,'6f588fadd2e1326e',['Rock Head']],
   [93,'8bda834c0ab54085',['Run Away','Keen Eye'],null,{lookup:'youngster-joey-route-25',sources:[johtoJoey]}],
   [94,'16ac1577fd992fd7',['Oblivious']],
   [153,'e94fe837301c2f38',['Poison Point','Poison Point'],initial],
   [183,'78640b88e6edd2ca',['Rock Head','Rock Head','Guts','Rock Head']],
   [471,null,['Run Away','Intimidate'],null,{lookup:'camper-flint-kanto',sharedBattle:'camper-flint-kanto'}],
   [95,'4ec7873ee12afb27',['Intimidate','Sand Veil'],initial],
   [125,'365fc492ede8916b',['Chlorophyll','Keen Eye','Chlorophyll']],
   [510,'24041477287ae0c1',['Guts','Rock Head'],celadonRematch],
   [621,'1c635b7a6923a859',['Poison Point','Poison Point'],firstRematch,{sources:[prizeMoney]}],
   [622,'47692d449d96e4ca',['Poison Point','Poison Point'],secondFuchsia,{sources:[prizeMoney]}],
   [623,'b0977ee9384e995e',['Poison Point','Poison Point'],thirdChampion],
   [500,'94996454880593a9',['Intimidate','Sand Veil'],firstRematch],
   [506,'d928b8bbe4c76118',['Intimidate','Sand Veil'],secondFuchsia],
   [509,'b3699a28e3e44136',['Intimidate','Sand Veil'],thirdChampion],
 ]],
];

const venues=new Map(),retiredReferences=new Set();
for(const [key,area,article,french,chinese,serebii,lineups] of routes){
 const publishedSource=wiki+article;
 for(const [id,reference,abilities,stage,details] of lineups){
  const sources=[frenchWiki+french,chineseWiki+chinese,pokearth+serebii,
   ...(stage?.order>1?[vsSeeker,rematchGuide]:[]),...(stage===nuggetBridge?[nuggetGuide]:[]),...(details?.sources??[])];
  venues.set('archive:firered_leafgreen:'+id,{
   key,area,encounterLocation:area,publishedSource,verified:true,abilities,...stage,...details,sources,
  });
  if(reference)retiredReferences.add(reference);
 }
}

const letsGoDoug={
 lookup:'bug-catcher-doug-viridian-forest',
 sources:[wiki+'Viridian_Forest#Generation_VII_2',route2Doug],
};
const isFrlg=game=>game==='firered'||game==='leafgreen';
export const retiredFrlgRouteReference=(game,id)=>isFrlg(game)&&retiredReferences.has(id);
export function frlgRouteTrainerReview(game,battle){
 if(isFrlg(game))return venues.get(battle);
 if((game==='lets-go-pikachu'||game==='lets-go-eevee')&&battle==='reference:90adf020775c2457')return letsGoDoug;
}

