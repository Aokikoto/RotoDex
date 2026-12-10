// The edition-specific Bulbapedia tables resolve discrepancies in the Pokéarth rows.
// The reference IDs stay stable so the corrected teams can join existing records.
const entries=[
 ["812864a69bbe079c","gold silver",[["Doduo",30],["Doduo",28],["Dodrio",32]],"https://bulbapedia.bulbagarden.net/wiki/Kanto_Route_18#Trainers"], // Bird Keeper Boris
 ["b549c7b1266dfb0b","gold silver",[["Dugtrio",34],["Onix",32]],"https://bulbapedia.bulbagarden.net/wiki/Kanto_Route_9#Trainers"], // Hiker Sidney
 ["d0bf3e45bcc0d17c","gold silver",[["Growlithe",26],["Koffing",24]],"https://bulbapedia.bulbagarden.net/wiki/Goldenrod_Underground#Trainers"], // Burglar Eddie
 ["6575079f76b600cf","gold silver",[["Koffing",32],["Slugma",32]],"https://bulbapedia.bulbagarden.net/wiki/Kanto_Route_3#Trainers"], // Firebreather Burt
 ["13941c3650310df0","gold silver",[["Girafarig",26]],"https://bulbapedia.bulbagarden.net/wiki/Ruins_of_Alph#Trainers"], // Psychic Nathan
 ["be42aa536f8ccf52","crystal",[["Doduo",30],["Doduo",28],["Dodrio",32]],"https://bulbapedia.bulbagarden.net/wiki/Kanto_Route_18#Trainers"], // Bird Keeper Boris
 ["76be0bbf23a24078","crystal",[["Dugtrio",34],["Onix",32]],"https://bulbapedia.bulbagarden.net/wiki/Kanto_Route_9#Trainers"], // Hiker Sidney
 ["f1b261ff48109a78","crystal",[["Koffing",32],["Slugma",32]],"https://bulbapedia.bulbagarden.net/wiki/Kanto_Route_3#Trainers"], // Firebreather Burt
 ["15a17752cc3aef6c","crystal",[["Girafarig",26]],"https://bulbapedia.bulbagarden.net/wiki/Ruins_of_Alph#Trainers"], // Psychic Nathan
 ["1ac971a39d6d3bc7","crystal",[["Espeon",36]],"https://bulbapedia.bulbagarden.net/wiki/Kanto_Route_26#Trainers"], // Psychic Richard
 ["4418d8fb5caf0185","emerald",[["Duskull",29],["Shuppet",29]],"https://bulbapedia.bulbagarden.net/wiki/Hoenn_Route_121#Trainers"], // Hex Maniac Tammy
 ["7323d445bd7f4005","emerald",[["Zigzagoon",4],["Taillow",3]],"https://bulbapedia.bulbagarden.net/wiki/Hoenn_Route_102#Trainers"], // Youngster Allen
 ["ab2f73e6ff04735a","emerald",[["Magikarp",5],["Magikarp",6],["Magikarp",7]],"https://bulbapedia.bulbagarden.net/wiki/Hoenn_Route_104#Trainers"], // Fisherman Ivan
 ["c86f678545252ca2","emerald",[["Tentacool",25],["Carvanha",25]],"https://bulbapedia.bulbagarden.net/wiki/Hoenn_Route_118#Trainers"], // Fisherman Barny
 ["98100d3822d69009","emerald",[["Wailmer",25],["Tentacruel",25]],"https://bulbapedia.bulbagarden.net/wiki/Hoenn_Route_109#Trainers"], // Fisherman Carter
 ["b0bc46903c1cc379","emerald",[["Wingull",25],["Tropius",25]],"https://bulbapedia.bulbagarden.net/wiki/Hoenn_Route_119#Trainers"], // Bird Keeper Hugh
 ["fb6372836d0290b8","emerald",[["Roselia",28],["Wailmer",28]],"https://bulbapedia.bulbagarden.net/wiki/Hoenn_Route_120#Trainers"], // Parasol Lady Clarissa
 ["acbde6dee4617e01","emerald",[["Swellow",33],["Breloom",33]],"https://bulbapedia.bulbagarden.net/wiki/Hoenn_Route_132#Trainers"], // Expert Paxton
 ["a4a073f55d794a46","emerald",[["Nincada",28],["Koffing",28]],"https://bulbapedia.bulbagarden.net/wiki/Hoenn_Route_120#Trainers"], // Ninja Boy Riley
 ["3a5a2bcffeaad0d4","emerald",[["Carvanha",31],["Tentacruel",34]],"https://bulbapedia.bulbagarden.net/wiki/Hoenn_Route_127#Trainers"], // Fisherman Henry
 ["34853de242d7bc24","emerald",[["Manectric",24],["Swellow",24],["Manectric",24]],"https://bulbapedia.bulbagarden.net/wiki/Hoenn_Route_108#Trainers"], // Cooltrainer Carolina
 ["1c1c67c943b68fc0","emerald",[["Meditite",28],["Makuhita",28]],"https://bulbapedia.bulbagarden.net/wiki/Hoenn_Route_120#Trainers"], // Battle Girl Callie
 ["74b2b77ec9c68585","x y",[["Croagunk",11],["Beedrill",13]],"https://bulbapedia.bulbagarden.net/wiki/Kalos_Route_6#Trainers"], // Youngster Jacob
 ["06be4ba8f248c665","x y",[["Pancham",15],["Skiddo",16],["Goldeen",17]],"https://bulbapedia.bulbagarden.net/wiki/Kalos_Route_8#Trainers"], // Rising Star Rhys
 ["2752fb40102e32a3","x y",[["Bidoof",12],["Oddish",10]],"https://bulbapedia.bulbagarden.net/wiki/Kalos_Route_5#Trainers"], // Rising Star Tyson
];

export const reviewedTrainerParties=new Map(entries.map(([id,games,party,source])=>[id,{games:games.split(' '),party,source}]));
