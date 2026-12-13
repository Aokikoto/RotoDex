import {kantoCoastalTrainerReview} from './kanto-coastal-trainer-review.js';
import {frlgRouteTrainerReview,retiredFrlgRouteReference} from './kanto-frlg-route-review.js';
import {frlgLeagueInitial,frlgLeagueUpgrade,frlgLeagueGuide,letsGoLeagueRematch,letsGoLeagueGuide} from './kanto-league-access.js';

// Published Kanto audit evidence grouped by the Bulbapedia article that corroborates each party.
// Each match uses the edition, trainer class, venue or floor and exact published party.
const citations=[
 ["Pok%C3%A9mon_Mansion_(Kanto)#Trainers",[
  ["red blue red-japan green-japan blue-japan","red_blue:BURGLAR 7","red_blue:BURGLAR 8","red_blue:BURGLAR 9","red_blue:SCIENTIST 4 Duplicate","red_blue:SCIENTIST 12","red_blue:SCIENTIST 13"],
  ["yellow","yellow:BURGLAR 7","yellow:BURGLAR 8","yellow:BURGLAR 9","yellow:SCIENTIST 4 Duplicate","yellow:SCIENTIST 12","yellow:SCIENTIST 13"],
 ]],
 ["Celadon_Game_Corner#Trainers",[["red blue red-japan green-japan blue-japan","red_blue:ROCKET 7"],["yellow","yellow:ROCKET 7"]]],
 ["Bruno#Pok%C3%A9mon_Red_and_Blue",[["red blue red-japan green-japan blue-japan","red_blue:BRUNO 1"]]],
 ["Bruno#Pok%C3%A9mon_Yellow",[["yellow","yellow:BRUNO 1"]]],
 ["Lorelei#Pok%C3%A9mon_Red_and_Blue",[["red blue red-japan green-japan blue-japan","red_blue:LORELEI 1"]]],
 ["Lorelei#Pok%C3%A9mon_Yellow",[["yellow","yellow:LORELEI 1"]]],
 ["Celadon_Gym#Trainers",[["blue blue-japan green-japan red red-japan","red_blue:ERIKA 1"],["blue red","red_blue:BEAUTY 1","red_blue:BEAUTY 2","red_blue:BEAUTY 3","red_blue:COOLTRAINER F 1","red_blue:JR TRAINER F 11","red_blue:LASS 17","red_blue:LASS 18"],["yellow","yellow:BEAUTY 1","yellow:BEAUTY 2","yellow:BEAUTY 3","yellow:COOLTRAINER F 1","yellow:ERIKA 1","yellow:JR TRAINER F 11","yellow:LASS 17","yellow:LASS 18"]]],
 ["Cerulean_City#Trainers",[["blue blue-japan green-japan red red-japan","red_blue:ROCKET 5"],["yellow","yellow:ROCKET 5"]]],
 ["Cerulean_Gym#Trainers",[["blue blue-japan green-japan red red-japan","red_blue:MISTY 1"],["blue red","red_blue:JR TRAINER F 1","red_blue:SWIMMER 1"],["yellow","yellow:JR TRAINER F 1","yellow:MISTY 1","yellow:SWIMMER 1"]]],
 ["Cinnabar_Gym#Trainers",[["blue red","red_blue:BURGLAR 4","red_blue:BURGLAR 5","red_blue:BURGLAR 6","red_blue:SUPER NERD 10","red_blue:SUPER NERD 11","red_blue:SUPER NERD 12","red_blue:SUPER NERD 9"],["yellow","yellow:BURGLAR 4","yellow:BURGLAR 5","yellow:BURGLAR 6","yellow:SUPER NERD 10","yellow:SUPER NERD 11","yellow:SUPER NERD 12","yellow:SUPER NERD 9"]]],
 ["Fighting_Dojo#Trainers",[["blue blue-japan green-japan red red-japan","red_blue:BLACKBELT 1","red_blue:BLACKBELT 2","red_blue:BLACKBELT 3","red_blue:BLACKBELT 4","red_blue:BLACKBELT 5"],["yellow","yellow:BLACKBELT 1","yellow:BLACKBELT 2","yellow:BLACKBELT 3","yellow:BLACKBELT 4","yellow:BLACKBELT 5"]]],
 ["Fuchsia_Gym#Trainers",[["blue blue-japan green-japan red red-japan","red_blue:KOGA 1"],["blue red","red_blue:JUGGLER 3","red_blue:JUGGLER 4","red_blue:JUGGLER 7","red_blue:JUGGLER 8","red_blue:TAMER 1","red_blue:TAMER 2"],["yellow","yellow:JUGGLER 3","yellow:JUGGLER 4","yellow:JUGGLER 7","yellow:JUGGLER 8","yellow:KOGA 1","yellow:TAMER 1","yellow:TAMER 2"]]],
 ["Kanto_Route_10#Trainers",[["blue blue-japan green-japan red red-japan","red_blue:HIKER 7","red_blue:HIKER 8","red_blue:JR TRAINER F 8","red_blue:POKEMANIAC 1","red_blue:POKEMANIAC 2"],["blue red","red_blue:JR TRAINER F 7"],["yellow","yellow:HIKER 7","yellow:HIKER 8","yellow:JR TRAINER F 7","yellow:JR TRAINER F 8","yellow:POKEMANIAC 1","yellow:POKEMANIAC 2"]]],
 ["Kanto_Route_11#Trainers",[["blue blue-japan green-japan red red-japan","red_blue:ENGINEER 2","red_blue:ENGINEER 3","red_blue:GAMBLER 1","red_blue:GAMBLER 2","red_blue:GAMBLER 3","red_blue:GAMBLER 4","red_blue:YOUNGSTER 10","red_blue:YOUNGSTER 11","red_blue:YOUNGSTER 12","red_blue:YOUNGSTER 9"],["yellow","yellow:ENGINEER 2","yellow:ENGINEER 3","yellow:GAMBLER 1","yellow:GAMBLER 2","yellow:GAMBLER 3","yellow:GAMBLER 4","yellow:YOUNGSTER 10","yellow:YOUNGSTER 11","yellow:YOUNGSTER 12","yellow:YOUNGSTER 9"]]],
 ["Kanto_Route_12#Trainers",[["blue blue-japan green-japan red red-japan","red_blue:FISHER 11","red_blue:FISHER 3","red_blue:FISHER 4","red_blue:FISHER 5","red_blue:FISHER 6","red_blue:JR TRAINER M 9","red_blue:ROCKER 2"],["yellow","yellow:FISHER 11","yellow:FISHER 3","yellow:FISHER 4","yellow:FISHER 5","yellow:FISHER 6","yellow:JR TRAINER M 9","yellow:Rocker 2"]]],
 ["Kanto_Route_13#Trainers",[["blue blue-japan green-japan red red-japan","red_blue:BEAUTY 5","red_blue:BIKER 1","red_blue:BIRD KEEPER 1","red_blue:BIRD KEEPER 2","red_blue:BIRD KEEPER 3","red_blue:JR TRAINER F 13","red_blue:JR TRAINER F 14","red_blue:JR TRAINER F 15"],["blue red","red_blue:BEAUTY 4","red_blue:JR TRAINER F 12"],["yellow","yellow:BEAUTY 4","yellow:BEAUTY 5","yellow:BIKER 1","yellow:BIRD KEEPER 1","yellow:BIRD KEEPER 2","yellow:BIRD KEEPER 3","yellow:JR TRAINER F 12","yellow:JR TRAINER F 13","yellow:JR TRAINER F 14","yellow:JR TRAINER F 15"]]],
 ["Kanto_Route_14#Trainers",[["blue blue-japan green-japan red red-japan","red_blue:BIKER 13","red_blue:BIKER 14","red_blue:BIKER 15","red_blue:BIKER 2","red_blue:BIRD KEEPER 14","red_blue:BIRD KEEPER 15","red_blue:BIRD KEEPER 16","red_blue:BIRD KEEPER 17","red_blue:BIRD KEEPER 4","red_blue:BIRD KEEPER 5"],["yellow","yellow:BIKER 13","yellow:BIKER 14","yellow:BIKER 15","yellow:BIKER 2","yellow:BIRD KEEPER 14","yellow:BIRD KEEPER 15","yellow:BIRD KEEPER 16","yellow:BIRD KEEPER 17","yellow:BIRD KEEPER 4","yellow:BIRD KEEPER 5"]]],
 ["Kanto_Route_15#Trainers",[["blue blue-japan green-japan red red-japan","red_blue:BEAUTY 10","red_blue:BEAUTY 9","red_blue:BIKER 3","red_blue:BIKER 4","red_blue:BIRD KEEPER 6","red_blue:BIRD KEEPER 7","red_blue:JR TRAINER F 20","red_blue:JR TRAINER F 22","red_blue:JR TRAINER F 23"],["blue red","red_blue:JR TRAINER F 21"],["yellow","yellow:BEAUTY 10","yellow:BEAUTY 9","yellow:BIKER 3","yellow:BIKER 4","yellow:BIRD KEEPER 6","yellow:BIRD KEEPER 7","yellow:JR TRAINER F 20","yellow:JR TRAINER F 21","yellow:JR TRAINER F 22","yellow:JR TRAINER F 23"]]],
 ["Kanto_Route_16#Trainers",[["blue blue-japan green-japan red red-japan","red_blue:BIKER 5","red_blue:BIKER 6","red_blue:BIKER 7","red_blue:CUE BALL 1","red_blue:CUE BALL 2","red_blue:CUE BALL 3"],["yellow","yellow:BIKER 5","yellow:BIKER 6","yellow:BIKER 7","yellow:CUE BALL 1","yellow:CUE BALL 2","yellow:CUE BALL 3"]]],
 ["Kanto_Route_17#Trainers",[["blue blue-japan green-japan red red-japan","red_blue:BIKER 10","red_blue:BIKER 11","red_blue:BIKER 12","red_blue:BIKER 8","red_blue:BIKER 9","red_blue:CUE BALL 4","red_blue:CUE BALL 5","red_blue:CUE BALL 6","red_blue:CUE BALL 7","red_blue:CUE BALL 8"],["yellow","yellow:BIKER 10","yellow:BIKER 11","yellow:BIKER 12","yellow:BIKER 8","yellow:BIKER 9","yellow:CUE BALL 4","yellow:CUE BALL 5","yellow:CUE BALL 6","yellow:CUE BALL 7","yellow:CUE BALL 8"]]],
 ["Kanto_Route_18#Trainers",[["blue blue-japan green-japan red red-japan","red_blue:BIRD KEEPER 10","red_blue:BIRD KEEPER 8","red_blue:BIRD KEEPER 9"],["yellow","yellow:BIRD KEEPER 10","yellow:BIRD KEEPER 8","yellow:BIRD KEEPER 9"]]],
 ["Kanto_Route_19#Trainers",[["blue blue-japan green-japan red red-japan","red_blue:BEAUTY 12","red_blue:BEAUTY 13","red_blue:BEAUTY 14","red_blue:SWIMMER 2","red_blue:SWIMMER 3","red_blue:SWIMMER 4","red_blue:SWIMMER 5","red_blue:SWIMMER 6","red_blue:SWIMMER 7","red_blue:SWIMMER 8"],["yellow","yellow:BEAUTY 12","yellow:BEAUTY 13","yellow:BEAUTY 14","yellow:SWIMMER 2","yellow:SWIMMER 3","yellow:SWIMMER 4","yellow:SWIMMER 5","yellow:SWIMMER 6","yellow:SWIMMER 7","yellow:SWIMMER 8"]]],
 ["Kanto_Route_20#Trainers",[["blue blue-japan green-japan red red-japan","red_blue:BEAUTY 15","red_blue:BEAUTY 6","red_blue:BEAUTY 7","red_blue:BEAUTY 8","red_blue:BIRD KEEPER 11","red_blue:JR TRAINER F 16","red_blue:JR TRAINER F 24","red_blue:SWIMMER 10","red_blue:SWIMMER 11","red_blue:SWIMMER 9"],["yellow","yellow:BEAUTY 15","yellow:BEAUTY 6","yellow:BEAUTY 7","yellow:BEAUTY 8","yellow:BIRD KEEPER 11","yellow:JR TRAINER F 16","yellow:JR TRAINER F 24","yellow:SWIMMER 10","yellow:SWIMMER 11","yellow:SWIMMER 9"]]],
 ["Kanto_Route_21#Trainers",[["blue blue-japan green-japan red red-japan","red_blue:CUE BALL 9","red_blue:FISHER 10","red_blue:FISHER 7","red_blue:FISHER 8","red_blue:FISHER 9","red_blue:SWIMMER 12","red_blue:SWIMMER 13","red_blue:SWIMMER 14","red_blue:SWIMMER 15"],["yellow","yellow:CUE BALL 9","yellow:FISHER 10","yellow:FISHER 7","yellow:FISHER 8","yellow:FISHER 9","yellow:SWIMMER 12","yellow:SWIMMER 13","yellow:SWIMMER 14","yellow:SWIMMER 15"]]],
 ["Kanto_Route_24#Trainers",[["blue blue-japan green-japan red red-japan","red_blue:BUG CATCHER 9","red_blue:JR TRAINER M 2","red_blue:JR TRAINER M 3","red_blue:LASS 7","red_blue:LASS 8","red_blue:ROCKET 6","red_blue:YOUNGSTER 4"],["yellow","yellow:BUG CATCHER 9","yellow:JR TRAINER M 2","yellow:JR TRAINER M 3","yellow:LASS 7","yellow:LASS 8","yellow:ROCKET 6","yellow:YOUNGSTER 4"]]],
 ["Kanto_Route_25#Trainers",[["blue blue-japan green-japan red red-japan","red_blue:HIKER 2","red_blue:HIKER 3","red_blue:HIKER 4","red_blue:JR TRAINER M 2 Duplicate","red_blue:LASS 10","red_blue:LASS 9","red_blue:YOUNGSTER 5","red_blue:YOUNGSTER 6","red_blue:YOUNGSTER 7"],["yellow","yellow:HIKER 2","yellow:HIKER 3","yellow:HIKER 4","yellow:JR TRAINER M 2 Duplicate","yellow:LASS 10","yellow:LASS 9","yellow:YOUNGSTER 5","yellow:YOUNGSTER 6","yellow:YOUNGSTER 7"]]],
 ["Kanto_Route_3#Trainers",[["blue blue-japan green-japan red red-japan","red_blue:BUG CATCHER 4","red_blue:BUG CATCHER 5","red_blue:BUG CATCHER 6","red_blue:LASS 1","red_blue:LASS 2","red_blue:LASS 3","red_blue:YOUNGSTER 1","red_blue:YOUNGSTER 2"],["yellow","yellow:BUG CATCHER 4","yellow:BUG CATCHER 5","yellow:BUG CATCHER 6","yellow:LASS 1","yellow:LASS 2","yellow:LASS 3","yellow:YOUNGSTER 1","yellow:YOUNGSTER 2"]]],
 ["Kanto_Route_4#Trainers",[["blue blue-japan green-japan red red-japan","red_blue:LASS 4"],["yellow","yellow:LASS 4"]]],
 ["Kanto_Route_6#Trainers",[["blue blue-japan green-japan red red-japan","red_blue:BUG CATCHER 10","red_blue:BUG CATCHER 11","red_blue:JR TRAINER F 3","red_blue:JR TRAINER M 5"],["blue red","red_blue:JR TRAINER F 2","red_blue:JR TRAINER M 4"],["yellow","yellow:BUG CATCHER 10","yellow:BUG CATCHER 11","yellow:JR TRAINER F 25","yellow:JR TRAINER F 3","yellow:JR TRAINER M 10","yellow:JR TRAINER M 5"]]],
 ["Kanto_Route_8#Trainers",[["blue blue-japan green-japan red red-japan","red_blue:GAMBLER 5","red_blue:GAMBLER 7","red_blue:LASS 13","red_blue:LASS 14","red_blue:LASS 16","red_blue:SUPER NERD 3","red_blue:SUPER NERD 4","red_blue:SUPER NERD 5"],["blue red","red_blue:LASS 15"],["yellow","yellow:GAMBLER 5","yellow:GAMBLER 7","yellow:LASS 13","yellow:LASS 14","yellow:LASS 15","yellow:LASS 16","yellow:SUPER NERD 3","yellow:SUPER NERD 4","yellow:SUPER NERD 5"]]],
 ["Kanto_Route_9#Trainers",[["blue blue-japan green-japan red red-japan","red_blue:BUG CATCHER 13","red_blue:BUG CATCHER 14","red_blue:HIKER 11","red_blue:HIKER 5","red_blue:HIKER 6","red_blue:JR TRAINER F 5","red_blue:JR TRAINER F 6","red_blue:JR TRAINER M 8"],["blue red","red_blue:JR TRAINER M 7"],["yellow","yellow:BUG CATCHER 13","yellow:BUG CATCHER 14","yellow:HIKER 11","yellow:HIKER 5","yellow:HIKER 6","yellow:JR TRAINER F 5","yellow:JR TRAINER F 6","yellow:JR TRAINER M 8","yellow:YOUNGSTER 14"]]],
 ["Mt._Moon#Trainers",[["blue blue-japan green-japan red red-japan","red_blue:BUG CATCHER 7","red_blue:BUG CATCHER 8","red_blue:HIKER 1","red_blue:LASS 5","red_blue:LASS 6","red_blue:ROCKET 1","red_blue:ROCKET 2","red_blue:ROCKET 3","red_blue:SUPER NERD 1","red_blue:SUPER NERD 2","red_blue:YOUNGSTER 3"],["blue red","red_blue:ROCKET 4"],["yellow","yellow:BUG CATCHER 7","yellow:BUG CATCHER 8","yellow:HIKER 1","yellow:Jessie & James 1","yellow:LASS 5","yellow:LASS 6","yellow:ROCKET 1","yellow:ROCKET 2","yellow:ROCKET 3","yellow:SUPER NERD 1","yellow:SUPER NERD 2","yellow:YOUNGSTER 3"]]],
 ["Pewter_Gym#Trainers",[["blue blue-japan green-japan red red-japan","red_blue:BROCK 1"],["blue red","red_blue:JR TRAINER M 1"],["yellow","yellow:BROCK 1","yellow:JR TRAINER M 1"]]],
 ["Pok%C3%A9mon_Tower#Trainers",[["blue blue-japan green-japan red red-japan","red_blue:CHANNELER 10","red_blue:CHANNELER 12","red_blue:CHANNELER 14","red_blue:CHANNELER 16","red_blue:CHANNELER 17","red_blue:CHANNELER 18","red_blue:CHANNELER 19","red_blue:CHANNELER 20","red_blue:CHANNELER 21","red_blue:CHANNELER 5","red_blue:CHANNELER 6","red_blue:CHANNELER 8","red_blue:CHANNELER 9"],["blue red","red_blue:ROCKET 19","red_blue:ROCKET 20","red_blue:ROCKET 21"],["yellow","yellow:CHANNELER 10","yellow:CHANNELER 12","yellow:CHANNELER 14","yellow:CHANNELER 16","yellow:CHANNELER 17","yellow:CHANNELER 18","yellow:CHANNELER 19","yellow:CHANNELER 20","yellow:CHANNELER 21","yellow:CHANNELER 5","yellow:CHANNELER 6","yellow:CHANNELER 8","yellow:CHANNELER 9","yellow:Jessie & James 3"]]],
 ["Rock_Tunnel#Trainers",[["blue blue-japan green-japan red red-japan","red_blue:HIKER 10","red_blue:HIKER 11 Duplicate","red_blue:HIKER 12","red_blue:HIKER 13","red_blue:HIKER 14","red_blue:HIKER 9","red_blue:JR TRAINER F 10","red_blue:JR TRAINER F 17","red_blue:JR TRAINER F 18","red_blue:JR TRAINER F 19","red_blue:JR TRAINER F 9","red_blue:POKEMANIAC 3","red_blue:POKEMANIAC 4","red_blue:POKEMANIAC 5","red_blue:POKEMANIAC 7"],["yellow","yellow:HIKER 10","yellow:HIKER 11 Duplicate","yellow:HIKER 12","yellow:HIKER 13","yellow:HIKER 14","yellow:HIKER 9","yellow:JR TRAINER F 10","yellow:JR TRAINER F 17","yellow:JR TRAINER F 18","yellow:JR TRAINER F 19","yellow:JR TRAINER F 9","yellow:POKEMANIAC 3","yellow:POKEMANIAC 4","yellow:POKEMANIAC 5","yellow:POKEMANIAC 7"]]],
 ["Rocket_Hideout#Trainers",[["blue blue-japan green-japan red red-japan","red_blue:ROCKET 10","red_blue:ROCKET 11","red_blue:ROCKET 12","red_blue:ROCKET 13","red_blue:ROCKET 14","red_blue:ROCKET 15","red_blue:ROCKET 18","red_blue:ROCKET 8","red_blue:ROCKET 9"],["blue red","red_blue:ROCKET 16","red_blue:ROCKET 17"],["yellow","yellow:Jessie & James 2","yellow:ROCKET 10","yellow:ROCKET 11","yellow:ROCKET 12","yellow:ROCKET 13","yellow:ROCKET 14","yellow:ROCKET 15","yellow:ROCKET 18","yellow:ROCKET 8","yellow:ROCKET 9"]]],
 ["SS_Anne#Trainers",[["blue blue-japan green-japan red red-japan","red_blue:FISHER 1","red_blue:FISHER 2","red_blue:GENTLEMAN 1","red_blue:GENTLEMAN 2","red_blue:GENTLEMAN 5","red_blue:LASS 11","red_blue:SAILOR 1","red_blue:SAILOR 2","red_blue:SAILOR 3","red_blue:SAILOR 4","red_blue:SAILOR 5","red_blue:SAILOR 6","red_blue:SAILOR 7","red_blue:YOUNGSTER 8"],["blue red","red_blue:GENTLEMAN 3","red_blue:LASS 12"],["yellow","yellow:FISHER 1","yellow:FISHER 2","yellow:GENTLEMAN 1","yellow:GENTLEMAN 2","yellow:GENTLEMAN 3","yellow:GENTLEMAN 5","yellow:LASS 11","yellow:LASS 12","yellow:SAILOR 1","yellow:SAILOR 2","yellow:SAILOR 3","yellow:SAILOR 4","yellow:SAILOR 5","yellow:SAILOR 6","yellow:SAILOR 7","yellow:YOUNGSTER 8"]]],
 ["Saffron_Gym#Trainers",[["blue blue-japan green-japan red red-japan","red_blue:SABRINA 1"],["blue red","red_blue:CHANNELER 22","red_blue:CHANNELER 23","red_blue:CHANNELER 24","red_blue:PSYCHIC 1","red_blue:PSYCHIC 2","red_blue:PSYCHIC 3","red_blue:PSYCHIC 4"],["yellow","yellow:CHANNELER 22","yellow:CHANNELER 23","yellow:CHANNELER 24","yellow:PSYCHIC 1","yellow:PSYCHIC 2","yellow:PSYCHIC 3","yellow:PSYCHIC 4","yellow:SABRINA 1"]]],
 ["Silph_Co.#Trainers",[["blue blue-japan green-japan red red-japan","red_blue:JUGGLER 1","red_blue:ROCKET 23","red_blue:ROCKET 24","red_blue:ROCKET 25","red_blue:ROCKET 26","red_blue:ROCKET 27","red_blue:ROCKET 28","red_blue:ROCKET 29","red_blue:ROCKET 30","red_blue:ROCKET 31","red_blue:ROCKET 32","red_blue:ROCKET 33","red_blue:ROCKET 34","red_blue:ROCKET 35","red_blue:ROCKET 36","red_blue:ROCKET 37","red_blue:ROCKET 38","red_blue:ROCKET 39","red_blue:ROCKET 40","red_blue:SCIENTIST 10","red_blue:SCIENTIST 11","red_blue:SCIENTIST 2","red_blue:SCIENTIST 3","red_blue:SCIENTIST 4","red_blue:SCIENTIST 5","red_blue:SCIENTIST 6","red_blue:SCIENTIST 7","red_blue:SCIENTIST 8","red_blue:SCIENTIST 9"],["blue red","red_blue:ROCKET 41"],["yellow","yellow:JUGGLER 1","yellow:Jessie & James 4","yellow:ROCKET 23","yellow:ROCKET 24","yellow:ROCKET 25","yellow:ROCKET 26","yellow:ROCKET 27","yellow:ROCKET 28","yellow:ROCKET 29","yellow:ROCKET 30","yellow:ROCKET 31","yellow:ROCKET 32","yellow:ROCKET 33","yellow:ROCKET 34","yellow:ROCKET 35","yellow:ROCKET 36","yellow:ROCKET 37","yellow:ROCKET 38","yellow:ROCKET 39","yellow:ROCKET 40","yellow:SCIENTIST 10","yellow:SCIENTIST 11","yellow:SCIENTIST 2","yellow:SCIENTIST 3","yellow:SCIENTIST 4","yellow:SCIENTIST 5","yellow:SCIENTIST 6","yellow:SCIENTIST 7","yellow:SCIENTIST 8","yellow:SCIENTIST 9"]]],
 ["Vermilion_Gym#Trainers",[["blue blue-japan green-japan red red-japan","red_blue:LT.SURGE 1"],["blue red","red_blue:GENTLEMAN 3 Duplicate","red_blue:ROCKER 1","red_blue:SAILOR 8"],["yellow","yellow:GENTLEMAN 3 Duplicate","yellow:LT.SURGE 1","yellow:Rocker 1","yellow:SAILOR 8"]]],
 ["Victory_Road_(Kanto)#Trainers",[["blue blue-japan green-japan red red-japan","red_blue:BLACKBELT 9","red_blue:COOLTRAINER F 2","red_blue:COOLTRAINER F 3","red_blue:COOLTRAINER F 5","red_blue:COOLTRAINER M 2","red_blue:COOLTRAINER M 3","red_blue:COOLTRAINER M 5","red_blue:JUGGLER 2","red_blue:JUGGLER 5","red_blue:POKEMANIAC 6","red_blue:TAMER 5"],["yellow","yellow:BLACKBELT 9","yellow:COOLTRAINER F 2","yellow:COOLTRAINER F 3","yellow:COOLTRAINER F 5","yellow:COOLTRAINER M 2","yellow:COOLTRAINER M 3","yellow:COOLTRAINER M 5","yellow:JUGGLER 2","yellow:JUGGLER 5","yellow:POKEMANIAC 6","yellow:TAMER 5"]]],
 ["Viridian_Forest#Trainers",[["blue red","red_blue:BUG CATCHER 1","red_blue:BUG CATCHER 2","red_blue:BUG CATCHER 3"],["yellow","yellow:BUG CATCHER 1","yellow:BUG CATCHER 15","yellow:BUG CATCHER 2","yellow:BUG CATCHER 3","yellow:LASS 19"]]],
 ["Viridian_Gym#Trainers",[["blue red","red_blue:BLACKBELT 6","red_blue:BLACKBELT 7","red_blue:BLACKBELT 8","red_blue:COOLTRAINER M 1","red_blue:COOLTRAINER M 10","red_blue:COOLTRAINER M 9","red_blue:TAMER 3","red_blue:TAMER 4"],["yellow","yellow:BLACKBELT 6","yellow:BLACKBELT 7","yellow:BLACKBELT 8","yellow:COOLTRAINER M 1","yellow:COOLTRAINER M 10","yellow:COOLTRAINER M 9","yellow:TAMER 3","yellow:TAMER 4"]]],
 ];

