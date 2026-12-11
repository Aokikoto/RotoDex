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
const gravelerLearnset=wiki+'Graveler_(Pokémon)/Generation_III_learnset';
const magnetonLearnset=wiki+'Magneton_(Pokémon)/Generation_III_learnset';
const seakingLearnset=wiki+'Seaking_(Pokémon)/Generation_III_learnset';
const route9Heidi=wiki+'Kanto_Route_9#Generation_IV_2';
const hoennHeidi=wiki+'Hoenn_Route_111#Trainers';
const hoennAndrew=wiki+'Hoenn_Route_103#Trainers';
const sinnohAndrew=wiki+'Sinnoh_Route_205#Trainers';
const unovaAndrew=wiki+'Unova_Route_4#Trainers';
const route17Ernest=wiki+'Kanto_Route_17#Generation_IV_2';
const hoennBecky=wiki+'Hoenn_Route_111#Trainers';
const tidalCouple=wiki+'S.S._Tidal#Trainers';
const seadraLearnset=wiki+'Seadra_(Pokémon)/Generation_III_learnset';
const poliwrathLearnset=wiki+'Poliwrath_(Pokémon)/Generation_III_learnset';
const hoennDouglas=wiki+'Hoenn_Route_106#Trainers';
const hoennIrene=wiki+'Hoenn_Route_111#Trainers';
const hoennWade=wiki+'Hoenn_Route_118#Trainers';
const kalosWade=wiki+'Kalos_Route_16#Trainers';
const hoennSpencer=wiki+'Hoenn_Route_124#Trainers';
const nuggetGuide=wiki+'Walkthrough:Pok%C3%A9mon_FireRed_and_LeafGreen/Part_5#Nugget_Bridge';
const harden=['Harden'];
const beedrillMoves=['Fury Attack','Focus Energy'];
const raticateBefore20=['Tackle','Tail Whip','Quick Attack','Hyper Fang'];
const raticateAfter20=['Tail Whip','Quick Attack','Hyper Fang','Scary Face'];

const fearowWithGrowl=['Growl','Leer','Fury Attack','Pursuit'];

