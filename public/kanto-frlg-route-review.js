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
const fearowLearnset=wiki+'Fearow_(Pokémon)/Generation_III_learnset';
const poliwhirlLearnset=wiki+'Poliwhirl_(Pokémon)/Generation_III_learnset';
const beedrillLearnset=wiki+'Beedrill_(Pokémon)/Generation_III_learnset';
const persianLearnset=wiki+'Persian_(Pokémon)/Generation_III_learnset';
const unovaJeremy=wiki+'Chargestone_Cave#Trainers';
const hoennDrew=wiki+'Hoenn_Route_111#Trainers';
const sinnohDrew=wiki+'Hearthome_Gym#Trainers';
const nuggetGuide=wiki+'Walkthrough:Pok%C3%A9mon_FireRed_and_LeafGreen/Part_5#Nugget_Bridge';
const harden=['Harden'];
const beedrillMoves=['Fury Attack','Focus Energy'];
const raticateBefore20=['Tackle','Tail Whip','Quick Attack','Hyper Fang'];
const raticateAfter20=['Tail Whip','Quick Attack','Hyper Fang','Scary Face'];

const initial={kind:'First Battle',order:1};
const firstRematch={kind:'First Rematch',order:2,condition:'After getting the Vs. Seeker • Defeat the opening team, then use the Vs. Seeker near this Trainer.'};
const secondFuchsia={kind:'Second Rematch',order:3,condition:'After reaching Fuchsia City • Use the Vs. Seeker after defeating the previous team.'};
const thirdSapphire={kind:'Third Rematch',order:4,condition:'After delivering the Sapphire to Celio • Use the Vs. Seeker after defeating the previous team.'};
const thirdChampion={kind:'Third Rematch',order:4,condition:'After becoming Champion • Use the Vs. Seeker after defeating the previous team.'};
const celadonRematch={kind:'Vs. Seeker Rematch',order:2,condition:'After reaching Celadon City • Use the Vs. Seeker after defeating the opening team.'};
const firstCeladon={...celadonRematch,kind:'First Rematch'};
const secondChampion={...thirdChampion,kind:'Second Rematch',order:3};
const fuchsiaRematch={...secondFuchsia,kind:'Vs. Seeker Rematch',order:2};
const firstDouble={...initial,kind:'First Double Battle'};
const doubleFuchsia={...fuchsiaRematch,kind:'Double Battle Rematch'};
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
 ['kanto-route-4','Kanto Route 4','Kanto_Route_4#Generation_III_2',
  'Route_4_(Kanto)#Troisième_génération_2','４号道路（关都）#训练家','route4.shtml',[
   [119,'7dbe9307bd019ae7',['Effect Spore','Effect Spore','Effect Spore']],
 ]],
 ['kanto-route-6','Kanto Route 6','Kanto_Route_6#Generation_III_2',
  'Route_6_(Kanto)#Troisième_génération_2','６号道路（关都）#训练家','route6.shtml',[
   [111,'b931aed87d0261a2',['Shield Dust','Shield Dust','Shield Dust']],
   [145,'75f54d2cd1d98546',['Torrent'],initial],
   [151,'b9af4920a1f169f1',['Run Away','Static']],
   [112,'1176df11a8bb5d04',['Compound Eyes']],
   [152,'1f0a32005e23e267',['Keen Eye','Keen Eye','Keen Eye'],initial],
   [146,'c7b063291dc92dae',['Keen Eye','Run Away'],initial,{moves:{1:raticateBefore20},sources:[raticateLearnset]}],
   [624,'de715eed1b60f901',['Torrent'],firstRematch],
   [625,'0fbc69d3b2f7f7f7',['Torrent'],secondFuchsia],
   [626,'c2148ac6b8fea34b',['Torrent'],thirdSapphire],
   [630,'8540c3552b2e4ffd',['Keen Eye','Keen Eye','Keen Eye'],firstRematch],
   [631,['5f9f78dd3b486d22','141c4f2f81bc8ae4'],['Keen Eye','Keen Eye','Keen Eye'],secondFuchsia],
   [632,null,['Keen Eye','Keen Eye','Keen Eye'],thirdChampion],
   [627,'6a25d2af69623b7b',['Keen Eye','Run Away'],firstRematch,{moves:{1:raticateAfter20},sources:[raticateLearnset]}],
   [628,'81b1eb0ba95b1ce8',['Keen Eye','Run Away'],secondFuchsia,{reward:580,moves:{0:['Growl','Leer','Fury Attack','Pursuit'],1:raticateAfter20},sources:[fearowLearnset,raticateLearnset,prizeMoney]}],
   [629,'4e6ad419f084fd59',['Keen Eye','Run Away'],thirdSapphire],
 ]],
 ['kanto-route-8','Kanto Route 8','Kanto_Route_8#Generation_III_2',
  'Route_8_(Kanto)#Troisième_génération_2','８号道路（关都）#训练家','route8.shtml',[
   [131,'20305c992374c210',['Cute Charm','Cute Charm']],
   [264,null,['Intimidate','Flash Fire'],initial],
   [172,'9a4c81fcf323ea2c',['Stench','Stench','Stench'],initial],
   [484,'2362f98ac3c2c483',['Cute Charm','Cute Charm'],firstDouble,{lookup:'eli-anne'}],
   [128,'3f94b677fbeb69d9',['Poison Point','Poison Point']],
   [173,'ab070ac07735f53f',['Levitate']],
   [129,'8cdb650836aa9da8',['Pickup','Pickup','Pickup']],
   [130,'d357ecfb014a67f2',['Keen Eye','Run Away','Poison Point','Pickup','Static'],initial],
   [536,'7c478ca55a872cb2',['Stench','Stench'],initial],
   [535,'81611fb29ff6a6f0',['Levitate','Levitate','Stench']],
   [262,null,['Water Absorb','Water Absorb','Water Absorb'],null,{moves:{2:['Bubble','Hypnosis','Water Gun','Double Slap']},sources:[poliwhirlLearnset]}],
   [171,'5e47a7b544e3c911',['Soundproof','Soundproof','Magnet Pull','Levitate'],null,{partyOrder:[0,2,3,1]}],
   [651,null,['Intimidate','Flash Fire'],fuchsiaRematch],
   [650,'2b4d5b9af6d5dd02',['Stench','Stench','Stench'],fuchsiaRematch],
   [533,'27ae49e1492c646e',['Cute Charm','Cute Charm'],doubleFuchsia,{lookup:'eli-anne'}],
   [648,'cbb50baff416c711',['Keen Eye','Run Away','Poison Point','Pickup','Static'],firstCeladon,{moves:{1:raticateAfter20},sources:[raticateLearnset]}],
   [649,'1efdb1f00f262718',['Keen Eye','Run Away','Poison Point','Limber','Static'],secondChampion],
   [652,'86d685e1d2e70542',['Stench','Stench'],fuchsiaRematch],
 ]],
 ['kanto-route-9','Kanto Route 9','Kanto_Route_9#Generation_III_2',
  'Route_9_(Kanto)#Troisième_génération_2','９号道路（关都）#训练家','route9.shtml',[
   [154,'7a90d3429106550a',['Chlorophyll','Chlorophyll','Chlorophyll','Chlorophyll'],initial],
   [465,'5eac0c335fa6630d',['Guts','Rock Head'],initial,{lookup:'hiker-jeremy-kanto',sources:[unovaJeremy]}],
   [148,'0af32d4f8a5daf58',['Intimidate','Blaze'],initial],
   [114,'0925c147de771f11',['Swarm','Swarm'],null,{moves:{0:beedrillMoves,1:beedrillMoves},sources:[beedrillLearnset]}],
   [185,'4c69bac44508efc9',['Rock Head','Rock Head']],
   [115,'431e327b396809b4',['Shield Dust','Shield Dust','Compound Eyes']],
   [149,'56a0974fa14edb9c',['Run Away','Sand Veil','Intimidate','Sand Veil'],null,{lookup:'camper-drew-route-9',sources:[hoennDrew,sinnohDrew]}],
   [186,'b49f37c3daedd090',['Rock Head','Rock Head','Guts'],null,{partyOrder:[0,2,1]}],
   [155,'68ee8803a64dd9eb',['Pickup']],
   [640,'1d0d70385b664268',['Pickup'],firstCeladon],
   [641,'80c52d46636ec6ca',['Limber'],secondFuchsia,{moves:{0:['Growl','Bite','Pay Day','Feint Attack']},sources:[persianLearnset]}],
   [642,'f112b96f0fbac4ff',['Limber'],thirdSapphire],
   [643,'390d2e3a19688611',['Guts','Rock Head'],fuchsiaRematch,{lookup:'hiker-jeremy-kanto',sources:[unovaJeremy]}],
   [637,'bf82b4c6334c756e',['Intimidate','Blaze'],firstCeladon],
   [638,'5963954d9007f32d',['Intimidate','Blaze'],secondFuchsia],
   [639,'a5b0229221d82686',['Intimidate','Blaze'],thirdSapphire],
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
  for(const duplicate of [reference].flat())if(duplicate)retiredReferences.add(duplicate);
 }
}