// Pokéarth variants replaced in scopes with an independently reconciled party inventory.
const superseded=[
 ["gold silver","a00c55872e2582a1"],["crystal","45d40c82be2094a4"], // Swimmer Cameron uses Marill in Generation II.
 // Japanese area tables confirm these teams under their specific trainer class and venue.
 ["blue-japan green-japan red-japan","07bea4432bb1a70a","0d30c0dbac18a6ce","1ec62d7a10ac0f71","20698b06d281f1cf","362f6f8f0c280818","37af271deca5ab66","3ced03ad06759291","4100f95d23929a47","4a8f6760abd45a78","4c4566a0b6e7b65d","669997a829a9d9c6","67fd9c84f9a3dd09","6f4c61e3413ac829","7201c555eb7c647a","7885457ac4490a3b","7ada7f2131defe62","7cbe0d7346e45fa6","832515300ee3f905","858769ecb3a85efe","9055adfa78424bbb","914e1c5b3675c22b","9db61b1cf80d9ae3","9f74c644ce96015c","a44ef5312e2a2537","b649592581193cd6","bdec8b560a61e20f","be8e17f876b88579","c0570d3916d92da7","cd8d3306e1bb9a62","cf95d14f46661d4d","d08b2f11466981b2","d59a756b7ed6ead2","defa586afdc2bfb5","e8d80266d504ba31","f139de0af40b94c5","f48a062afda33692","f63e1a9b44771556","fb062e3876ff8804"],
 // The two individual Pokéarth rows at each venue belong to one Double Battle.
 ["lets-go-pikachu lets-go-eevee","01517d9a71535e0b","20ca40c41e3f8fff","3fa40849ecb58b20","409f4fcf75df98a8","6d591b5b36bee4da","7e89bc5e8db8e304","9de0b033641da382","b940a03861f86edf","c244d5829eefc399","ae298c87292ddcc6"],
 // Route 12 is the published venue for the Rocker and the two Magikarp.
 ["red blue red-japan green-japan blue-japan","804bdbbc4dc0e946","8d5beda63ab2d37d"],
 // The special Yellow Rocket encounter belongs to Jessie & James on 7F.
 ["yellow","f593c01eab228561","f436e1cccaac981c","d03b3c13f92b4125"],
 ["heartgold soulsilver","947c5874fe40c141"], // Cerulean Gym identifies Parker as a Sailor in the remakes.
 ["heartgold soulsilver","ede1e32fb2f2a859","51244f8be4e9bd46"], // Heidi's single Route 9 battle.
 ["firered leafgreen","1e32b7f9650d210c","6b106c6bdf7cdc50","b9fccb5853e19e20","cc9f591a142bd97b","dba80006c88309d8","4c1080e011716c61","f581604634858cc8"],
 ["gold silver crystal","44aa611b27c75cb5","5415489cfc018082","6590a8711e472999","ad7188ec4917f3aa","66474352ef8b90c4","3e2a05b05a7c28f1",
  "6a9f3ee85e476775","474241c672bc0bc2","f33ee603a0e883d0","72efffe3873d7190","f4a77e97de1d1132","631d571c460593f5",
  "bf2e50655a8ef653","fef80b4e8319d7a5","f9e3f26be79f0a35","e1967cf361005739","0ac5a9ff1923cb86","e29d75c36b442d3f",
  "7165c02b489904b2","5bbca63998f4009b","59f8a83cba1ac6dd","e7c1785337d94e37"], // Route trainers already represented under their in-game classes.
 ["lets-go-pikachu lets-go-eevee","93dd78078e6d728a"], // Pokémon Road begins on Route 16.
 ["crystal","d4b5781c2c11ffa3"], // Jose's opening Farfetch’d is level 34 in Crystal.
 ["blue","ba8b6b80603073d5","cc3eeba6d532c8d8"],
 ["blue blue-japan green-japan red red-japan","018b382f2c1783da","15e7e770e4274214","1c30521e45b87ef7","1eb299112ed56d08","1ec5f948511a6b9e","240ac45a41b5e21d","2772f4e4872ee981","2848ad60958eae01","2b68ce158f82de1f","321be03aa66e7977","38b661564a260558","399ecd50e9cec30d","3c2349b368033a23","3f51e4555b8e01db","4205e330d926cf00","43b5cddc27e6372a","455b9055d2d36cda","4efbeafe24bd778f","51411c2b93fe1ada","51ee8c79f6cbff06","5387e251f7f86656","5391e62b8de70fa9","53a628fd04bca6f8","58508f8e7f91e5c5","5a094a63b71e0c8c","5fd991beff79a978","627f1d31d937f9a7","62870128ee90afb9","62db92fa0481a3a6","6c977a0b7e76d98d","7341400c615fa5fd","790ce5fade449110","7b8032a25842ced7","7bfd8e25121a75ab","7ecd9921dfd62dcd","81a51ef36730d292","8dc3a8a9cc9a8062","972f347a45dcd438","a7ae70dfd8f3d44b","adee768dbb982f02","ae3c0ae03354256d","b1551686f6948ddb","b484da05ef64f523","ba758808e0ac2e47","ba889cc02727d2c2","be9021196d85c873","c4d051bb27b91850","cc54cddf699acb38","cdf9cfc780fce8f4","d1846b3a927b5099","d247198e89ac33e6","d861619be80f7d65","dcff136ffe44b4a4","ddbc6e787a674930","de387148695d7a8c","deb53f2cff2839a0","e9ceb6a3b23d46b9","ea7a5e954b7ce2d0","eb63fd1b091ed78c","eb9b6dd4c91052af","ecd65a8f03f483fb","ee64c8ea709932d7","f46cf79a830416c9","f6fa88b8fcec0bc9","f9910b557cdbfff7","fa6b51dbebfb2779","fd492b201332b5f6","fdfe2dd4bf71d789"],
 ["blue red","030e99f477c809fe","0380480a68db7b4e","047a6b0aef8e9876","062e9714d2aff1d8","07bea4432bb1a70a","0d30c0dbac18a6ce","1aa968bf3a72bb9e","1ec62d7a10ac0f71","20698b06d281f1cf","2a8cb2915a4b9b58","32557a6c1593116e","362f6f8f0c280818","37af271deca5ab66","3c42d88ad929b94b","3ced03ad06759291","4100f95d23929a47","4a8f6760abd45a78","4c4566a0b6e7b65d","586d5a72dfca93ed","5c481e065707c298","669997a829a9d9c6","67fd9c84f9a3dd09","6f4c61e3413ac829","7201c555eb7c647a","7885457ac4490a3b","7939c8a3a6683425","7ada7f2131defe62","7cbe0d7346e45fa6","7d2728d97ddb4428","7e4b5494442aea63","832515300ee3f905","858769ecb3a85efe","8d45cb934adab382","9055adfa78424bbb","914e1c5b3675c22b","9305b4aab5ca1dc2","97c7ee1a791effc5","9db61b1cf80d9ae3","9f74c644ce96015c","a2d31a9b8e3099ba","a44ef5312e2a2537","a71bf21436cd784d","a7363198a0a48d33","ad80f8f9289b3856","b649592581193cd6","bdec8b560a61e20f","be8e17f876b88579","c0570d3916d92da7","c0ff138598638a10","c26d3cd56fbdc22b","cd8d3306e1bb9a62","cf95d14f46661d4d","cfcae1631814b5ea","d0771ff0472ded3c","d08b2f11466981b2","d2688ad55c87cf7b","d59a756b7ed6ead2","d5d2196febce6b10","dc091421bd4fd3f0","deddeaecda1d0c90","defa586afdc2bfb5","e8d80266d504ba31","f139de0af40b94c5","f48a062afda33692","f63e1a9b44771556","fb062e3876ff8804","fb5df7afd83fa4d8","ffe84ae0c0f29e9d"],
 ["yellow","00c9d3176e4ebcdd","019298a0da4ee8f6","0447a7277fc83998","05ffb3db5e1a0a5d","074e974a43e0e47f","09bb4e6bed9a18e8","0dbe55112d13a212","0ef2eaad32db3ca1","1069e034bdf7f197","141f258a6a91541d","15015b0b9c055445","154782f5fc1c47c8","1607e2a182e2ccf0","186b601cf4f1a052","1bf5096253c15005","1fad9e2fa589b62e","20d429298c70a38e","22e18453074d1d10","241cfa2329be29e8","24c4c44e817c9222","29c266f1390ef6e1","2a7173635bb7d539","2c1a157993ff7c13","2d7cd66c68267fb8","31ece61baf1180ef","329b298e0933e138","35243788eb92b4a2","3a35fabe16443490","3e0e3a0d32584635","3e1376168ec2920f","424779ce43296218","4662d8a5dae53bfe","4cd4587b9675d1c6","4e18ce5bf2f434e6","505e25bce426dd8a","50fe1f52a06a4a1e","513dee2071287e93","535465fc46a14e8b","570ca34f002eb5f8","57627b90bb51f974","59be78b3854ea66a","5b6e4211469e0a32","5d120a225d5579b8","5ec6b458ae34854c","606b848802751743","60d85f18a12742e6","6128dcca7fab74d1","64f7d105d2ca472e","65bbe14ab3bcf1c6","66389577ccdc3474","6ed5e4601c0cbd71","70263815133a6b5a","72b4d70d142a323b","759a94eb39d9d649","75ebfad4028a01db","7a3949baaa3645a0","7e7925ee94601639","7ee9b5d8e9026919","834b05ff3abd279a","8376d4e989350768","841eb110e4caecb1","842848bd7f3ea620","84830864b2585d6d","84eaf2d0e2a2b00f","872454a47540d70c","89061743bcf2c9f1","8c6f62f0171bf27c","8c7ac5056aa2a234","8d820cd507e9fa52","8e2ea5d7953e832d","8e337dd4a9f1b1bb","93c43bf485c56002","94d40cb6b7a2c6b7","9658c50db30c5a72","96cfbff5598d7a8e","97293ea3f141498d","9d61773a581f68dc","9d9acda7c2d68d76","a1210877fa02de32","a171ff11c62dfa2c","a6e35f3039bc1711","a703e92bdd2a1063","a83cfa3071ed3ab8","a889416a0b3a9441","a92af4300dbf9843","a999ab507d43f969","a9dd667abe6d142f","ab9b04eb5be74a8e","ae890a66efd7336d","b41a82ea05b09822","b49af2bce554184d","b6341d334e647078","bb8df8d9698daedf","c227d304e0511527","c3b9019c4244115a","c531886058bd178f","c642b99017f3e224","c97493873c2d02ed","ca01f0f955ec0f77","cd1851cd6230ac91","cd8a645e0fd6028a","ce69382fac26329b","cec20b9f2ef9a53e","d01d8b8b3702c4ee","d3c194d541bff5b5","d700ec6c46eef565","d772140337757f28","d8c5a004ebee0489","da761822ddaa0191","dafc25ba3c993603","db3f46e9aa46d8e0","dc7ccd58e168c4f8","dce5d97e90f5966f","df609ba2762ecad5","df7a30cbc81384d6","e18738f51e8415d1","e3365118cad99607","e4ab19acdc9f6c4c","e69b88e157f38501","e72c0e8bfc99a5a4","e8255c033af64c51","e883a91059e1ebaf","e8b182d1b7809c26","e9a582f2b3fbfba6","ee1fdac2ddf6569c","ee43764775966d4c","ef9c99d80fbba338","f153a91c7353437e","f25e6213dd32a8b6","f32f5ca4833303b8","f34c8bf8a3f6d3ac","f75359ba71bb898d"],
 ];

