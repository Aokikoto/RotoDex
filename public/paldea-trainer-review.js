// Pokéarth files these trainers under the passage and Bulbapedia under its parent mountain.
const dalizapaParties=new Set([
 '2b9c0cb6f16b0f52','0c11eab62ca746e2','210bd3c76b57d86f','558184d439e64e75',
 '9cbecc0f4f89ea1e','b46be10a5be1b3b9','d8e232977b669577','db56e110a9142b19',
 '676cb44e3aa4e348','1144774a2a954137','dd5cc6fea65c2ec5','aa315febc0058286',
 '50be67c444fd590b','1672f889f4bd187d','dd7ecada79445a18','3d6e216dae7918c6',
 '6000da413a65ef95','c298ce2f2c618239',
]);
const source='https://bulbapedia.bulbagarden.net/wiki/Glaseado_Mountain#Trainers';
const leadForms={
 'db56e110a9142b19':{name:'Toxtricity (Amped)'},
 'b46be10a5be1b3b9':{
  name:'Florges (White Flower)',
  sprite:'https://archives.bulbagarden.net/media/upload/thumb/4/40/Menu_SV_0671-White.png/60px-Menu_SV_0671-White.png',
 },
};
export const paldeanTaurosBreed={
 10250:'Tauros (Paldean Combat Breed)',
 10251:'Tauros (Paldean Blaze Breed)',
 10252:'Tauros (Paldean Aqua Breed)',
};
// Each slot shares the published opponent's class, team, levels and moves in both editions.
const anonymousBattleAliases=new Map([
 ["401670553ad78858","2"], // Courier Iker
 ["da0cfe7c3e298b8c","67"], // Courier Joel
 ["c2383e0c3cfaaa0b","134"], // Courier Ahmed
 ["d00a03dde7cba28b","135"], // Courier Adam
 ["a9c7e4e7beacbc35","185"], // Courier Joaquin
 ["6a6828de7b9a030f","200"], // Courier Alfonso
 ["e7d1586fb18d2b89","212"], // Courier Pol
 ["f7aa1173aa5193b8","285"], // Courier Andre
 ["676cb44e3aa4e348","286"], // Courier Martin
 ["18d12387768882f8","319"], // Courier Xabier
 ["8916926c1ad417c9","320"], // Courier Edgar
 ["c0052ede4d5233c7","195"], // Waiter Jan
 ["a758c73ea1e6f488","14"], // Worker Alberto
 ["84bea1c9887ffe5f","77"], // Student Eloisa
 ["294eb4d0d5d180a3","80"], // Student Yolanda
 ["aa315febc0058286","302"], // Student Alma
 ["dd5cc6fea65c2ec5","303"], // Student Jana
 ["558184d439e64e75","289"], // Black Belt Sayid
 ["210bd3c76b57d86f","290"], // Black Belt Roger
 ["f8542995007ec9bb","322"], // Black Belt Sebastian
 ["d42afef88c0a3f01","193"], // Student Ricardo
 ["e139f238e3ba0195","194"], // Student Leandro
 ["7b15e7fb3d7612a2","329"], // Student Vidal
 ["729c1af12bc75a31","208"], // Student Maria
 ["7460264cbe4676a8","209"], // Student Vicente
 ["0ff2e817c76ec02b","304"], // Student Sandra
 ["dd7ecada79445a18","306"], // Student Mihai
 ["d3286b8036f7c01a","73"], // Hiker Daniela
 ["2bab2086e251c616","202"], // Hiker Mar
 ["ffac93a8ec00644f","292"], // Hiker Helena
 ["ea0f7ad9c344ff19","293"], // Hiker Leire
 ["d8e232977b669577","294"], // Hiker Nancy
 ["eb9fc012c62dd4f1","324"], // Hiker Manuela
 ["6b384ffa1faf88b9","82"], // Youngster Adan
 ["701ae1417dd536b9","69"], // Dragon Tamer Tamara
 ["0c11eab62ca746e2","288"], // Dragon Tamer Anna
 ["be2ea4f26494639e","321"], // Dragon Tamer Elisabet
 ["332582fffc1f95fe","74"], // Scientist Domingo
 ["bc3747d262a4aedb","325"], // Scientist Roberto
 ["2a8531a35ea7b9a7","326"], // Scientist Ignacio
 ["9cbecc0f4f89ea1e","284"], // Artist Tania
 ["e5c4d95bf7c47596","197"], // Office Worker Ivan
 ["fda6ba297377b41a","308"], // Cook Irma
 ["7166d3083e42c1a2","295"], // Musician Sara
 ["50be67c444fd590b","299"], // Student Triana
 ["1672f889f4bd187d","300"], // Student Mark
]);
const testedGyms=[
 ['Levincia_Gym','levincia','Levincia',[
  ['0efc8c226507fd5c','391','First Gym Test Battle','Find Mr. Walksabout in the first round of Iono’s livestream.'],
  ['e6cdbdb14023b82a','392','Second Gym Test Battle','Find Mr. Walksabout in the second round of Iono’s livestream.'],
 ]],
 ['Alfornada_Gym','alfornada','Alfornada, practice field',[
  ['5dd3b5536b6cb17c','397','First Gym Test Battle','Complete the first round of Emotional Spectrum Practice with Dendra.'],
  ['ea43c3fe1803a314','398','Second Gym Test Battle','Complete the second round of Emotional Spectrum Practice with Dendra.'],
 ]],
 ['Montenevera_Gym','montenevera','Montenevera, concert stage',[
  ['3fca81d06b4edd71','401','First Gym Test Double Battle','The first of three consecutive Double Battles before challenging Ryme.'],
  ['fe763358aefef894','402','Second Gym Test Double Battle','Defeat Tas. Your Pokémon are healed between battles.'],
  ['e91093d5d4108f55','403','Third Gym Test Double Battle','Defeat Lani. Your Pokémon are healed between battles.'],
 ]],
 ['Cascarrafa_Gym','porto-marinada','Porto Marinada, market',[
  ['e860a24ed5cade8d','410','Gym Test Battle','Bring Kofu’s wallet to the Porto Marinada market. Win the battle before bidding in the auction.'],
 ]],
 ['Cortondo_Gym','cortondo','Cortondo, Olive Roll field',[
  ['92d2f63c75ef0083','413','Optional Gym Test Battle','Defeat Esmeralda during the Olive Roll to open her shortcut.'],
  ['d178be59283c3b1e','414','Optional Gym Test Battle','Defeat Antonio during the Olive Roll to open his shortcut.'],
 ]],
 ['Medali_Gym','medali','Medali',[
  ['8f0d19593c3628e0','418','Optional Gym Test Battle','Defeat Santiago for a clue to the secret menu item at the Treasure Eatery.','student-santiago'],
  ['a73b7e8b5abb55d0','419','Optional Gym Test Battle','Defeat Gisela for a clue to the secret menu item at the Treasure Eatery.','student-gisela'],
  ['51a3e4cb72d0855a','420','Optional Gym Test Battle','Defeat Adara for a clue to the secret menu item at the Treasure Eatery.'],
 ]],
];
const gymTestByReference=new Map(testedGyms.flatMap(([page,location,area,opponents])=>
 opponents.map(([reference,slot,kind,condition,lookup])=>[reference,{
  slot,kind,condition,lookup,key:location,area,alternateLocations:[area.split(',')[0]],
  source:'https://bulbapedia.bulbagarden.net/wiki/'+page+'#Gym_Test',
 }])));

// Alonso and Diego have documented data but no playable encounter.
const unusedGymReferences=new Set(['f5aa647c32b147b0','c0d33686109b6e41']);
const retiredSlots=new Set(['393','394',...anonymousBattleAliases.values(),...Array.from(gymTestByReference.values(),row=>row.slot)]);
const isPaldea=game=>game==='scarlet'||game==='violet';
export const retiredPaldeaReference=(game,id)=>isPaldea(game)&&unusedGymReferences.has(id);
export const excludedPaldeaArchive=(game,id)=>isPaldea(game)&&retiredSlots.has(id);

export function paldeaBattleAliases(game,id){
 if(!isPaldea(game))return [];
 const slot=gymTestByReference.get(id)?.slot??anonymousBattleAliases.get(id);
 return slot?['modern:'+game+':'+slot]:[];
}

export function paldeaTrainerReview(game,id){
 if(!isPaldea(game))return null;
 if(gymTestByReference.has(id))return gymTestByReference.get(id);
 if(dalizapaParties.has(id))return {
  source,key:'dalizapa-passage',area:'Dalizapa Passage, Glaseado Mountain',alternateLocations:['Glaseado Mountain'],
  leadForm:leadForms[id],
 };
 return null;
}
