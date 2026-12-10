import {publishedTrainerBattles} from './published-trainer-battles.js';

const faba='https://bulbapedia.bulbagarden.net/wiki/Faba';
const aether='https://bulbapedia.bulbagarden.net/wiki/Aether_Paradise#Trainers';
const portrait='https://archives.bulbagarden.net/media/upload/thumb/0/06/VSFaba.png/150px-VSFaba.png';
const employee='Aether Foundation Employee';
const sunMoonRematch=[
 ['Slowbro',61,'Own Tempo',null,'Yawn|Psychic|Amnesia|Ice Beam'],
 ['Bruxish',61,'Strong Jaw',null,'Aqua Jet|Psychic Fangs|Crunch|Screech'],
 ['Raichu (Alolan)',61,'Surge Surfer',null,'Psychic|Thunderbolt|Quick Attack|Nuzzle'],
 ['Alakazam',61,'Synchronize',null,'Psychic|Psyshock|Disable|Dazzling Gleam'],
 ['Hypno',61,'Insomnia',null,'Psychic|Hypnosis|Focus Blast|Dream Eater'],
];

export const sourcedAlolaBattles=publishedTrainerBattles([
 ['faba','sun moon',1,'aether-paradise','Aether Paradise, 1F Entrance','Faba','Aether Branch Chief','First Battle',null,4680,[
  ['Hypno',39,'Insomnia',null,'Psychic|Hypnosis|Disable|Nightmare'],
 ],faba+'#First_battle',aether,portrait],
 ['faba','sun moon',2,'aether-paradise','Aether Paradise, 1F Entrance','Faba','Aether Branch Chief','Story Multi Battle',
  'Hau partners with the player against Faba and an Aether Foundation Employee after the Secret Lab B visit.',6624,[
   ['Slowbro',39,'Oblivious',null,'Yawn|Psychic|Amnesia|Headbutt','Faba'],
   ['Bruxish',39,'Strong Jaw',null,'Aqua Jet|Crunch|Psychic Fangs','Faba'],
   ['Hypno',40,'Insomnia',null,'Psychic|Hypnosis|Disable|Nightmare','Faba'],
   ['Ledian',38,'Swarm',null,'Light Screen|Reflect|Air Slash|Bug Buzz',employee],
  ],faba+'#Second_battle',aether,portrait],
 ['faba','sun moon',3,'aether-paradise','Aether Paradise, 1F Entrance','Faba','Aether Foundation','Postgame Rematch',
  'Speak to Faba after becoming Champion. He gives the player a Dubious Disc after the battle.',14640,sunMoonRematch,
  faba+'#Rematches',aether,portrait],
 ['faba','sun moon',4,'alola-pokemon-league','Pokémon League, Mount Lanakila','Faba','Aether Foundation','Title Defense',
  'Faba can challenge the player at the Pokémon League after becoming Champion.',14640,sunMoonRematch,
  faba+'#Rematches','https://www.serebii.net/sunmoon/elitefour.shtml',portrait],
 ['faba','ultra-sun ultra-moon',1,'aether-paradise','Aether Paradise, 1F Entrance','Faba','Aether Branch Chief','First Battle',null,5160,[
  ['Hypno',43,'Insomnia',null,'Psychic|Hypnosis|Disable|Nightmare'],
 ],faba+'#First_battle_2',aether,portrait],
 ['faba','ultra-sun ultra-moon',2,'aether-paradise','Aether Paradise, 1F Entrance','Faba','Aether Branch Chief','Story Multi Battle',
  'Hau partners with the player against Faba and an Aether Foundation Employee after the Secret Lab B visit.',7416,[
   ['Claydol',44,'Levitate',null,'Earth Power|Extrasensory|Ancient Power|Grass Knot','Faba'],
   ['Bruxish',44,'Strong Jaw',null,'Aqua Jet|Crunch|Psychic Fangs|Waterfall','Faba'],
   ['Hypno',45,'Insomnia',null,'Psychic|Hypnosis|Focus Blast|Nightmare','Faba'],
   ['Ledian',42,'Swarm',null,'Light Screen|Reflect|Air Slash|Bug Buzz',employee],
   ['Pupitar',42,'Shed Skin',null,'Snarl',employee],
  ],faba+'#Second_battle_2',aether,portrait],
 ['faba','ultra-sun ultra-moon',3,'aether-paradise','Aether Paradise, Exterior','Faba','Aether Branch Chief','Episode Rainbow Rocket Multi Battle',
  'Lillie partners with the player against Faba and an Aether Foundation Employee outside Team Rocket’s Castle.',10488,[
   ['Claydol',63,'Levitate',null,'Earth Power|Extrasensory|Ancient Power|Grass Knot','Faba'],
   ['Bruxish',63,'Strong Jaw',null,'Aqua Jet|Crunch|Psychic Fangs|Waterfall','Faba'],
   ['Hypno',63,'Insomnia',null,'Psychic|Hypnosis|Focus Blast|Dream Eater','Faba'],
   ['Granbull',61,'Intimidate',null,'Snarl',employee],
   ['Scrafty',61,'Intimidate',null,'Snarl',employee],
   ['Shiinotic',61,'Effect Spore',null,'Spore|Dazzling Gleam',employee],
  ],faba+'#Third_battle',aether,portrait],
 ['faba','ultra-sun ultra-moon',4,'aether-paradise','Aether Paradise, 1F Entrance','Faba','Aether Foundation','Postgame Rematch',
  'Speak to Faba after completing Episode Rainbow Rocket. He gives the player a Dubious Disc after the battle.',15120,[
   ['Claydol',63,'Levitate',null,'Earth Power|Extrasensory|Ancient Power|Grass Knot'],
   ['Bruxish',63,'Strong Jaw',null,'Aqua Jet|Psychic Fangs|Crunch|Screech'],
   ['Raichu (Alolan)',63,'Surge Surfer',null,'Psychic|Thunderbolt|Quick Attack|Nuzzle'],
   ['Alakazam',63,'Synchronize',null,'Psychic|Psyshock|Disable|Dazzling Gleam'],
   ['Hypno',63,'Insomnia',null,'Psychic|Hypnosis|Focus Blast|Dream Eater'],
  ],faba+'#Fourth_battle',aether,portrait],
]);