const citationsByBattle=new Map();
for(const [source,catalog] of citations)for(const [editions,...battles] of catalog){
 const games=new Set(editions.split(' '));
 for(const battle of battles)citationsByBattle.set(battle,{games,url:'https://bulbapedia.bulbagarden.net/wiki/'+source});
}

const retiredByReference=new Map();
for(const [editions,...ids] of superseded)for(const id of ids){
 if(!retiredByReference.has(id))retiredByReference.set(id,new Set());
 for(const game of editions.split(' '))retiredByReference.get(id).add(game);
}

export function kantoTrainerCitation(game,battle){
 const citation=citationsByBattle.get(battle);
 return citation?.games.has(game)?citation.url:undefined;
}

export const retiredKantoReference=(game,id)=>retiredByReference.get(id)?.has(game)||retiredFrlgRouteReference(game,id);
const retiredArchiveBattles=new Set(['heartgold_soulsilver:377','heartgold_soulsilver:416','gold_silver:Twins 6','crystal:Twins 6',
 // Published opponents Arnie, Rocket Grunt 370, Tammy and Angelica already cover these parties.
 'firered_leafgreen:217','firered_leafgreen:372','firered_leafgreen:454','firered_leafgreen:459',
 'firered_leafgreen:284', // The Vermilion Gym article identifies Rocker Randall as unused.
]);
export const retiredKantoArchive=battle=>retiredArchiveBattles.has(battle);