const seakingWithWaterSport=['Water Sport','Supersonic','Horn Attack','Flail'];
const seadraWithBubble=['Bubble','Smokescreen','Leer','Water Gun'];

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
const firstFuchsia={...fuchsiaRematch,kind:'First Rematch'};
const secondSapphire={...thirdSapphire,kind:'Second Rematch',order:3};
const firstDoubleFuchsia={...doubleFuchsia,kind:'First Double Battle Rematch'};
const doubleSapphire={...secondSapphire,kind:'Second Double Battle Rematch'};
const championRematch={...secondChampion,kind:'Vs. Seeker Rematch',order:2};
const secondDoubleChampion={...secondChampion,kind:'Second Double Battle Rematch'};
const thirdDoubleSapphire={...thirdSapphire,kind:'Third Double Battle Rematch'};
const sapphireRematch={...secondSapphire,kind:'Vs. Seeker Rematch',order:2};
const firstChampion={...championRematch,kind:'First Rematch'};
const firstDoubleChampion={...championRematch,kind:'First Double Battle Rematch'};
const northTunnel='Northern segment, on the Route 9 side of Rock Tunnel.';
const southTunnel='Southern segment, on the Lavender Town side of Rock Tunnel.';
const powerPlantShore='Use Surf to reach the shore southwest of the Power Plant.';
const northSnorlax='North of the sleeping Snorlax, on the Lavender Town side.';
const southSnorlax='South of the sleeping Snorlax, on the Route 13 side.';
const cyclingRoad='A Bicycle is required on Cycling Road.';
const route16Cut='Use Cut to take the northern path past the tall grass.';
const route19Beach='On the beach south of Fuchsia City.';
const seafoamEast='Use Surf to reach the east side of the Seafoam Islands from Route 19.';
const routeAccess={
 'kanto-route-16':cyclingRoad+' From Celadon City, clear the sleeping Snorlax with the Poké Flute.',
 'kanto-route-17':cyclingRoad,
 'kanto-route-18':'In the grass south of the main path, on the Fuchsia City side of the Cycling Road gate.',
 'kanto-route-19':'Use Surf off the beach south of Fuchsia City.',
 'kanto-route-20':'Use Surf to reach the west side of the Seafoam Islands from Cinnabar Island.',
 'kanto-route-21':'Use Surf between Pallet Town and Cinnabar Island.',
};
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
 ['kanto-route-10','Kanto Route 10','Kanto_Route_10#Generation_III_2',
  'Route_10_(Kanto)#Troisième_génération_2','１０号道路（关都）#训练家','route10.shtml',[
   [156,'433a728598d3aceb',['Static','Cute Charm'],null,{lookup:'picnicker-heidi-route-10',sources:[route9Heidi,hoennHeidi],condition:northTunnel}],
   [162,null,['Lightning Rod','Own Tempo'],initial,{alias:'PokéManiac Mark',condition:powerPlantShore}],
   [157,'2e6e45c1697a7af9',['Keen Eye','Keen Eye'],null,{condition:southTunnel}],
   [187,'799eb0df4421b1dc',['Rock Head','Rock Head'],null,{condition:southTunnel}],
   [188,'57f6ae36731631ea',['Rock Head','Rock Head'],initial,{moves:{1:['Defense Curl','Mud Sport','Rock Throw','Magnitude']},sources:[gravelerLearnset],condition:southTunnel}],
   [163,null,['Rock Head','Oblivious'],initial,{alias:'PokéManiac Herman',condition:southTunnel}],
   [594,null,['Lightning Rod','Own Tempo'],firstFuchsia,{alias:'PokéManiac Mark',condition:powerPlantShore}],
   [644,null,['Lightning Rod','Own Tempo'],secondSapphire,{alias:'PokéManiac Mark',condition:powerPlantShore}],
   [647,'5a0645475ada3779',['Rock Head','Rock Head'],fuchsiaRematch,{condition:southTunnel}],
   [645,null,['Rock Head','Oblivious'],firstFuchsia,{alias:'PokéManiac Herman',condition:southTunnel}],
   [646,null,['Rock Head','Oblivious'],secondSapphire,{alias:'PokéManiac Herman',reward:2592,sources:[prizeMoney],condition:southTunnel}],
 ]],
 ['kanto-route-11','Kanto Route 11','Kanto_Route_11#Generation_III_2',
  'Route_11_(Kanto)#Troisième_génération_2','１１号道路（关都）#训练家','route11.shtml',[
   [97,'c886746060e5ab6f',['Intimidate']],
   [258,null,['Water Absorb','Swift Swim']],
   [222,'0098cc2436c43702',['Magnet Pull','Magnet Pull','Magnet Pull'],initial,{moves:{2:['Tackle','Thunder Shock','Supersonic','Sonic Boom']},sources:[magnetonLearnset]}],
   [100,'e25ab4b0c74d5da0',['Poison Point','Poison Point']],
   [98,'788b211761032737',['Sand Veil','Inner Focus']],
   [259,null,['Chlorophyll','Chlorophyll']],
   [221,'cc98cbcbb3516d8e',['Magnet Pull']],
   [261,null,['Intimidate','Flash Fire'],initial],
   [99,'20356f8e45136c95',['Run Away','Run Away','Run Away'],initial,{moves:{2:raticateBefore20},sources:[raticateLearnset]}],
   [260,null,['Soundproof','Magnet Pull']],
   [635,'f06c06849b5e9b87',['Magnet Pull','Magnet Pull','Magnet Pull'],fuchsiaRematch],
   [636,null,['Intimidate','Flash Fire'],fuchsiaRematch],
   [633,'bf8f0d8b7582639f',['Run Away','Run Away','Run Away'],firstCeladon,{moves:{1:raticateAfter20,2:raticateAfter20},sources:[raticateLearnset]}],
   [634,'b66300d645f4684e',['Run Away','Run Away','Run Away'],secondChampion],
 ]],
 ['kanto-route-12','Kanto Route 12','Kanto_Route_12#Generation_III_2',
  'Route_12_(Kanto)#Troisième_génération_2','１２号道路（关都）#训练家','route12.shtml',[
   [225,'375c9fbdb6cf6e49',['Swift Swim','Water Absorb','Swift Swim'],null,{condition:northSnorlax}],
   [226,'3f6cc6409634d67d',['Clear Body','Swift Swim'],null,{condition:northSnorlax}],
   [227,'3f3568bacaff2da0',['Swift Swim'],null,{condition:northSnorlax}],
   [228,'2a036f2725f2de6d',['Water Absorb','Shell Armor','Swift Swim','Swift Swim'],initial,{condition:northSnorlax}],
   [486,'51202aa202b2953f',['Poison Point','Poison Point'],firstDouble,{lookup:'gia-jes',condition:northSnorlax}],
   [285,null,['Soundproof','Soundproof'],initial,{condition:southSnorlax}],
   [477,'736286144e291093',['Poison Point','Poison Point'],null,{condition:southSnorlax+' Use Cut to reach Justin.'}],
   [233,'9e632d0d0d4454a8',['Swift Swim','Swift Swim'],null,{lookup:'fisherman-andrew-kanto',sources:[hoennAndrew,sinnohAndrew,unovaAndrew],condition:southSnorlax}],
   [653,'ca0e3aa3fbc01328',['Water Absorb','Shell Armor','Swift Swim','Poison Point'],fuchsiaRematch,{moves:{2:seakingWithWaterSport},sources:[seakingLearnset],condition:northSnorlax}],
   [706,'ee093115fdd44239',['Poison Point','Poison Point'],firstDoubleFuchsia,{lookup:'gia-jes',partyOrder:[1,0],condition:northSnorlax}],
   [707,'8ab0191431f62cd7',['Poison Point','Poison Point'],doubleSapphire,{lookup:'gia-jes',condition:northSnorlax}],
   [654,null,['Soundproof','Soundproof'],fuchsiaRematch,{condition:southSnorlax}],
 ]],
 ['kanto-route-13','Kanto Route 13','Kanto_Route_13#Generation_III_2',
  'Route_13_(Kanto)#Troisième_génération_2','１３号道路（关都）#训练家','route13.shtml',[
   [466,null,['Swift Swim','Water Absorb','Swift Swim']],
   [300,null,['Keen Eye','Keen Eye']],
   [467,'64b73f7e451ee58f',['Keen Eye','Pickup','Run Away','Static','Pickup'],initial],
   [268,null,['Run Away','Static','Run Away']],
   [269,'de90e125ce7665e3',['Cute Charm','Pickup'],initial,{reward:2088,sources:[prizeMoney]}],
   [468,null,['Water Absorb','Water Absorb']],
   [469,'898467eeb617b4f2',['Keen Eye','Pickup','Keen Eye','Keen Eye']],
   [302,null,['Keen Eye','Keen Eye','Keen Eye','Keen Eye'],initial,{moves:{3:fearowWithGrowl},sources:[fearowLearnset]}],
   [301,null,['Keen Eye','Keen Eye','Keen Eye','Keen Eye','Keen Eye']],
   [195,null,['Levitate','Levitate','Levitate']],
   [658,'c3720bcfae976afa',['Keen Eye','Pickup','Run Away','Static','Pickup'],firstFuchsia,{moves:{2:raticateAfter20},sources:[raticateLearnset]}],
   [659,'92430e505b766de9',['Keen Eye','Limber','Run Away','Static','Limber'],secondChampion],
   [660,'22b91bf1549f222a',['Keen Eye','Limber','Run Away','Static','Limber'],thirdSapphire],
   [655,'439020c3cf964afd',['Cute Charm','Limber'],championRematch],
   [656,null,['Keen Eye','Keen Eye','Keen Eye','Keen Eye'],firstFuchsia,{moves:{2:fearowWithGrowl,3:fearowWithGrowl},sources:[fearowLearnset]}],
   [657,null,['Keen Eye','Keen Eye','Keen Eye','Keen Eye'],secondChampion],
 ]],
 ['kanto-route-14','Kanto Route 14','Kanto_Route_14#Generation_III_2',
  'Route_14_(Kanto)#Troisième_génération_2','１４号道路（关都）#训练家','route14.shtml',[
   [313,null,['Keen Eye','Run Away','Keen Eye']],
   [314,null,['Keen Eye','Keen Eye','Keen Eye','Keen Eye'],null,{moves:{3:fearowWithGrowl},sources:[fearowLearnset]}],
   [316,null,['Keen Eye','Run Away','Keen Eye'],initial,{moves:{2:fearowWithGrowl},sources:[fearowLearnset]}],
   [315,null,['Keen Eye','Keen Eye'],null,{moves:{1:fearowWithGrowl},sources:[fearowLearnset]}],
   [303,null,['Keen Eye']],
   [304,null,['Keen Eye','Keen Eye'],initial,{moves:{1:fearowWithGrowl},sources:[fearowLearnset]}],
   [487,'7071a65f638a1539',['Blaze','Torrent']],
   [209,null,['Levitate','Stench']],
   [196,null,['Levitate','Stench']],
   [208,null,['Stench','Stench','Levitate']],
   [207,null,['Levitate','Levitate','Stench','Levitate'],initial],
   [664,null,['Keen Eye','Run Away','Keen Eye'],firstFuchsia,{moves:{0:fearowWithGrowl,2:fearowWithGrowl},sources:[fearowLearnset]}],
   [665,null,['Keen Eye','Run Away','Keen Eye'],secondChampion],
   [662,null,['Keen Eye','Keen Eye'],firstFuchsia],
   [663,null,['Keen Eye','Keen Eye'],secondChampion],
   [661,null,['Levitate','Levitate','Stench','Levitate'],championRematch],
 ]],
 ['kanto-route-15','Kanto Route 15','Kanto_Route_15#Generation_III_2',
  'Route_15_(Kanto)#Troisième_génération_2','１５号道路（关都）/训练家（火红/叶绿）','route15.shtml',[
   [480,'44e384d266a20039',['Static','Static'],initial,{lookup:'picnicker-becky-kanto',sources:[hoennBecky]}],
   [488,null,['Keen Eye','Limber'],firstDouble],
   [481,null,['Cute Charm']],
   [197,null,['Levitate','Levitate','Levitate','Levitate','Stench'],null,{lookup:'biker-ernest',sharedBattle:'biker-ernest',sources:[route17Ernest]}],
   [198,null,['Levitate','Stench','Levitate']],
   [273,null,['Keen Eye','Cute Charm'],initial],
   [274,null,['Overgrow','Overgrow'],null,{lookup:'beauty-olivia-kanto',sharedBattle:'beauty-olivia-kanto'}],
   [479,'749615d9a124f6c3',['Chlorophyll','Chlorophyll','Chlorophyll']],
   [306,null,['Run Away','Run Away','Run Away'],initial],
   [305,null,['Keen Eye','Keen Eye','Run Away','Keen Eye']],
   [478,'abc6e642f7ec139b',['Chlorophyll','Chlorophyll','Chlorophyll']],
   [666,null,['Keen Eye','Cute Charm'],championRematch],
   [667,null,['Run Away','Run Away','Run Away'],firstFuchsia],
   [668,null,['Run Away','Run Away','Run Away'],secondChampion],
   [669,'e3f50ed4d2d2832a',['Static','Static'],firstFuchsia,{lookup:'picnicker-becky-kanto',sources:[hoennBecky]}],
   [670,'40d1331ab55c0b78',['Static','Static'],secondChampion,{lookup:'picnicker-becky-kanto',sources:[hoennBecky]}],
   [671,'8395832535685934',['Static','Static'],thirdSapphire,{lookup:'picnicker-becky-kanto',sources:[hoennBecky]}],
   [672,null,['Keen Eye','Limber'],firstDoubleFuchsia],
   [673,null,['Keen Eye','Limber'],secondDoubleChampion],
   [674,null,['Keen Eye','Limber'],thirdDoubleSapphire],
 ]],
 ['kanto-route-16','Kanto Route 16','Kanto_Route_16#Generation_III_2',
  'Route_16_(Kanto)#Troisième_génération_2','１６号道路（关都）#訓練家','route16.shtml',[
   [489,'4333848ae51ba201',['Run Away','Flash Fire'],null,{condition:route16Cut,sources:[tidalCouple]}],
   [199,null,['Stench','Levitate']],
   [249,null,['Guts','Vital Spirit','Guts']],
   [250,null,['Vital Spirit','Guts']],
   [201,null,['Levitate']],
   [202,null,['Levitate','Levitate','Levitate'],initial],
   [251,null,['Vital Spirit','Guts'],initial],
   [675,null,['Levitate','Levitate','Levitate'],championRematch],
   [676,null,['Vital Spirit','Guts'],championRematch],
 ]],
 ['kanto-route-17','Kanto Route 17','Kanto_Route_17#Generation_III_2',
  'Route_17_(Kanto)#Troisième_génération_2','１７号道路（关都）#訓練家','route17.shtml',[
   [253,null,['Guts','Guts'],initial],
   [470,'aa812d97595b5fe6',['Levitate','Levitate','Levitate']],
   [252,null,['Vital Spirit','Vital Spirit']],
   [203,'4fd1b41ac0fc7cb3',['Stench']],
   [255,null,['Vital Spirit','Vital Spirit','Guts','Guts']],
   [204,null,['Soundproof','Soundproof']],
   [254,null,['Guts']],
   [256,null,['Vital Spirit','Guts'],initial],
   [205,null,['Levitate','Stench'],initial],
   [206,null,['Levitate','Levitate','Levitate','Levitate','Levitate']],
   [678,null,['Guts','Guts'],championRematch],
   [679,null,['Vital Spirit','Guts'],championRematch],
   [677,null,['Levitate','Stench'],championRematch],
 ]],
 ['kanto-route-18','Kanto Route 18','Kanto_Route_18#Generation_III_2',
  'Route_18_(Kanto)#Troisième_génération','１８号道路（关都）#訓練家','route18.shtml',[
   [309,null,['Keen Eye','Keen Eye','Keen Eye','Keen Eye'],initial,{moves:{2:fearowWithGrowl},sources:[fearowLearnset]}],
   [307,null,['Keen Eye','Keen Eye'],null,{moves:{1:fearowWithGrowl},sources:[fearowLearnset]}],
   [308,null,['Run Away']],
   [680,null,['Keen Eye','Keen Eye','Keen Eye','Keen Eye'],firstFuchsia,{moves:{0:fearowWithGrowl,2:fearowWithGrowl},sources:[fearowLearnset]}],
   [681,null,['Keen Eye','Keen Eye','Keen Eye','Keen Eye'],secondChampion],
 ]],
 ['kanto-route-19','Kanto Route 19','Kanto_Route_19#Generation_III_3',
  'Chenal_19_(Kanto)#Troisième_génération','１９号水路（关都）#訓練家','route19.shtml',[
   [235,'aa8c1c8c7eb24365',['Clear Body','Shell Armor'],null,{condition:route19Beach,alias:'Swimmer Richard'}],
   [236,'64f08c6e99e83d8c',['Swift Swim','Swift Swim','Illuminate'],null,{condition:route19Beach,alias:'Swimmer Reece'}],
   [240,'103c9e7e7b57736a',['Swift Swim','Swift Swim'],initial,{alias:'Swimmer Tony'}],
   [239,'a02be7205604943c',['Swift Swim','Shell Armor','Swift Swim'],null,{alias:'Swimmer David'}],
   [238,'a2a812a6cddb35de',['Swift Swim','Clear Body','Clear Body','Swift Swim'],null,{lookup:'swimmer-douglas-kanto',sources:[hoennDouglas],alias:'Swimmer Douglas'}],
   [237,'a3a0bddc9f81229e',['Water Absorb','Water Absorb'],initial,{alias:'Swimmer Matthew'}],
   [490,null,['Swift Swim','Swift Swim'],null,{alias:'Sis and Bro Lia & Luc'}],
   [241,'166c00c4374724cf',['Clear Body','Clear Body','Illuminate','Swift Swim','Clear Body'],null,{alias:'Swimmer Axle'}],
   [277,'d310cbc995944541',['Swift Swim','Swift Swim'],initial,{alias:'Swimmer Alice'}],
   [276,'b08dee2f37cde312',['Water Absorb','Swift Swim','Swift Swim','Swift Swim','Water Absorb'],null,{moves:{2:seakingWithWaterSport},sources:[seakingLearnset],alias:'Swimmer Anya'}],
   [278,'54c597c6f1c82457',['Illuminate','Illuminate','Illuminate'],null,{alias:'Swimmer Connie'}],
   [733,'1193b67d70fe8688',['Poison Point','Poison Point'],championRematch,{alias:'Swimmer Tony'}],
   [732,'193b877c70541be9',['Water Absorb','Water Absorb'],championRematch,{moves:{1:['Hypnosis','Water Gun','Double Slap','Submission']},sources:[poliwrathLearnset],alias:'Swimmer Matthew'}],
   [682,'1f76e3ff27b8ab95',['Swift Swim','Swift Swim'],championRematch,{alias:'Swimmer Alice'}],
 ]],
 ['kanto-route-20','Kanto Route 20','Kanto_Route_20#Generation_III_3',
  'Chenal_20_(Kanto)#Troisième_génération_2','２０号水路（关都）#訓練家','route20.shtml',[
   [242,'914eae8e527cbe34',['Shell Armor','Shell Armor'],null,{condition:seafoamEast,alias:'Swimmer Barry'}],
   [244,'2c916b29e0b1a066',['Swift Swim','Swift Swim','Poison Point','Swift Swim'],initial,{moves:{2:seadraWithBubble},sources:[seadraLearnset],condition:seafoamEast,alias:'Swimmer Darrin'}],
   [279,'3c1ce7ce86cc4710',['Poison Point','Swift Swim','Poison Point'],null,{condition:seafoamEast,alias:'Swimmer Shirley'}],
   [270,'c3da0b2505d75eae',['Swift Swim'],null,{condition:seafoamEast,alias:'Swimmer Tiffany'}],
   [473,'5015a74faf00455c',['Clear Body','Swift Swim','Thick Fat'],null,{lookup:'picnicker-irene-kanto',sources:[hoennIrene]}],
   [310,null,['Keen Eye','Keen Eye','Keen Eye'],null,{moves:{0:fearowWithGrowl,1:fearowWithGrowl},sources:[fearowLearnset]}],
   [271,'c0eea56d02c71aaa',['Shell Armor','Shell Armor','Shell Armor'],null,{alias:'Swimmer Nora'}],
   [243,'ea312e851b44f7b7',['Illuminate'],null,{alias:'Swimmer Dean'}],
   [472,'59c1c6c772ad05c2',['Swift Swim','Swift Swim'],initial],
   [272,'5d7d1bcd72848991',['Water Absorb','Swift Swim'],initial,{alias:'Swimmer Melissa'}],
   [683,'89efac562908cc74',['Poison Point','Poison Point','Poison Point','Poison Point'],sapphireRematch,{condition:seafoamEast,alias:'Swimmer Darrin'}],
   [684,'052389cb8a76fdd4',['Swift Swim','Swift Swim'],firstChampion,{reward:980,sources:[prizeMoney]}],
   [685,'9e8e31d16b67efbe',['Swift Swim','Swift Swim'],secondSapphire],
   [734,'6ca387247827afdf',['Water Absorb','Swift Swim'],championRematch,{alias:'Swimmer Melissa'}],
 ]],
 ['kanto-route-21','Kanto Route 21','Kanto_Route_21#Generation_III_2',
  'Chenal_21_(Kanto)#Troisième_génération_2','２１号水路（关都）#訓練家','route21.shtml',[
   [231,'a37fceae281b2060',['Swift Swim','Swift Swim','Swift Swim','Swift Swim','Swift Swim','Swift Swim'],initial,{lookup:'fisherman-wade-kanto',sources:[hoennWade,kalosWade]}],
   [229,'e5df99d1884403fd',['Swift Swim','Swift Swim','Swift Swim','Swift Swim'],null,{moves:{0:seakingWithWaterSport,2:seakingWithWaterSport,3:seakingWithWaterSport},sources:[seakingLearnset]}],
   [491,null,['Poison Point','Illuminate'],firstDouble,{alias:'Sis and Bro Lil & Ian'}],
   [245,'71fd7ac021ddfa3d',['Poison Point','Clear Body'],null,{lookup:'swimmer-spencer-kanto',sources:[hoennSpencer],alias:'Swimmer Spencer'}],
   [230,'11f17041351cf4cc',['Shell Armor','Shell Armor']],
   [232,'37156bfd1261574f',['Swift Swim','Swift Swim'],null,{lookup:'fisherman-nolan-kanto'}],
   [246,'3e5d8693abbb0ec8',['Illuminate'],initial,{lookup:'swimmer-jack',alias:'Swimmer Jack'}],
   [248,'50c2bb9a06e55250',['Water Absorb','Clear Body','Poison Point'],null,{alias:'Swimmer Roland'}],
   [247,'6e52cfe4af6c2e2f',['Illuminate','Torrent'],null,{alias:'Swimmer Jerome'}],
   [686,'d7e68092b6e6af62',['Swift Swim','Swift Swim','Swift Swim','Swift Swim','Swift Swim','Swift Swim'],championRematch,{lookup:'fisherman-wade-kanto',sources:[hoennWade,kalosWade]}],
   [688,null,['Poison Point','Illuminate'],firstDoubleChampion,{alias:'Sis and Bro Lil & Ian'}],
   [689,null,['Poison Point','Illuminate'],doubleSapphire,{alias:'Sis and Bro Lil & Ian'}],
   [687,'f06619610d04c220',['Illuminate'],championRematch,{lookup:'swimmer-jack',alias:'Swimmer Jack'}],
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
   condition:[stage?.condition,details?.condition??routeAccess[key]].filter(Boolean).join(' • '),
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
 ['reference:c5d9fdbc205e54ec',{lookup:'hiker-trent',sources:[wiki+'Kanto_Route_10#Generation_VII_2']}],
 ['reference:955e9404dfa3e5c7',{lookup:'fisherman-andrew-kanto',sources:[wiki+'Kanto_Route_12#Generation_VII_2',hoennAndrew,sinnohAndrew,unovaAndrew]}],
 ['reference:0778f068d61a64a4',{lookup:'bird-keeper-perry',sources:[wiki+'Kanto_Route_13#Generation_VII_2']}],
 ['reference:216956402f16962b',{lookup:'bird-keeper-beck',sources:[wiki+'Kanto_Route_14#Generation_VII_2']}],
 ['reference:b4bd7f53f5c0221e',{lookup:'biker-ernest',sources:[wiki+'Kanto_Route_15#Generation_VII_2',route17Ernest]}],
 ['reference:81eb214f7958aff6',{lookup:'picnicker-alicia-lgpe',sources:[wiki+'Kanto_Route_9#Generation_VII_2']}],
 ['reference:48e8aade12b5e292',{lookup:'picnicker-caitlin-lgpe',sources:[wiki+'Kanto_Route_9#Generation_VII_2']}],
]);
for(const [route,id,lookup] of [
 [19,'3080f986dee65367','swimmer-m-richard'],
 [19,'72036b28159c1aa0','swimmer-m-reece'],
 [19,'3000e660a123ea3d','swimmer-m-david'],
 [19,'652f9cc410e2c1e2','swimmer-m-axle'],
 [19,'a9b34ccc1b9d5bbb','swimmer-f-alice'],
 [19,'bae9cefba0ae6d01','swimmer-f-anya'],
 [19,'5c9ffe149df852a7','swimmer-f-connie'],
 [20,'af7c7e2d04a63235','swimmer-m-darrin'],
 [20,'c7214a9b5c7a2ea7','swimmer-f-shirley'],
 [20,'6f980ca2f848e1aa','picnicker-irene-kanto'],
 [20,'0aace7340a3b3563','swimmer-f-nora'],
 [20,'2b7dd6ae3408930c','swimmer-m-dean'],
 [20,'fbe3aa470f7af670','swimmer-f-melissa'],
 [21,'5f5c29a92e1a31a7','fisherman-wade-kanto'],
 [21,'dbf614a190d6d754','swimmer-spencer-kanto'],
 [21,'d5ef46137efb59c3','fisherman-claude'],
 [21,'56b51b66fd5456df','fisherman-nolan-lgpe'],
 [21,'8c6d6753233fa1f8','swimmer-m-roland'],
 [21,'653f1a376221199d','swimmer-m-jerome'],
]){
 letsGoRouteIdentities.set('reference:'+id,{lookup,sources:[wiki+'Kanto_Route_'+route+'#Generation_VII_2']});
}
const isFrlg=game=>game==='firered'||game==='leafgreen';
export const retiredFrlgRouteReference=(game,id)=>isFrlg(game)&&retiredReferences.has(id);
export function frlgRouteTrainerReview(game,battle){
 if(isFrlg(game))return venues.get(battle);
 if(game==='lets-go-pikachu'||game==='lets-go-eevee')return letsGoRouteIdentities.get(battle);
}
