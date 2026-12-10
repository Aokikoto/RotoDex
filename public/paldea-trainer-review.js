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
export function paldeaTrainerReview(game,id){
 if((game==='scarlet'||game==='violet')&&dalizapaParties.has(id))return {
  source,key:'dalizapa-passage',area:'Dalizapa Passage, Glaseado Mountain',alternateLocations:['Glaseado Mountain'],
  leadForm:leadForms[id],
 };
 return null;
}