// The town-level Pokéarth rows match these indoor parties by name and exact team.
const publishedVenues=[
 ["Pewter Gym","pewter-city",[["firered leafgreen","archive:firered_leafgreen:142","archive:firered_leafgreen:414","reference:8821ebb69c2eb9a4"],["lets-go-eevee lets-go-pikachu","reference:18a709feaa58d99e","reference:7a0585644fdd11be","reference:a7d75db24613368c"]]],
 ["Cerulean Gym","cerulean-city",[["firered leafgreen","archive:firered_leafgreen:150","archive:firered_leafgreen:234","archive:firered_leafgreen:415","reference:c1fb84bbb709ed93","reference:c32439327e518f47"],["lets-go-eevee lets-go-pikachu","reference:09b8ce10e0652c94","reference:69061f0e415807eb","reference:923543ebefdd0733","reference:9b3a014095936bd6"]]],
 ["Vermilion Gym","vermilion-city",[["firered leafgreen","archive:firered_leafgreen:141","archive:firered_leafgreen:220","archive:firered_leafgreen:416","archive:firered_leafgreen:423","reference:8fc4ad1698f40ded","reference:c3a75a583fe1c646","reference:d44e21c642c57f3d"],["lets-go-eevee lets-go-pikachu","reference:354bd316bab4269b","reference:52b9754c13a27f08","reference:adaea0afcf13d7bc","reference:ddeeafba74ba819d"]]],
 ["Celadon Gym","celadon-city",[["firered leafgreen","archive:firered_leafgreen:132","archive:firered_leafgreen:133","archive:firered_leafgreen:160","archive:firered_leafgreen:265","archive:firered_leafgreen:266","archive:firered_leafgreen:267","archive:firered_leafgreen:402","archive:firered_leafgreen:417","reference:3176fb75148c8e82","reference:4206cdfa6e24043e","reference:8d593e20507a870d","reference:934623d1b425d9c0","reference:d65e09e6bcf9e6b5","reference:e8478252419dce15","reference:5b9bc2c0532b7be5"],["lets-go-eevee lets-go-pikachu","reference:02e994ae3019795a","reference:03a795de9d2db2cb","reference:061733f6bfe66931","reference:487a4fb63ef7f425","reference:6c9a7ed18f832221","reference:772230d8393f01b2","reference:877f9d3a04638d8b","reference:fba1a3223815576e"]]],
 ["Fuchsia Gym","fuchsia-city",[["firered leafgreen","archive:firered_leafgreen:288","archive:firered_leafgreen:289","archive:firered_leafgreen:292","archive:firered_leafgreen:293","archive:firered_leafgreen:294","archive:firered_leafgreen:295","archive:firered_leafgreen:418","reference:47ce7521b0daac10","reference:55cdb359c14cf312","reference:567a48893bf06f8e","reference:7594d96aa6401c87","reference:7d5c3ec1af388d1d","reference:8f3567605844af15"],["lets-go-eevee lets-go-pikachu","reference:2491f40d70fc4853","reference:376bfee2ed724b30","reference:6a375290da3fed75","reference:705360de012343f9","reference:9920e98c77814f9e","reference:bc0c3477ec5fd923","reference:e923e5a817d46362"]]],
 ["Saffron Gym","saffron-city",[["firered leafgreen","archive:firered_leafgreen:280","archive:firered_leafgreen:281","archive:firered_leafgreen:282","archive:firered_leafgreen:283","archive:firered_leafgreen:420","archive:firered_leafgreen:462","archive:firered_leafgreen:463","archive:firered_leafgreen:464","reference:1c5fe172cc1703fa","reference:4589b6179b5b3a6e","reference:85a969e00464731b","reference:947f65f625138aed","reference:b8708b2e3ecfbe7e","reference:dabfc261531cd6c8","reference:dcb50a159fbd0762"],["lets-go-eevee lets-go-pikachu","reference:0bb08396c9027079","reference:2ce1b4b97aaec386","reference:604e13f065cfd5d3","reference:6414c3d4aa81d205","reference:882a3ef9ef10d836","reference:ae5152134ae7e90f","reference:e26cb5a42a22a51c"]]],
 ["Cinnabar Gym","cinnabar-island",[["firered leafgreen","archive:firered_leafgreen:177","archive:firered_leafgreen:178","archive:firered_leafgreen:179","archive:firered_leafgreen:180","archive:firered_leafgreen:213","archive:firered_leafgreen:214","archive:firered_leafgreen:215","reference:3e703c8694e4829d","reference:4346b5ab87eb3c90","reference:893f746a373ff732","reference:d1d291fa2f27627a","reference:dcb99e4c97c54fd7","reference:e24e89fbfc4ce286","reference:e5745610859df23c"],["lets-go-eevee lets-go-pikachu","reference:1c7e85e1a2e58e5a","reference:609116b0e22c4e2a","reference:a41a5f9fa32ce1c3","reference:dfd54ac99697f4da"]]],
 ["Viridian Gym","viridian-city",[["firered leafgreen","archive:firered_leafgreen:296","archive:firered_leafgreen:297","archive:firered_leafgreen:322","archive:firered_leafgreen:323","archive:firered_leafgreen:324","archive:firered_leafgreen:392","archive:firered_leafgreen:400","archive:firered_leafgreen:401","reference:20cce935168cb393","reference:7ea39b5881cc5614","reference:903ec66d37386ff9","reference:bb756be092c63298","reference:c064a3338a36c406","reference:5b39c6f25e678762","reference:72aacd28bfcfb3df","reference:87fa69063a8968a2"],["lets-go-eevee lets-go-pikachu","reference:0ff9b5e7af6d2219","reference:3f1d5200fd9968c0","reference:9cc934b3ba167cfc","reference:b1e7ae0d2d2650df","reference:d0aeb27aa76c4710","reference:ec62b7435575ca49","reference:ee06b43e9b119460"]]],
 ["Fighting Dojo","saffron-city",[["firered leafgreen","archive:firered_leafgreen:317","archive:firered_leafgreen:318","archive:firered_leafgreen:319","archive:firered_leafgreen:320","archive:firered_leafgreen:321","reference:1e32b7f9650d210c","reference:6b106c6bdf7cdc50","reference:b9fccb5853e19e20","reference:cc9f591a142bd97b","reference:dba80006c88309d8"],["lets-go-eevee lets-go-pikachu","reference:010232c37d961eae","reference:3d7ffb447a454f3a","reference:a4e5153fb40ab944","reference:aa33936b8c1c23dc","reference:b8fa1246cf1ad9ec","reference:c16795e467b97fb0","reference:d709641ece161caa","reference:f9f0737758b27834"]]],
 ["Celadon Game Corner","celadon-city",[
  ["firered leafgreen","archive:firered_leafgreen:357","reference:f581604634858cc8"],
  ["lets-go-eevee lets-go-pikachu","reference:165bacc7ab88cd11"],
 ]],
 ["Pewter Gym","pewter-city",[
  ["gold silver","archive:gold_silver:Camper 18","archive:gold_silver:Brock 1"],
  ["crystal","archive:crystal:Camper 18","archive:crystal:Brock 1"],
  ["gold silver crystal","reference:ecb69dd3bdf6f547"],
  ["gold silver","reference:b981f920d88c78cf"],
  ["heartgold soulsilver","archive:heartgold_soulsilver:308","archive:heartgold_soulsilver:685","reference:5b49318a34fc3dec","reference:5fb239f7f796fbc9"],
 ]],
 ["Cerulean Gym","cerulean-city",[
  ["gold silver","archive:gold_silver:SwimmerM 21"],["crystal","archive:crystal:SwimmerM 21"],
  ["heartgold soulsilver","archive:heartgold_soulsilver:676","archive:heartgold_soulsilver:677","archive:heartgold_soulsilver:297","archive:heartgold_soulsilver:678","archive:heartgold_soulsilver:298",
   "reference:ae85075d41f9452a","reference:224043d791397e1d","reference:433521a114bf6e01","reference:3c9181c3a5228347"],
 ]],
 ["Vermilion Gym","vermilion-city",[
  ["heartgold soulsilver","archive:heartgold_soulsilver:396","archive:heartgold_soulsilver:232","archive:heartgold_soulsilver:337",
   "reference:a1f39baac2059f33","reference:d33ae1afeb90116f","reference:8bf14a783538b447"],
 ]],
 ["Celadon Gym","celadon-city",[
  ["gold silver","archive:gold_silver:Picnicker 19","archive:gold_silver:Lass 9","archive:gold_silver:Beauty 14","archive:gold_silver:Erika 1","archive:gold_silver:Twins 5",
   "reference:6444dc0e04b31088","reference:20136319d0b25550","reference:a52ec51de30f45c0","reference:538538b5d1e7f84c"],
  ["crystal","archive:crystal:Picnicker 19","archive:crystal:Lass 9","archive:crystal:Beauty 14","archive:crystal:Erika 1","archive:crystal:Twins 5",
   "reference:7927186c9762f899","reference:1730b4add6aeb913","reference:158d82809af4c028","reference:d811854abbc0b679"],
  ["heartgold soulsilver","archive:heartgold_soulsilver:326","archive:heartgold_soulsilver:356","archive:heartgold_soulsilver:336","archive:heartgold_soulsilver:346",
   "reference:47289559b75ac077","reference:2af3de25faf4e57e","reference:acc8517b97e9c981","reference:7f6cef2f29f9e4ed"],
 ]],
 ["Fuchsia Gym","fuchsia-city",[
  ["heartgold soulsilver","archive:heartgold_soulsilver:83","archive:heartgold_soulsilver:84","archive:heartgold_soulsilver:183","archive:heartgold_soulsilver:136",
   "reference:0dfb9c467b0d93f4","reference:dc065cef09079292","reference:6e62152426fbe02d","reference:256c05560e921551"],
 ]],
 ["Saffron Gym","saffron-city",[
  ["gold silver","archive:gold_silver:Medium 6","archive:gold_silver:Medium 7","archive:gold_silver:Psychic 2","archive:gold_silver:Sabrina 1"],
  ["crystal","archive:crystal:Medium 6","archive:crystal:Medium 7","archive:crystal:Psychic 2","archive:crystal:Sabrina 1"],
  ["gold silver crystal","reference:62b8e6e7f2e0c62a","reference:2ff11edfd7eaaef1","reference:3fec40842535aeff"],
  ["gold silver","reference:283e570f88c9af98","reference:6a10a801faa72a1b","reference:54c6e7442caa3557"],
  ["heartgold soulsilver","archive:heartgold_soulsilver:368","archive:heartgold_soulsilver:415","archive:heartgold_soulsilver:369","archive:heartgold_soulsilver:230",
   "reference:a9dca708ce073269","reference:e63253ce7d030caa","reference:519cd1aa9f86b6ea","reference:9e45dce9ae2c0ce3"],
 ]],
 ["Cinnabar Gym","seafoam-islands",[
  ["heartgold soulsilver","archive:heartgold_soulsilver:689","archive:heartgold_soulsilver:690","archive:heartgold_soulsilver:691","archive:heartgold_soulsilver:692",
   "archive:heartgold_soulsilver:693","archive:heartgold_soulsilver:694","reference:4a345da135a18e0b","reference:29c3c2d7e83157ce",
   "reference:48569e99b546f5c1","reference:1e063f52e60f05b5","reference:58874405150d79e7","reference:356afe7a8cdccf78"],
 ]],
 ["Viridian Gym","viridian-city",[
  ["heartgold soulsilver","archive:heartgold_soulsilver:681","archive:heartgold_soulsilver:682","archive:heartgold_soulsilver:683","archive:heartgold_soulsilver:684",
   "reference:0e5af745109d23e3","reference:8d4d95ce2b319f9f","reference:94811cd2fd6ed33c","reference:165939f58ca643b2"],
 ]],
 ["Kanto Route 10","kanto-route-10",[["heartgold soulsilver","archive:heartgold_soulsilver:348"]]],
 ["Seafoam Islands, 1F","seafoam-islands",[["lets-go-pikachu lets-go-eevee","reference:62c55aac41cecae7"]]],
 ...[
  [1,'Schoolboy 5'],[12,'Fisher 4','Fisher 13','Fisher 14','Fisher 15'],[15,'Schoolboy 2','Schoolboy 9'],
  [21,'Fisher 3'],[25,'Schoolboy 7','Schoolboy 8'],[26,'Fisher 21'],
 ].map(([route,...ids])=>[`Kanto Route ${route}`,`kanto-route-${route}`,[
  ['gold silver',...ids.map(id=>'archive:gold_silver:'+id)],['crystal',...ids.map(id=>'archive:crystal:'+id)],
 ]]),
];