const letsGoRouteIdentities=new Map([
 ['reference:90adf020775c2457',{lookup:'bug-catcher-doug-viridian-forest',sources:[wiki+'Viridian_Forest#Generation_VII_2',route2Doug]}],
 ['reference:d15c03939ec9f59f',{lookup:'super-nerd-glenn',sources:[wiki+'Kanto_Route_8#Generation_VII_2']}],
 ['reference:95eec25a0aec39e1',{lookup:'hiker-brice',sources:[wiki+'Kanto_Route_9#Generation_VII_2']}],
 ['reference:059b886e6cd91711',{lookup:'camper-chris',sources:[wiki+'Kanto_Route_9#Generation_VII_2']}],
 ['reference:5e1d2b709cfc9033',{lookup:'hiker-jeremy-kanto',sources:[wiki+'Kanto_Route_9#Generation_VII_2',unovaJeremy]}],
 ['reference:dacf9cc1e7d906bc',{lookup:'camper-drew-route-9',sources:[wiki+'Kanto_Route_9#Generation_VII_2',hoennDrew,sinnohDrew]}],
 ['reference:81eb214f7958aff6',{lookup:'picnicker-alicia-lgpe',sources:[wiki+'Kanto_Route_9#Generation_VII_2']}],
 ['reference:48e8aade12b5e292',{lookup:'picnicker-caitlin-lgpe',sources:[wiki+'Kanto_Route_9#Generation_VII_2']}],
]);
const isFrlg=game=>game==='firered'||game==='leafgreen';
export const retiredFrlgRouteReference=(game,id)=>isFrlg(game)&&retiredReferences.has(id);
export function frlgRouteTrainerReview(game,battle){
 if(isFrlg(game))return venues.get(battle);
 if(game==='lets-go-pikachu'||game==='lets-go-eevee')return letsGoRouteIdentities.get(battle);
}