const frlgGymAccess={
 'Vermilion Gym':'Reach the Gym by using Cut on the tree or surfing around it.',
 'Celadon Gym':'Use Cut to enter the Gym.',
 'Fuchsia Gym':'Navigate the Gym’s invisible walls.',
 'Saffron Gym':'Defeat Giovanni at Silph Co. to open the Gym. Use the warp panels to reach the side rooms.',
 'Cinnabar Gym':'Use the Secret Key from Pokémon Mansion B1F to enter the Gym.',
 'Viridian Gym':'The Gym opens after you earn the other seven Kanto Badges.',
};
const frlgGymTrainerDetails={
 // Each array follows the published in-game order after any partyOrder correction.
 132:{abilities:['Chlorophyll','Chlorophyll']},
 133:{abilities:['Chlorophyll','Chlorophyll']},
 141:{abilities:['Static','Static']},
 142:{abilities:['Rock Head','Sand Veil']},
 150:{abilities:['Swift Swim']},
 160:{abilities:['Overgrow','Overgrow']},
 177:{abilities:['Flash Fire','Flash Fire','Flash Fire']},
 178:{abilities:['Run Away','Blaze','Flash Fire','Intimidate']},
 179:{abilities:['Run Away']},
 180:{abilities:['Intimidate','Flash Fire']},
 213:{abilities:['Intimidate','Flash Fire','Flash Fire']},
 214:{abilities:['Run Away']},
 215:{abilities:['Flash Fire','Intimidate']},
 220:{abilities:['Soundproof','Magnet Pull']},
 234:{lookup:'swimmer-luis',alias:'Swimmer Luis',abilities:['Swift Swim','Shell Armor']},
 265:{partyOrder:[0,2,1,3],abilities:['Chlorophyll','Chlorophyll','Chlorophyll','Chlorophyll']},
 266:{abilities:['Chlorophyll','Chlorophyll']},
 267:{abilities:['Chlorophyll']},
 280:{partyOrder:[0,2,1,3],abilities:['Synchronize','Soundproof','Oblivious','Synchronize']},
 281:{abilities:['Soundproof','Synchronize']},
 282:{abilities:['Oblivious','Oblivious','Oblivious']},
 283:{abilities:['Oblivious']},
 288:{abilities:['Insomnia','Insomnia','Synchronize','Insomnia']},
 289:{abilities:['Insomnia','Insomnia']},
 292:{abilities:['Insomnia']},
 293:{abilities:['Insomnia','Synchronize']},
 294:{abilities:['Sand Veil','Intimidate']},
 295:{partyOrder:[0,2,1],abilities:['Intimidate','Intimidate','Sand Veil']},
 296:{abilities:['Lightning Rod']},
 297:{abilities:['Intimidate','Intimidate']},
 322:{abilities:['Guts','Guts']},
 323:{abilities:['Guts']},
 324:{abilities:['Guts','Guts','Guts']},
 392:{abilities:['Sand Veil','Sand Veil','Lightning Rod','Poison Point','Poison Point']},
 400:{abilities:['Sand Veil','Rock Head','Rock Head','Rock Head','Rock Head']},
 401:{abilities:['Rock Head','Rock Head','Lightning Rod','Poison Point','Poison Point']},
 402:{abilities:['Chlorophyll','Chlorophyll','Chlorophyll','Chlorophyll','Overgrow']},
 414:{kind:'Gym Battle',abilities:['Rock Head','Rock Head'],condition:'Earn the Boulder Badge and TM39 Rock Tomb.'},
 415:{kind:'Gym Battle',abilities:['Natural Cure','Natural Cure'],condition:'Earn the Cascade Badge and TM03 Water Pulse.'},
 416:{kind:'Gym Battle',abilities:['Soundproof','Static','Static'],condition:'Find two hidden switches in adjacent trash cans to reach Lt. Surge. Earn the Thunder Badge and TM34 Shock Wave.'},
 417:{kind:'Gym Battle',abilities:['Chlorophyll','Chlorophyll','Chlorophyll'],condition:'Use Cut inside the Gym and defeat at least one Gym Trainer to reach Erika. Earn the Rainbow Badge and TM19 Giga Drain.'},
 418:{kind:'Gym Battle',abilities:['Levitate','Sticky Hold','Levitate','Levitate'],condition:'Earn the Soul Badge and TM06 Toxic.'},
 420:{kind:'Gym Battle',abilities:['Synchronize','Soundproof','Shield Dust','Synchronize'],condition:'From the southeast room, use the northwest, southwest, then southwest warp panels to reach Sabrina. Earn the Marsh Badge and TM04 Calm Mind.'},
 423:{abilities:['Static']},
 462:{abilities:['Levitate','Levitate']},
 463:{abilities:['Levitate']},
 464:{abilities:['Levitate','Levitate','Levitate']},
};
const frlgGymGuides={
 'Pewter Gym':['深灰道館','Ar%C3%A8ne_d%27Argenta','pewtercity'],
 'Cerulean Gym':['華藍道館','Ar%C3%A8ne_d%27Azuria','ceruleancity'],
 'Vermilion Gym':['枯葉道館','Ar%C3%A8ne_de_Carmin_sur_Mer','vermilioncity'],
 'Celadon Gym':['玉虹道館','Ar%C3%A8ne_de_C%C3%A9ladopole','celadoncity'],
 'Fuchsia Gym':['淺紅道館','Ar%C3%A8ne_de_Parmanie','fuchsiacity'],
 'Saffron Gym':['金黃道館','Ar%C3%A8ne_de_Safrania','saffroncity'],
 'Cinnabar Gym':['紅蓮道館','Ar%C3%A8ne_de_Cramois%27%C3%8Ele','cinnabarisland'],
 'Viridian Gym':['常青道館','Ar%C3%A8ne_de_Jadielle','viridiancity'],
};
// Every retired reference matched the published name, location and party in both editions.
for(const id of [
 '8821ebb69c2eb9a4','c1fb84bbb709ed93','c32439327e518f47','c3a75a583fe1c646','8fc4ad1698f40ded','d44e21c642c57f3d',
 '934623d1b425d9c0','3176fb75148c8e82','e8478252419dce15','d65e09e6bcf9e6b5','4206cdfa6e24043e','8d593e20507a870d',
 '8f3567605844af15','7d5c3ec1af388d1d','567a48893bf06f8e','47ce7521b0daac10','7594d96aa6401c87','55cdb359c14cf312',
 '947f65f625138aed','1c5fe172cc1703fa','85a969e00464731b','dabfc261531cd6c8','4589b6179b5b3a6e','b8708b2e3ecfbe7e','dcb50a159fbd0762',
 'd1d291fa2f27627a','e24e89fbfc4ce286','3e703c8694e4829d','dcb99e4c97c54fd7','893f746a373ff732','e5745610859df23c','4346b5ab87eb3c90',
 '20cce935168cb393','bb756be092c63298','903ec66d37386ff9','7ea39b5881cc5614','c064a3338a36c406',
])retiredByReference.set(id,new Set([...(retiredByReference.get(id)??[]),'firered','leafgreen']));

// The unnumbered Pokéarth pages use the Johto remakes' teams on these routes.
// Routes 26 and 27 are absent from Let's Go.
for(const id of [
 'c49ac8b15b4aa482','7edced51730bb1db','5facd1c49a0b84c6','5beca80a03fe91cc',
 'c6f379ed9ea80e07','c383b46807610505','9433cb31994d6785','5f4bdda6f9517376',
 '9f7a4b966cd3004d','6ebddcf6f1d51caa','940cea309e8d5236','068a8e5a952dd5a9',
 'eecd446f7705fa49','82347b564fcff6cb','af6ee6a7223fffb1','d7893912c93324c3',
 '675e9ce25a43fe4a','129515ff66d7b41a','9df7e77ecbc6b107','4cdd92963c5262d5',
 '9a0a0e9547442b38','69ac5251e21fd5e1','9312e164a1b7caa7','c96cf5c8ce106caf',
])retiredByReference.set(id,new Set([...(retiredByReference.get(id)??[]),'lets-go-pikachu','lets-go-eevee']));

const venuesByBattle=new Map();
for(const [area,key,catalog] of publishedVenues){
 const article=area.split(',')[0].replaceAll(' ','_');
 const display=area==='Cinnabar Gym'&&key==='seafoam-islands'?'Cinnabar Gym, Seafoam Islands':area;
 const venue={area:display,key,encounterLocation:display,referenceArea:key,verified:true,
  sources:['https://bulbapedia.bulbagarden.net/wiki/'+article+'#Trainers']};
 for(const [editions,...battles] of catalog)for(const game of editions.split(' '))for(const battle of battles){
  const label=battle.endsWith(':SwimmerM 21')?'Swimmer Parker':null;
  const details=battle.startsWith('archive:firered_leafgreen:')&&Object.hasOwn(frlgGymGuides,area)?frlgGymTrainerDetails[battle.split(':').at(-1)]:null;
  if(details){
   const [chinese,french,town]=frlgGymGuides[area];
   const publishedSource='https://bulbapedia.bulbagarden.net/wiki/'+article+'#Pokémon_FireRed_and_LeafGreen';
   const sources=['https://wiki.52poke.com/wiki/'+chinese,'https://www.pokepedia.fr/'+french+'#Troisième_génération',
    'https://www.serebii.net/pokearth/kanto/3rd/'+town+'.shtml'];
   const kind=details.kind??(area==='Cinnabar Gym'?'Optional Gym Trainer Battle':'Gym Trainer Battle');
   const condition=[frlgGymAccess[area],area==='Cinnabar Gym'?'Correct quiz answers let you pass the Gym Trainers.':null,details.condition].filter(Boolean).join(' ');
   venuesByBattle.set(game+'|'+battle,{...venue,...details,publishedSource,sources,kind,condition});
  }else{
   venuesByBattle.set(game+'|'+battle,label?{...venue,alias:label}:venue);
  }
 }
}
const cityWiki='https://bulbapedia.bulbagarden.net/wiki/';
const dojoSource=cityWiki+'Fighting_Dojo#Generation_III_3';
const koichiSource=cityWiki+'Koichi';
const dojoSources=[
 'https://wiki.52poke.com/wiki/格斗道场',
 'https://www.pokepedia.fr/Dojo_de_Safrania#Troisième_génération',
 'https://www.serebii.net/pokearth/kanto/3rd/saffroncity.shtml',
];
const dojoVenue={key:'saffron-city',area:'Fighting Dojo',encounterLocation:'Fighting Dojo',verified:true};
for(const game of ['firered','leafgreen']){
 for(const [id,abilities] of [
  [317,['Limber','Keen Eye']],
  [318,['Vital Spirit','Vital Spirit','Vital Spirit']],
  [319,['Guts','Guts']],
  [320,['Vital Spirit']],
  [321,['Guts','Vital Spirit','Vital Spirit']],
 ]){
  const master=id===317;
  const details=master?{
   lookup:'karate-master-koichi',kind:'Dojo Master Battle',
   condition:'Defeat the four Black Belts in the Fighting Dojo. Winning lets you choose a level 25 Hitmonlee or Hitmonchan.',
   sources:[...dojoSources,koichiSource,cityWiki+'Kiyo',cityWiki+'Hoenn_Route_115#Trainers'],
  }:{
   kind:'Dojo Trainer Battle',
   sources:id===321?[...dojoSources,cityWiki+'Mankey_(Pokémon)/Generation_III_learnset']:
    id===320?[...dojoSources,cityWiki+'Prize_money']:dojoSources,
  };
  venuesByBattle.set(game+'|archive:firered_leafgreen:'+id,{...dojoVenue,publishedSource:dojoSource,abilities,...details});
 }
 venuesByBattle.set(game+'|archive:firered_leafgreen:355',{
  key:'cerulean-city',area:'Cerulean City',encounterLocation:'Cerulean City',verified:true,
  kind:'Burglarized House Battle',reward:544,abilities:['Guts','Insomnia'],
  condition:'After helping Bill and receiving the S.S. Ticket, go through the hole in the back wall of the burglarized house. Winning recovers TM28 Dig.',
  publishedSource:cityWiki+'Cerulean_City#Generation_III_2',
  sources:[
   cityWiki+'Cerulean_City#Burglarized_house',cityWiki+'Prize_money',
   cityWiki+'Walkthrough:Pok%C3%A9mon_FireRed_and_LeafGreen/Part_5',
   'https://wiki.52poke.com/wiki/华蓝市','https://www.pokepedia.fr/Azuria#Troisième_génération_3',
   'https://www.serebii.net/pokearth/kanto/3rd/ceruleancity.shtml',
  ],
 });
 venuesByBattle.set(game+'|archive:firered_leafgreen:357',{
  key:'celadon-city',area:'Celadon Game Corner',encounterLocation:'Celadon Game Corner',verified:true,
  kind:'Poster Guard Battle',reward:640,abilities:['Run Away','Inner Focus'],
  condition:'Defeat the guard in the Game Corner and press the switch behind the poster to open the Rocket Hideout.',
  publishedSource:cityWiki+'Celadon_Game_Corner#Generation_III_2',
  sources:['https://wiki.52poke.com/wiki/玉虹游戏城','https://www.pokepedia.fr/Casino_de_C%C3%A9ladopole#Troisième_génération_3',
   'https://www.serebii.net/pokearth/kanto/3rd/rockethideout.shtml',
   cityWiki+'Raticate_(Pokémon)/Generation_III_learnset'],
 });
 const viridianKiyo=game+'|archive:firered_leafgreen:323';
 const viridianVenue=venuesByBattle.get(viridianKiyo);
 venuesByBattle.set(viridianKiyo,{
  ...viridianVenue,lookup:'black-belt-kiyo-viridian',sources:[...viridianVenue.sources,cityWiki+'Kiyo'],
 });
}
const letsGoDojoSources=[
 cityWiki+'Fighting_Dojo#Generation_VII_3','https://www.pokepedia.fr/Dojo_de_Safrania#Septième_génération_2',
];
for(const game of ['lets-go-pikachu','lets-go-eevee']){
 for(const id of ['aa33936b8c1c23dc','b8fa1246cf1ad9ec','d709641ece161caa','f9f0737758b27834']){
  venuesByBattle.set(game+'|reference:'+id,{
   ...dojoVenue,kind:'Dojo Trainer Battle',reward:868,
   condition:'The battle also awards three Poké Balls.',sources:letsGoDojoSources,
  });
 }
 venuesByBattle.set(game+'|reference:3d7ffb447a454f3a',{
  ...dojoVenue,lookup:'karate-master-koichi',kind:'Dojo Master Battle',reward:952,
  condition:'Defeat the four Black Belts in the Fighting Dojo. Winning lets you choose a level 30 Hitmonlee or Hitmonchan.',
  sources:[koichiSource,...letsGoDojoSources],
 });
}
// Cerulean and Hoenn share Yōhei. Route 20's Toshimitsu is a different trainer named Luis in English.
const route20Luis={lookup:'swimmer-luis-route-20',key:'kanto-route-20',area:'Kanto Route 20',encounterLocation:'Kanto Route 20',verified:true,
 publishedSource:'https://bulbapedia.bulbagarden.net/wiki/Kanto_Route_20#Trainers',
 sources:['https://www.serebii.net/pokearth/kanto/4th/route20.shtml']};
for(const game of ['heartgold','soulsilver'])for(const battle of ['archive:heartgold_soulsilver:586','reference:cfaf6f59867dd366']){
 venuesByBattle.set(game+'|'+battle,route20Luis);
}
for(const [id,trainer,room,rematch,abilities] of [
 ['410','Lorelei','First chamber.',false,['Thick Fat','Shell Armor','Oblivious','Oblivious','Water Absorb']],
 ['735','Lorelei','First chamber.',true,['Thick Fat','Shell Armor','Oblivious','Oblivious','Water Absorb']],
 ['411','Bruno','Second chamber, after Lorelei.',false,['Rock Head','Keen Eye','Limber','Rock Head','Guts']],
 ['736','Bruno','Second chamber, after Lorelei.',true,['Sturdy','Keen Eye','Limber','Sturdy','Guts']],
]){
 const area='Indigo Plateau';
 const publishedSource='https://bulbapedia.bulbagarden.net/wiki/'+trainer+(rematch?'#Rematch':'#Pokémon_FireRed_and_LeafGreen');
 const kind=rematch?'Elite Four Rematch':'Elite Four Battle';
 const condition=rematch?frlgLeagueUpgrade+' • '+room:room+' '+frlgLeagueInitial;
 for(const game of ['firered','leafgreen'])venuesByBattle.set(game+'|archive:firered_leafgreen:'+id,{
  key:'indigo-plateau',area,encounterLocation:area,publishedSource,verified:true,kind,condition,abilities,
  sources:[frlgLeagueGuide,'https://www.serebii.net/pokearth/kanto/3rd/indigoplateau.shtml'],
 });
}
for(const [id,trainer,room,reward,rematch,partyNames] of [
 ['3e9db9769a8b3a2e','Lorelei','First chamber.',10400,false],
 ['52205ad13d3a0e52','Lorelei','First chamber.',12400,true,{4:'Alolan Sandslash'}],
 ['cd053a80f520d89e','Bruno','Second chamber, after Lorelei.',10600,false],
 ['9a23f5cc72f702a5','Bruno','Second chamber, after Lorelei.',12600,true,{4:'Alolan Golem'}],
]){
 const area='Pokémon League';
 const kind=rematch?'Elite Four Rematch':'Elite Four Battle';
 const condition=rematch?room+' '+letsGoLeagueRematch:room+' The League opens after you earn all eight Badges.';
 const anchor=rematch?(trainer==='Bruno'?'Rematch_3':'Rematch_2'):"Pokémon:_Let's_Go,_Pikachu!_and_Let's_Go,_Eevee!";
 for(const game of ['lets-go-pikachu','lets-go-eevee'])venuesByBattle.set(game+'|reference:'+id,{
  key:'indigo-plateau',area,encounterLocation:area,verified:true,kind,condition,reward,partyNames,
  sources:['https://bulbapedia.bulbagarden.net/wiki/'+trainer+'#'+anchor,letsGoLeagueGuide],
 });
}
const joseVenue={key:'kanto-route-27',area:'Kanto Route 27',encounterLocation:'Kanto Route 27',verified:true,
 sources:['https://bulbapedia.bulbagarden.net/wiki/Kanto_Route_27#Trainers','https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9gear#Phone']};
for(const [editions,file,stages] of [
 ['gold silver','gold_silver',[
  ['Bird Keeper 14','First Battle','Requires Surf and Whirlpool.'],
  ['Bird Keeper 12','First Pokégear Rematch','Saturday night after becoming Champion.'],
  ['Bird Keeper 17','Second Pokégear Rematch','Saturday night after returning the Machine Part.'],
 ]],
 ['crystal','crystal',[
  ['Bird Keeper 14','First Battle','Requires Surf and Whirlpool.'],
  ['Bird Keeper 12','First Pokégear Rematch','Saturday night after becoming Champion and defeating the previous team.'],
  ['Bird Keeper 17','Second Pokégear Rematch','Saturday night after returning the Machine Part and defeating the previous team.'],
 ]],
 ['heartgold soulsilver','heartgold_soulsilver',[
  ['414','First Battle','Requires Surf and Whirlpool.'],
  ['303','First Pokégear Rematch','Call on Saturday night.'],
  ['446','Second Pokégear Rematch','Call on Saturday night.'],
  ['602','Third Pokégear Rematch Onward','Call on Saturday night.'],
 ]],
])for(const game of editions.split(' '))for(const [index,[id,kind,condition]] of stages.entries()){
 venuesByBattle.set(game+'|archive:'+file+':'+id,{...joseVenue,kind,condition,order:index+1});
}

// These route Trainers have the same English names as unrelated Trainers elsewhere.
const routeTrainerIdentities=[
 ['firered leafgreen',15,'biker-ernest',500,undefined,['archive:firered_leafgreen:197','reference:1245487ca1d06580']],
 ['firered leafgreen',25,'camper-flint-kanto',280,undefined,['archive:firered_leafgreen:471','reference:9acbc407f4c4fb27']],
 ['firered leafgreen',15,'beauty-olivia-kanto',2088,undefined,['archive:firered_leafgreen:274','reference:076797ae2a3d25fe']],
 ['lets-go-pikachu lets-go-eevee',13,'bug-catcher-milo',432,'Also awards three Poké Balls.',['reference:73e7ce240570e0d8']],
 ['gold silver',9,'hiker-sidney',1024,undefined,['archive:gold_silver:Hiker 15','reference:b549c7b1266dfb0b']],
 ['crystal',9,'hiker-sidney',1024,undefined,['archive:crystal:Hiker 15','reference:76be0bbf23a24078']],
];
for(const [editions,route,lookup,reward,condition,battles] of routeTrainerIdentities){
 const key=`kanto-route-${route}`,area=`Kanto Route ${route}`;
 const encounter={key,area,encounterLocation:area,lookup,reward,condition,verified:true,sharedBattle:lookup,
  sources:[`https://bulbapedia.bulbagarden.net/wiki/Kanto_Route_${route}#Trainers`]};
 for(const game of editions.split(' '))for(const battle of battles)venuesByBattle.set(game+'|'+battle,encounter);
}

for(const game of ['heartgold','soulsilver'])venuesByBattle.set(game+'|archive:heartgold_soulsilver:332',{
 key:'kanto-route-9',area:'Kanto Route 9',encounterLocation:'Kanto Route 9',verified:true,
 publishedSource:'https://bulbapedia.bulbagarden.net/wiki/Kanto_Route_9#Generation_IV_2',
 sources:['https://wiki.52poke.com/wiki/９号道路（关都）#训练家','https://www.pokepedia.fr/Route_9_(Kanto)#Quatrième_génération_2',
  'https://www.serebii.net/pokearth/kanto/4th/route9.shtml'],
 reward:688,abilities:['Leaf Guard','Leaf Guard'],
});

const janineGym={key:'fuchsia-city',area:'Fuchsia Gym',encounterLocation:'Fuchsia Gym',referenceArea:'fuchsia-city',verified:true,
 sources:['https://bulbapedia.bulbagarden.net/wiki/Fuchsia_Gym#Trainers','https://wiki.pokemonwiki.com/wiki/アンズ']};
for(const [game,file] of [['gold','gold_silver'],['silver','gold_silver'],['crystal','crystal']]){
 // The Japanese character table corroborates Toxic, Psychic, Double Team and Foresight.
 venuesByBattle.set(game+'|archive:'+file+':Janine 1',{
  ...janineGym,kind:'Gym Battle',sharedBattle:'fuchsia-gym:janine',moves:{4:['Foresight','Psychic','Double Team','Toxic']},
 });
}
for(const game of ['heartgold','soulsilver']){
 // The Ariados with Swagger precedes the one with Scary Face in the character tables.
 venuesByBattle.set(game+'|archive:heartgold_soulsilver:257',{
  ...janineGym,kind:'First Battle',partyOrder:[0,1,3,2,4],
  sources:[...janineGym.sources,'https://bulbapedia.bulbagarden.net/wiki/Janine'],
 });
}

for(const game of ['lets-go-pikachu','lets-go-eevee']){
 // Tatsuo's Gyarados appears east of the Seafoam Islands on Route 20.
 venuesByBattle.set(game+'|reference:1e23fafd9cfa92e7',{
  key:'kanto-sea-route-20',area:'Kanto Route 20',lookup:'swimmer-douglas-kanto',reward:820,
  condition:'East of the Seafoam Islands. Also awards three Poké Balls.',verified:true,
  sources:['https://bulbapedia.bulbagarden.net/wiki/Kanto_Route_20#Trainers','https://wiki.pokemonwiki.com/wiki/20ばんどうろ_(カントー地方)'],
 });
}

const frlgPokearth='https://www.serebii.net/pokearth/kanto/3rd/';
const jaWiki='https://wiki.pokemonwiki.com/wiki/';
// Match named opponents using their published roster and floor before retiring a Pokéarth copy.
const frlgInteriorFloors=[
 ['mt-moon','Mt. Moon','Mt._Moon#Generation_III_3',[
  'https://www.pokepedia.fr/Mont_S%C3%A9l%C3%A9nite#Troisième_génération_2',
  'https://wiki.52poke.com/wiki/月见山#训练家',frlgPokearth+'mt.moon.shtml',
  'https://bulbapedia.bulbagarden.net/wiki/Walkthrough:Pok%C3%A9mon_FireRed_and_LeafGreen/Part_4#Mt._Moon',
 ],[
  ['1F',[['108','ba12523e0f4ac05a'],['121','437ac0aa46d82a03'],['169','18d665b29f8bc8a5'],['109','b74b510c855f2df4'],['120','c480f4be8d216efd'],['91','d2e4932578871717'],['181','e908ed9c4cb4ce9d']]],
  ['B2F',[['352'],['353'],['354'],['351'],['170','776828a4a38618fb']]],
 ]],
 ['rock-tunnel','Rock Tunnel','Rock_Tunnel#Generation_III_2',[
  'https://www.pokepedia.fr/Grotte_Sombre#Troisième_génération_2',
  'https://wiki.52poke.com/wiki/岩山隧道#训练家',frlgPokearth+'rocktunnel.shtml',
  'https://bulbapedia.bulbagarden.net/wiki/Walkthrough:Pok%C3%A9mon_FireRed_and_LeafGreen/Part_8#Rock_Tunnel',
 ],[
  ['1F',[['168'],['192','066f0d3bd8e6b5ce'],['193','c32343800268b68e'],['194','d6c4bf7d74cf7718'],['476','dcbe935098dac8d0'],['475','2f322d811010ccf9'],['474','5d9d9b6449287dc5']]],
  ['B1F',[['166'],['159','0e93bec98ea10fb3'],['165'],['190','4de88831a0459134'],['191','2a4c4d0170f37694'],['158','2bc501e973e840f9'],['189','5f85f8ce23333823'],['164']]],
 ]],
 ['pokemon-tower','Pokémon Tower','Pok%C3%A9mon_Tower#Generation_III_3',[jaWiki+'ポケモンタワー#第三世代_3',frlgPokearth+'pokemontower.shtml'],[
  ['3F',[['441','481fe4d25c8e16cb'],['442','b39e358cb1993943'],['443','774798071fe316ea']]],
  ['4F',[['444','a0a9771a54ae3e6a'],['445','2726256cd331392f'],['446','ab7b2b7e70d4ebaf']]],
  ['5F',[['447','f2bed34f60a30302'],['448','988db714ba8abb67'],['449','404c30dbba7a5455'],['450','553b815facb3cf69']]],
  ['6F',[['451','0eb259b1af7954c6'],['452','e6128d3e7f89d214'],['453','002f69600e4754b7']]],
  ['7F',[['369'],['370'],['371']]],
 ]],
 ['pokemon-mansion','Pokémon Mansion','Pok%C3%A9mon_Mansion_(Kanto)#Generation_III_2',[jaWiki+'ポケモンやしき_(カントー地方)#第三世代_3',frlgPokearth+'pokemonmansion.shtml'],[
  ['1F',[['335','830e961dd08fe1b9'],['534','72b01eb657a62554']]],
  ['2F',[['216','b02e8cd500a6daa3']]],
  ['3F',[['218','a79f0419d825867a'],['346','a83185e3398a7262']]],
  ['B1F',[['219','d64a9f7dba5b2981'],['347','ccab1f0377f44c3b']]],
 ]],
 ['rocket-hideout','Rocket Hideout','Rocket_Hideout#Generation_III',[jaWiki+'ロケットだんアジト_(タマムシシティ)#第三世代_2',frlgPokearth+'rockethideout.shtml'],[
  ['B1F',[['358'],['359'],['360'],['361'],['362']]],
  ['B2F',[['363']]],
  ['B3F',[['364'],['365']]],
  ['B4F',[['366'],['367'],['368']]],
 ]],
 ['silph-co','Silph Co.','Silph_Co.#Generation_III_2',[jaWiki+'シルフカンパニー#第三世代_3',frlgPokearth+'silphco.shtml'],[
  ['2F',[['373'],['374'],['336'],['337','dab7b7440cc49042']]],
  ['3F',[['375'],['338','66c6a712ce89ba4d']]],
  ['4F',[['376'],['377'],['339','6bc74f835dbfb287']]],
  ['5F',[['378'],['379'],['286','288f5d3ac1745ebb'],['340','57b9b90cdcd5c6cb']]],
  ['6F',[['380'],['381'],['341','3f9c6fd88f966d59']]],
  ['7F',[['383'],['384'],['385'],['342','d57ea86d3d966b9b']]],
  ['8F',[['382'],['386'],['343','e295a54ce2f6390e']]],
  ['9F',[['387'],['388'],['344','30644245b5a4553f']]],
  ['10F',[['389'],['345','d2b59d3b988401f8']]],
  ['11F',[['390'],['391']]],
 ]],
 ['ss-anne','S.S. Anne','S.S._Anne#Generation_III',[
  'https://www.pokepedia.fr/L%27Oc%C3%A9ane#Troisième_génération_2',
  'https://wiki.52poke.com/wiki/圣特安努号#训练家',frlgPokearth+'ssanne.shtml',
  'https://bulbapedia.bulbagarden.net/wiki/Walkthrough:Pok%C3%A9mon_FireRed_and_LeafGreen/Part_6#S.S._Anne',
 ],[
  ['Deck',[['135','365db6055848d4bc'],['134','b13b41cabe5f3e3b']]],
  ['B1F',[['224','df2ae600d571ca57'],['140','de8a22b485fb66f1'],['138','2932fc52c130d178'],['139','8cab7dc7ce0068bd'],['137','b5cc7c64f9ee5130'],['136','b9484429260af569']]],
  ['1F',[['421','110bfe62808461be'],['422','a04ec8ec461fb062'],['126','6f79c0fe079d36a6'],['96','0d02fac6cb9c282c']]],
  ['2F',[['223','08fa11eb4bee14ce'],['482','13e89a39827c35e4'],['127','ce573be90937c0b4'],['483','f7b7cd0d3a205b0a']]],
 ]],
 ['victory-road','Victory Road','Victory_Road_(Kanto)#Generation_III_2',[
  'https://www.pokepedia.fr/Route_Victoire_(Kanto)#Troisième_génération_2',
  'https://wiki.52poke.com/wiki/冠军之路（关都）#训练家',frlgPokearth+'victoryroad.shtml',
  'https://bulbapedia.bulbagarden.net/wiki/Walkthrough:Pok%C3%A9mon_FireRed_and_LeafGreen/Part_16#Victory_Road',
 ],[
  ['1F',[['406'],['396']]],
  ['2F',[['325','c9ec42b7eaa9e019'],['287','f491997d0a10eeb5'],['298','78a84063febdc0ec'],['290','24f327dcb54f5225'],['167']]],
  ['3F',[['393'],['404'],['394'],['403'],['485']]],
 ]],
];
const frlgRocketFloorGate='After using the Silph Scope to identify and defeat the ghost Marowak on 6F.';
const frlgLiftFloorGate='Use the Lift Key to reach B4F, then speak to the guard. Defeat both guards to enter Giovanni’s room.';
const rockTunnelSoutheast='In the southeastern section of B1F, reached from the north entrance of Rock Tunnel.';
const rockTunnelWest='On the west side of 1F, reached by climbing up from the southeastern section of B1F.';
const rockTunnelNorthwest='In the northwestern section of B1F, reached by descending from the west side of 1F.';
const rockTunnelSouth='On the south side of 1F, near the exit toward Lavender Town.';
const frlgInteriorAccess={
 'rock-tunnel':'Flash can illuminate the cave.',
 'silph-co':'Rescue Mr. Fuji in Pokémon Tower to enter Silph Co. This battle is available until you defeat Giovanni on 11F.',
 'ss-anne':'Get the S.S. Ticket from Bill at Sea Cottage on Route 25. Battle while the ship is docked. It departs when you leave normally after receiving HM01 Cut.',
 'victory-road':'Show all eight Kanto Badges on Route 23 to enter Victory Road. Use Strength to move boulders onto switches as you explore.',
};
const silphCardOrWarp='Use the Card Key or a warp panel to reach this trainer.';
const raticateMoves=['Tail Whip','Quick Attack','Hyper Fang','Scary Face'];
const frlgIndoorDetails={
 91:{abilities:['Run Away','Run Away','Inner Focus']},
 96:{abilities:['Poison Point']},
 108:{abilities:['Shield Dust','Shed Skin'],moves:{1:['Harden']}},
 109:{abilities:['Shield Dust','Shed Skin','Shield Dust'],moves:{1:['Harden']}},
 120:{abilities:['Chlorophyll','Chlorophyll']},
 121:{abilities:['Cute Charm']},
 126:{abilities:['Keen Eye','Poison Point']},
 127:{abilities:['Run Away','Static']},
 134:{abilities:['Guts','Shell Armor']},
 135:{abilities:['Guts','Clear Body']},
 136:{abilities:['Shell Armor']},
 137:{abilities:['Swift Swim','Shell Armor','Clear Body']},
 138:{abilities:['Clear Body','Illuminate']},
 139:{abilities:['Swift Swim','Swift Swim','Swift Swim']},
 140:{abilities:['Guts']},
 158:{condition:rockTunnelNorthwest,abilities:['Cute Charm','Keen Eye','Pickup']},
 159:{condition:rockTunnelSoutheast,abilities:['Chlorophyll','Overgrow']},
 164:{alias:'PokéManiac Cooper',condition:rockTunnelNorthwest,abilities:['Oblivious','Oblivious','Oblivious']},
 165:{alias:'PokéManiac Steve',condition:rockTunnelSoutheast,abilities:['Blaze','Rock Head']},
 166:{alias:'PokéManiac Winston',condition:rockTunnelSoutheast,abilities:['Oblivious']},
 167:{alias:'PokéManiac Dawson',condition:'Take the ladder in the northwest corner of 3F to reach Dawson in a separate part of 2F.',abilities:['Blaze','Water Absorb','Own Tempo']},
 168:{alias:'PokéManiac Ashton',condition:'Near the north entrance on Route 10, before the first ladder down to B1F.',abilities:['Rock Head','Oblivious']},
 169:{abilities:['Magnet Pull','Soundproof']},
 170:{condition:'Defeat Miguel in the northwest of B2F to choose the Dome Fossil or Helix Fossil.',abilities:['Stench','Soundproof','Levitate']},
 181:{abilities:['Rock Head','Rock Head','Rock Head']},
 189:{condition:rockTunnelNorthwest,abilities:['Rock Head','Rock Head','Rock Head']},
 190:{condition:rockTunnelSoutheast,abilities:['Rock Head']},
 191:{condition:rockTunnelSoutheast,abilities:['Guts','Rock Head']},
 192:{condition:rockTunnelWest,reward:684,abilities:['Rock Head','Guts','Rock Head','Rock Head']},
 193:{condition:rockTunnelWest,abilities:['Rock Head','Rock Head','Rock Head']},
 194:{condition:rockTunnelWest,abilities:['Rock Head','Rock Head']},
 223:{abilities:['Swift Swim','Clear Body','Swift Swim']},
 224:{abilities:['Clear Body','Illuminate','Shell Armor']},
 286:{abilities:{1:'Soundproof'}},
 287:{abilities:['Insomnia','Insomnia','Synchronize','Synchronize']},
 290:{abilities:['Soundproof']},
 298:{abilities:['Limber','Damp']},
 325:{abilities:['Guts','Guts','Guts']},
 335:{condition:'Drop through the left opening on the south side of 3F to reach Ted on 1F.'},
 336:{condition:silphCardOrWarp+' Speak to Connor to battle.'},
 338:{condition:'Use the Card Key to reach Jose.',abilities:{1:'Levitate'}},
 339:{condition:silphCardOrWarp},
 340:{abilities:{1:'Levitate',2:'Levitate'}},
 341:{abilities:{1:'Levitate',4:'Levitate'}},
 344:{abilities:{1:'Levitate'}},
 345:{abilities:{1:'Levitate'}},
 351:{kind:'Grunt with Rattata and Zubat',abilities:['Run Away','Inner Focus']},
 352:{kind:'Grunt with Sandshrew, Rattata and Zubat',abilities:['Sand Veil','Run Away','Inner Focus']},
 353:{kind:'Grunt with Zubat and Ekans',abilities:['Inner Focus','Intimidate']},
 354:{kind:'Grunt with Rattata and Sandshrew',abilities:['Run Away','Sand Veil']},
 358:{kind:'Grunt with Drowzee'},
 359:{kind:'Grunt with two Raticate',moves:{0:raticateMoves,1:raticateMoves}},
 360:{kind:'Grunt with Grimer'},
 361:{kind:'Grunt with Rattata',moves:{1:['Tackle','Tail Whip','Quick Attack','Hyper Fang'],2:['Tackle','Tail Whip','Quick Attack','Hyper Fang']}},
 362:{kind:'Elevator Shortcut Guard',condition:'Requires the Lift Key. Take the elevator to B1F and defeat the guard to open the shortcut.'},
 364:{kind:'Grunt with Rattata',moves:{1:raticateMoves}},
 365:{kind:'Grunt with two Machop'},
 366:{kind:'Grunt with Sandshrew',condition:frlgLiftFloorGate,moves:{2:['Defense Curl','Sand Attack','Poison Sting','Scratch']}},
 367:{kind:'Grunt with Ekans',condition:frlgLiftFloorGate,moves:{2:['Leer','Poison Sting','Bite','Glare']}},
 368:{kind:'Lift Key Guard',condition:'Defeat this guard to get the Lift Key.'},
 369:{kind:'First Grunt Battle',condition:frlgRocketFloorGate},
 370:{kind:'Second Grunt Battle',condition:frlgRocketFloorGate},
 371:{kind:'Third Grunt Battle',condition:frlgRocketFloorGate,moves:{2:raticateMoves}},
 373:{kind:'Grunt with Cubone',abilities:{1:'Inner Focus'}},
 374:{kind:'Grunt with Golbat',abilities:{0:'Inner Focus',1:'Inner Focus',2:'Inner Focus',4:'Inner Focus'},moves:{3:raticateMoves}},
 375:{kind:'Grunt with two Raticate',abilities:{1:'Insomnia'},moves:{0:raticateMoves,2:raticateMoves}},
 376:{kind:'Grunt with Machop',abilities:{0:'Guts',1:'Insomnia'}},
 377:{kind:'Grunt with Ekans',abilities:{0:'Intimidate',1:'Inner Focus'}},
 378:{kind:'Grunt with Arbok',abilities:{0:'Intimidate'}},
 379:{kind:'Grunt with Hypno',abilities:{0:'Insomnia'}},
 380:{kind:'Rocket Brother',abilities:{0:'Guts',1:'Guts'}},
 381:{kind:'Grunt with two Zubat',abilities:{0:'Inner Focus',1:'Inner Focus',2:'Inner Focus'}},
 382:{kind:'Grunt with Raticate',partyOrder:[0,3,1,2],abilities:{1:'Inner Focus',2:'Intimidate',3:'Levitate'}},
 383:{kind:'Rocket Brother'},
 384:{kind:'Grunt with Sandshrew',condition:silphCardOrWarp,abilities:{0:'Sand Veil',1:'Sand Veil'}},
 385:{kind:'Grunt with Raticate',abilities:{1:'Inner Focus',2:'Inner Focus'},moves:{0:raticateMoves}},
 386:{kind:'Rocket Brother',abilities:{0:'Levitate',1:'Inner Focus',2:'Levitate'}},
 387:{kind:'Grunt with Drowzee',abilities:{0:'Insomnia',2:'Guts'}},
 388:{kind:'Rocket Brother',abilities:{0:'Inner Focus',1:'Insomnia',2:'Insomnia'}},
 389:{kind:'Grunt with Machoke',abilities:{0:'Guts'}},
 390:{kind:'Grunt with three Rattata',partyOrder:[0,2,4,1,3],abilities:{1:'Inner Focus',2:'Intimidate'}},
 391:{kind:'Boardroom Guard',condition:'Defeat Blue on 7F and take the nearby warp panel to the west side of 11F. This grunt guards the boardroom door.',abilities:{1:'Insomnia'}},
 393:{abilities:['Chlorophyll','Sand Veil','Shell Armor','Soundproof','Intimidate']},
 394:{abilities:['Hyper Cutter','Water Absorb','Clear Body','Poison Point','Torrent']},
 396:{abilities:['Run Away','Overgrow','Torrent','Blaze','Blaze']},
 403:{abilities:['Chlorophyll','Chlorophyll','Chlorophyll','Effect Spore','Effect Spore']},
 404:{abilities:['Cute Charm','Cute Charm','Limber','Thick Fat','Natural Cure']},
 406:{abilities:['Limber','Run Away','Run Away','Flash Fire','Flash Fire']},
 421:{abilities:['Intimidate','Intimidate']},
 422:{abilities:['Poison Point','Poison Point']},
 474:{condition:rockTunnelSouth,abilities:['Pickup','Chlorophyll','Keen Eye']},
 475:{condition:rockTunnelSouth,abilities:['Keen Eye','Run Away','Run Away','Chlorophyll']},
 476:{condition:rockTunnelSouth,abilities:['Chlorophyll','Cute Charm']},
 482:{abilities:['Static']},
 483:{abilities:['Intimidate','Run Away']},
 485:{kind:'Double Battle',condition:'Bring at least two Pokémon able to battle.',abilities:['Poison Point','Poison Point']},
};
for(const [key,building,article,sources,floors] of frlgInteriorFloors){
 const publishedSource='https://bulbapedia.bulbagarden.net/wiki/'+article;
 for(const [floor,encounters] of floors)for(const [id,reference] of encounters){
  const area=building+', '+floor;
  const details=frlgIndoorDetails[id];
  const condition=[frlgInteriorAccess[key],details?.condition].filter(Boolean).join(' ');
  for(const game of ['firered','leafgreen']){
   venuesByBattle.set(game+'|archive:firered_leafgreen:'+id,{key,area,encounterLocation:area,publishedSource,sources,verified:true,...details,condition});
   if(reference){
    if(!retiredByReference.has(reference))retiredByReference.set(reference,new Set());
    retiredByReference.get(reference).add(game);
   }
  }
 }
}

const route27='https://bulbapedia.bulbagarden.net/wiki/Kanto_Route_27#Trainers';
const johtoEraKantoIdentities=[
 ['heartgold soulsilver','hiker-tim','kanto-route-9','Kanto Route 9',
  'https://bulbapedia.bulbagarden.net/wiki/Kanto_Route_9#Trainers',['archive:heartgold_soulsilver:234','reference:4c228d72c2998a0f']],
 ['heartgold soulsilver','medium-doris','saffron-city','Saffron Gym',
  'https://bulbapedia.bulbagarden.net/wiki/Saffron_Gym#Trainers',['archive:heartgold_soulsilver:369','reference:519cd1aa9f86b6ea']],
 ['gold silver','ace-trainer-brian','kanto-route-27','Kanto Route 27',route27,
  ['archive:gold_silver:CoolTrainerM 12','reference:94e846688fca87d7'],'Cooltrainer Brian'],
 ['crystal','ace-trainer-brian','kanto-route-27','Kanto Route 27',route27,
  ['archive:crystal:CoolTrainerM 12','reference:df700f645c4986fc'],'Cooltrainer Brian'],
 ['gold silver','ace-trainer-megan','kanto-route-27','Kanto Route 27',route27,
  ['archive:gold_silver:CoolTrainerF 11','reference:fc18dd6f6de92250'],'Cooltrainer Megan'],
 ['crystal','ace-trainer-megan','kanto-route-27','Kanto Route 27',route27,
  ['archive:crystal:CoolTrainerF 11','reference:6772d0f46004a462'],'Cooltrainer Megan'],
 ['heartgold soulsilver','lass-alice','fuchsia-city','Fuchsia Gym',
  'https://bulbapedia.bulbagarden.net/wiki/Fuchsia_Gym#Trainers',['reference:6e62152426fbe02d']],
 ['heartgold soulsilver','guitarist-vincent','vermilion-city','Vermilion Gym',
  'https://bulbapedia.bulbagarden.net/wiki/Vermilion_Gym#Trainers',['reference:d33ae1afeb90116f']],
 ['heartgold soulsilver','black-belt-manford','kanto-route-3','Kanto Route 3',
  'https://bulbapedia.bulbagarden.net/wiki/Kanto_Route_3#Trainers',['reference:5a96320580033468']],
];
for(const [games,lookup,key,area,source,battles,alias] of johtoEraKantoIdentities){
 for(const game of games.split(' '))for(const battle of battles){
  const id=game+'|'+battle;
  const venue=venuesByBattle.get(id)??{key,area,encounterLocation:area,sources:[source],verified:true};
  venuesByBattle.set(id,{...venue,lookup,...(alias?{alias,role:''}:{})});
 }
}
const frontierNamesakesByBattle=new Map([
 ['reference:6e62152426fbe02d',['alice','lass-alice']],
 ['reference:d33ae1afeb90116f',['vincent','guitarist-vincent']],
 ['reference:5a96320580033468',['manford','black-belt-manford']],
]);
export function kantoTrainerKeyForBattle(name,bundle,battle){
 const [short,full]=frontierNamesakesByBattle.get(battle)??[];
 return bundle==='bundle-hgss'&&name===short?full:name;
}

export const kantoTrainerVenue=(game,battle)=>frlgRouteTrainerReview(game,battle)??kantoCoastalTrainerReview(game,battle)??venuesByBattle.get(game+'|'+battle);
