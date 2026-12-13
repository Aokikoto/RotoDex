// Kalos location evidence matched by edition, trainer, and complete party.
const venues=[
 ["azure-bay","Azure Bay","https://bulbapedia.bulbagarden.net/wiki/Azure_Bay#Trainers"],
 ["battle-chateau","Battle Chateau","https://bulbapedia.bulbagarden.net/wiki/Battle_Chateau#Trainers"],
 ["connecting-cave","Connecting Cave","https://bulbapedia.bulbagarden.net/wiki/Connecting_Cave#Trainers"],
 ["frost-cavern","Frost Cavern","https://bulbapedia.bulbagarden.net/wiki/Frost_Cavern#Trainers"],
 ["frost-cavern","Frost Cavern, 1F","https://bulbapedia.bulbagarden.net/wiki/Frost_Cavern#Trainers"],
 ["frost-cavern","Frost Cavern, 2F","https://bulbapedia.bulbagarden.net/wiki/Frost_Cavern#Trainers"],
 ["frost-cavern","Frost Cavern, 3F","https://bulbapedia.bulbagarden.net/wiki/Frost_Cavern#Trainers"],
 ["geosenge-town","Geosenge Town","https://bulbapedia.bulbagarden.net/wiki/Geosenge_Town#Trainers"],
 ["glittering-cave","Glittering Cave","https://bulbapedia.bulbagarden.net/wiki/Glittering_Cave#Trainers"],
 ["kalos-power-plant","Kalos Power Plant","https://bulbapedia.bulbagarden.net/wiki/Kalos_Power_Plant#Trainers"],
 ["kalos-route-10","Kalos Route 10","https://bulbapedia.bulbagarden.net/wiki/Kalos_Route_10#Trainers"],
 ["kalos-route-11","Kalos Route 11","https://bulbapedia.bulbagarden.net/wiki/Kalos_Route_11#Trainers"],
 ["kalos-route-12","Kalos Route 12","https://bulbapedia.bulbagarden.net/wiki/Kalos_Route_12#Trainers"],
 ["kalos-route-13","Kalos Route 13","https://bulbapedia.bulbagarden.net/wiki/Kalos_Route_13#Trainers"],
 ["kalos-route-14","Kalos Route 14","https://bulbapedia.bulbagarden.net/wiki/Kalos_Route_14#Trainers"],
 ["kalos-route-15","Kalos Route 15","https://bulbapedia.bulbagarden.net/wiki/Kalos_Route_15#Trainers"],
 ["kalos-route-16","Kalos Route 16","https://bulbapedia.bulbagarden.net/wiki/Kalos_Route_16#Trainers"],
 ["kalos-route-17","Kalos Route 17","https://bulbapedia.bulbagarden.net/wiki/Kalos_Route_17#Trainers"],
 ["kalos-route-18","Kalos Route 18","https://bulbapedia.bulbagarden.net/wiki/Kalos_Route_18#Trainers"],
 ["kalos-route-19","Kalos Route 19","https://bulbapedia.bulbagarden.net/wiki/Kalos_Route_19#Trainers"],
 ["kalos-route-2","Kalos Route 2","https://bulbapedia.bulbagarden.net/wiki/Kalos_Route_2#Trainers"],
 ["kalos-route-20","Kalos Route 20","https://bulbapedia.bulbagarden.net/wiki/Kalos_Route_20#Trainers"],
 ["kalos-route-21","Kalos Route 21","https://bulbapedia.bulbagarden.net/wiki/Kalos_Route_21#Trainers"],
 ["kalos-route-22","Kalos Route 22","https://bulbapedia.bulbagarden.net/wiki/Kalos_Route_22#Trainers"],
 ["kalos-route-3","Kalos Route 3","https://bulbapedia.bulbagarden.net/wiki/Kalos_Route_3#Trainers"],
 ["kalos-route-4","Kalos Route 4","https://bulbapedia.bulbagarden.net/wiki/Kalos_Route_4#Trainers"],
 ["kalos-route-5","Kalos Route 5","https://bulbapedia.bulbagarden.net/wiki/Kalos_Route_5#Trainers"],
 ["kalos-route-6","Kalos Route 6","https://bulbapedia.bulbagarden.net/wiki/Kalos_Route_6#Trainers"],
 ["kalos-route-7","Kalos Route 7","https://bulbapedia.bulbagarden.net/wiki/Kalos_Route_7#Trainers"],
 ["kalos-route-8","Kalos Route 8","https://bulbapedia.bulbagarden.net/wiki/Kalos_Route_8#Trainers"],
 ["kalos-route-9","Kalos Route 9","https://bulbapedia.bulbagarden.net/wiki/Kalos_Route_9#Trainers"],
 ["kiloude-city","Kiloude City","https://bulbapedia.bulbagarden.net/wiki/Kiloude_City#Trainers"],
 ["lost-hotel","Lost Hotel","https://bulbapedia.bulbagarden.net/wiki/Lost_Hotel#Trainers"],
 ["lumiose-city","Lumiose City","https://bulbapedia.bulbagarden.net/wiki/Lumiose_City#Trainers"],
 ["lysandre-cafe","Lysandre Café","https://bulbapedia.bulbagarden.net/wiki/Lysandre_Caf%C3%A9#Trainers"],
 ["lysandre-labs","Lysandre Labs","https://bulbapedia.bulbagarden.net/wiki/Lysandre_Labs#Trainers"],
 ["poke-ball-factory","Poke Ball Factory","https://bulbapedia.bulbagarden.net/wiki/Poke_Ball_Factory#Trainers"],
 ["reflection-cave","Reflection Cave","https://bulbapedia.bulbagarden.net/wiki/Reflection_Cave#Trainers"],
 ["santalune-city","Santalune City","https://bulbapedia.bulbagarden.net/wiki/Santalune_City#Trainers"],
 ["santalune-forest","Santalune Forest","https://bulbapedia.bulbagarden.net/wiki/Santalune_Forest#Trainers"],
 ["team-flare-secret-hq","Team Flare Secret HQ","https://bulbapedia.bulbagarden.net/wiki/Team_Flare_Secret_HQ#Trainers"],
 ["terminus-cave","Terminus Cave, B1F","https://bulbapedia.bulbagarden.net/wiki/Terminus_Cave#Trainers"],
 ["terminus-cave","Terminus Cave, B2F","https://bulbapedia.bulbagarden.net/wiki/Terminus_Cave#Trainers"],
];

const battles=[
 ["x y","1",12,"First Battle",null,null,0,[0,2,1]],
 ["x y","100",29,"First Battle",null,null,0],
 ["x y","101",29,"First Battle",null,null,0],
 ["x y","102",29,"First Battle",null,null,0],
 ["x y","104",29,"First Battle",null,null,0],
 ["x y","107",8,"Battle","Team Flare Grunt",null,0],
 ["x y","108",8,"Battle","Team Flare Grunt",null,0],
 ["x y","109",10,"First Battle","Team Flare Grunt",null,0],
 ["x y","110",8,"Battle","Team Flare Grunt",null,0],
 ["x y","111",8,"Battle","Team Flare Grunt",null,0],
 ["x y","112",10,"First Battle","Team Flare Grunt",null,0],
 ["x y","113",10,"First Battle",null,null,0],
 ["x y","114",11,"Double Battle","Brains & Brawn Frank & Sly",null,0],
 ["x y","115",11,"First Battle",null,null,0],
 ["x y","116",11,"First Battle",null,null,0],
 ["x y","117",29,"Sky Battle",null,null,0],
 ["x y","118",30,"Sky Battle",null,null,0],
 ["x y","119",29,"Sky Battle",null,null,0],
 ["x y","120",11,"Sky Battle",null,null,0],
 ["x y","129",10,"First Battle","Team Flare Grunt",null,0],
 ["x y","140",37,"Double Battle","Honeymooners Yuu & Ami",null,0,[1,0]],
 ["x y","141",37,"Battle",null,null,0],
 ["x y","142",37,"Battle",null,null,0],
 ["x y","143",37,"Battle",null,null,0],
 ["x y","144",37,"Battle",null,null,0],
 ["x y","145",37,"Battle",null,null,0],
 ["x y","148",12,"First Battle",null,null,0],
 ["x y","149",12,"First Battle",null,null,0],
 ["x y","150",12,"First Battle",null,null,0],
 ["x y","151",12,"First Battle",null,null,0],
 ["x y","152",12,"First Battle",null,null,0],
 ["x y","153",37,"Battle",null,null,0,[0,2,1]],
 ["x y","156",14,"Battle",null,null,0],
 ["x y","157",14,"Battle",null,null,0],
 ["x y","158",14,"Battle",null,null,0],
 ["x y","160",14,"Battle",null,null,0,[0,2,1]],
 ["x y","161",14,"Battle",null,null,0],
 ["x y","162",37,"Battle",null,null,0],
 ["x y","163",37,"Battle",null,null,0],
 ["x y","164",26,"First Battle",null,null,0],
 ["x y","165",26,"First Battle",null,null,0],
 ["x y","166",38,"Battle",null,null,0],
 ["x y","176",9,"Battle","Team Flare Grunt",null,0],
 ["x y","177",9,"Battle","Team Flare Grunt",null,0],
 ["x y","178",9,"Battle","Team Flare Grunt",null,0],
 ["x y","179",9,"Battle","Team Flare Grunt",null,0],
 ["x y","180",9,"Battle","Team Flare Grunt",null,0],
 ["x y","181",9,"Battle","Team Flare Grunt",null,0],
 ["x y","182",9,"Battle","Team Flare Grunt",null,0],
 ["x y","183",9,"Battle","Team Flare Grunt",null,0],
 ["x y","189",1,"Chateau Battle","Baron Moray","Rank Baron or Baroness or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","190",1,"Chateau Battle","Viscount Ardmore","Rank Viscount or Viscountess or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","191",1,"Chateau Battle","Earl Glen","Rank Earl or Countess or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","192",1,"Chateau Battle","Marquis Arran","Rank Marquis or Marchioness or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","193",1,"Chateau Battle","Duke Turner","Rank Duke or Duchess or higher. Challenge Writs modify the displayed base levels.",1,[0,2,1]],
 ["x y","194",1,"Chateau Battle","Baron Evran","Rank Baron or Baroness or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","195",1,"Chateau Battle","Baron Marseille","Rank Baron or Baroness or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","196",1,"Chateau Battle","Baron Lyon","Rank Baron or Baroness or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","197",1,"Chateau Battle","Baron Orvault","Rank Baron or Baroness or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","198",1,"Chateau Battle","Baron Herisson","Rank Baron or Baroness or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","199",1,"Chateau Battle","Viscount Gourdon","Rank Viscount or Viscountess or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","20",29,"Sky Battle",null,null,0],
 ["x y","200",1,"Chateau Battle","Viscount Braine","Rank Viscount or Viscountess or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","201",1,"Chateau Battle","Viscount Herault","Rank Viscount or Viscountess or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","202",1,"Chateau Battle","Earl Royan","Rank Earl or Countess or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","203",1,"Chateau Battle","Marquis Caen","Rank Marquis or Marchioness or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","204",1,"Chateau Battle","Duke Lormont","Rank Duke or Duchess or higher. Challenge Writs modify the displayed base levels.",1,[0,2,1]],
 ["x y","205",1,"Chateau Battle","Baron Denis","Rank Baron or Baroness or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","206",1,"Chateau Battle","Viscount Cullinan","Rank Viscount or Viscountess or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","207",1,"Chateau Battle","Viscount Tolkowsky","Rank Viscount or Viscountess or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","208",1,"Chateau Battle","Viscount Orloff","Rank Viscount or Viscountess or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","209",1,"Chateau Battle","Earl Lesotho","Rank Earl or Countess or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","210",1,"Chateau Battle","Earl Gruosi","Rank Earl or Countess or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","211",1,"Chateau Battle","Earl Nassak","Rank Earl or Countess or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","212",1,"Chateau Battle","Earl Sancy","Rank Earl or Countess or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","213",1,"Chateau Battle","Earl Nizam","Rank Earl or Countess or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","214",1,"Chateau Battle","Marquis Grisognono","Rank Marquis or Marchioness or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","215",1,"Chateau Battle","Duke Hennessy","Rank Duke or Duchess or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","216",1,"Chateau Battle","Baroness Maryline","Rank Baron or Baroness or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","217",1,"Chateau Battle","Baroness Estelle","Rank Baron or Baroness or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","218",1,"Chateau Battle","Baroness Maelys","Rank Baron or Baroness or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","219",1,"Chateau Battle","Baroness Cadette","Rank Baron or Baroness or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","220",1,"Chateau Battle","Baroness Francine","Rank Baron or Baroness or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","221",1,"Chateau Battle","Viscountess Danielle","Rank Viscount or Viscountess or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","222",1,"Chateau Battle","Viscountess Anne-Laure","Rank Viscount or Viscountess or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","223",1,"Chateau Battle","Viscountess Beatrice","Rank Viscount or Viscountess or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","224",1,"Chateau Battle","Countess Anita","Rank Earl or Countess or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","225",1,"Chateau Battle","Marchioness Alyssa","Rank Marquis or Marchioness or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","226",1,"Chateau Battle","Duchess Robin","Rank Duke or Duchess or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","227",1,"Chateau Battle","Baroness Renée","Rank Baron or Baroness or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","228",1,"Chateau Battle","Viscountess Ayla","Rank Viscount or Viscountess or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","229",1,"Chateau Battle","Viscountess Mathilde","Rank Viscount or Viscountess or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","230",1,"Chateau Battle","Viscountess Regine","Rank Viscount or Viscountess or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","231",1,"Chateau Battle","Countess Mira","Rank Earl or Countess or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","232",1,"Chateau Battle","Countess Eliane","Rank Earl or Countess or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","233",1,"Chateau Battle","Countess Patricia","Rank Earl or Countess or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","234",1,"Chateau Battle","Countess Edith","Rank Earl or Countess or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","235",1,"Chateau Battle","Countess Adele","Rank Earl or Countess or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","236",1,"Chateau Battle","Marchioness Amandine","Rank Marquis or Marchioness or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","237",1,"Chateau Battle","Duchess Odele","Rank Duke or Duchess or higher. Challenge Writs modify the displayed base levels.",1,[0,2,1]],
 ["x y","238",1,"Chateau Battle","Baroness Camille","Rank Baron or Baroness or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","239",1,"Chateau Battle","Viscountess Julia","Rank Viscount or Viscountess or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","240",1,"Chateau Battle","Countess Ida","Rank Earl or Countess or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","241",1,"Chateau Battle","Marchioness Amelie","Rank Marquis or Marchioness or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","242",1,"Chateau Battle","Duchess Elise","Rank Duke or Duchess or higher. Challenge Writs modify the displayed base levels.",1,[0,2,1]],
 ["x y","244",1,"Chateau Battle","Marchioness Fiona","Rank Marquis or Marchioness or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","246",1,"Chateau Battle","Marchioness Keira","Rank Marquis or Marchioness or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","247",1,"Chateau Battle","Duchess Sabine","Rank Duke or Duchess or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","249",1,"Chateau Battle","Marchioness Yolande","Rank Marquis or Marchioness or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","251",1,"Chateau Battle","Marchioness Meriel","Rank Marquis or Marchioness or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","252",1,"Chateau Battle","Duchess Rosalie","Rank Duke or Duchess or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","253",1,"Chateau Battle","Duchess Ione","Rank Duke or Duchess or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","254",1,"Chateau Battle","Marchioness Viola","Rank Marquis or Marchioness or higher. Challenge Writs modify the displayed base levels. Defeat this trainer in the main story first.",1],
 ["x y","255",1,"Chateau Battle","Marchioness Korrina","Rank Marquis or Marchioness or higher. Challenge Writs modify the displayed base levels. Defeat this trainer in the main story first.",1],
 ["x y","256",1,"Chateau Battle","Marquis Ramos","Rank Marquis or Marchioness or higher. Challenge Writs modify the displayed base levels. Defeat this trainer in the main story first.",1],
 ["x y","257",1,"Chateau Battle","Marquis Clemont","Rank Marquis or Marchioness or higher. Challenge Writs modify the displayed base levels. Defeat this trainer in the main story first.",1],
 ["x y","258",1,"Chateau Battle","Marchioness Valerie","Rank Marquis or Marchioness or higher. Challenge Writs modify the displayed base levels. Defeat this trainer in the main story first.",1],
 ["x y","259",1,"Chateau Battle","Marchioness Olympia","Rank Marquis or Marchioness or higher. Challenge Writs modify the displayed base levels. Defeat this trainer in the main story first.",1],
 ["x y","260",1,"Chateau Battle","Marquis Wulfric","Rank Marquis or Marchioness or higher. Challenge Writs modify the displayed base levels. Defeat this trainer in the main story first.",1],
 ["x y","261",1,"Chateau Battle","Marquis Grant","Rank Marquis or Marchioness or higher. Challenge Writs modify the displayed base levels. Defeat this trainer in the main story first.",1],
 ["x y","262",1,"Postgame Chateau Battle","Marchioness Viola","Rank Duke or Duchess or higher. Challenge Writs modify the displayed base levels. Defeat this trainer in the main story first. The stronger Gym Leader team appears after defeating the Champion.",2],
 ["x y","263",1,"Postgame Chateau Battle","Marchioness Korrina","Rank Duke or Duchess or higher. Challenge Writs modify the displayed base levels. Defeat this trainer in the main story first. The stronger Gym Leader team appears after defeating the Champion.",2],
 ["x y","264",1,"Postgame Chateau Battle","Marquis Ramos","Rank Duke or Duchess or higher. Challenge Writs modify the displayed base levels. Defeat this trainer in the main story first. The stronger Gym Leader team appears after defeating the Champion.",2],
 ["x y","265",1,"Postgame Chateau Battle","Marquis Clemont","Rank Duke or Duchess or higher. Challenge Writs modify the displayed base levels. Defeat this trainer in the main story first. The stronger Gym Leader team appears after defeating the Champion.",2],
 ["x y","266",1,"Postgame Chateau Battle","Marchioness Valerie","Rank Duke or Duchess or higher. Challenge Writs modify the displayed base levels. Defeat this trainer in the main story first. The stronger Gym Leader team appears after defeating the Champion.",2],
 ["x y","267",1,"Postgame Chateau Battle","Marchioness Olympia","Rank Duke or Duchess or higher. Challenge Writs modify the displayed base levels. Defeat this trainer in the main story first. The stronger Gym Leader team appears after defeating the Champion.",2],
 ["x y","268",1,"Postgame Chateau Battle","Marquis Wulfric","Rank Duke or Duchess or higher. Challenge Writs modify the displayed base levels. Defeat this trainer in the main story first. The stronger Gym Leader team appears after defeating the Champion.",2],
 ["x y","27",37,"Battle",null,null,0],
 ["x y","272",1,"Chateau Battle","Duke Wikstrom","Rank Duke or Duchess or higher. Challenge Writs modify the displayed base levels. Defeat this trainer in the main story first.",1,[0,2,1]],
 ["x y","273",1,"Chateau Battle","Duchess Malva","Rank Duke or Duchess or higher. Challenge Writs modify the displayed base levels. Defeat this trainer in the main story first.",3,[0,2,1]],
 ["x y","274",1,"Chateau Battle","Duchess Drasna","Rank Duke or Duchess or higher. Challenge Writs modify the displayed base levels. Defeat this trainer in the main story first.",1],
 ["x y","275",1,"Chateau Battle","Duke Siebold","Rank Duke or Duchess or higher. Challenge Writs modify the displayed base levels. Defeat this trainer in the main story first.",1,[0,2,1]],
 ["x y","278",1,"Chateau Battle","Duchess Nicolette","Rank Duke or Duchess or higher. Challenge Writs modify the displayed base levels.",1],
 ["x y","279",1,"Postgame Chateau Battle","Marquis Grant","Rank Duke or Duchess or higher. Challenge Writs modify the displayed base levels. Defeat this trainer in the main story first. The stronger Gym Leader team appears after defeating the Champion.",2],
 ["x y","3",39,"Battle",null,null,0],
 ["x y","305",36,"Battle","Team Flare Grunt",null,0],
 ["x y","306",36,"Battle","Team Flare Grunt",null,0],
 ["x y","308",13,"Battle","Team Flare Grunt",null,0],
 ["x y","309",35,"Battle","Team Flare Grunt",null,0],
 ["x y","310",35,"Battle","Team Flare Grunt",null,0],
 ["x y","311",35,"Battle","Team Flare Grunt",null,0],
 ["x y","312",35,"Battle","Team Flare Grunt",null,0],
 ["x y","313",7,"Battle","Team Flare Grunt",null,0,[0,2,1]],
 ["x y","315",36,"Battle","Team Flare Grunt",null,0],
 ["x y","316",36,"Battle","Team Flare Grunt",null,0],
 ["x y","317",6,"Battle","Team Flare Grunt",null,0],
 ["x y","318",35,"Battle","Team Flare Grunt",null,0],
 ["x y","319",35,"Battle","Team Flare Grunt",null,0],
 ["x y","320",35,"Battle","Team Flare Grunt",null,0],
 ["x y","326",34,"Battle","Team Flare Grunt",null,0],
 ["x y","352",34,"Battle","Team Flare Grunt",null,0],
 ["x y","353",4,"Battle",null,null,0],
 ["x y","356",22,"Battle",null,null,0],
 ["x y","357",4,"Battle",null,null,0,[0,2,1]],
 ["x y","36",39,"Battle",null,null,0],
 ["x y","360",22,"Battle",null,null,0],
 ["x y","361",19,"Battle",null,null,0],
 ["x y","362",15,"Battle",null,null,0],
 ["x y","363",15,"Battle",null,null,0],
 ["x y","364",16,"Battle",null,null,0],
 ["x y","367",5,"Battle",null,null,0],
 ["x y","368",6,"Battle",null,null,0],
 ["x y","369",18,"Battle",null,null,0],
 ["x y","37",20,"First Battle",null,null,0],
 ["x y","370",42,"Battle",null,null,0],
 ["x y","371",42,"Battle",null,null,0],
 ["x y","372",3,"Battle",null,null,0],
 ["x y","376",41,"Battle",null,null,0],
 ["x y","377",41,"Battle",null,null,0],
 ["x y","378",41,"Battle",null,null,0],
 ["x y","379",5,"Double Battle","Brains & Brawn Eoin & Wolf",null,0],
 ["x y","380",16,"Battle",null,null,0],
 ["x y","381",3,"Battle",null,null,0],
 ["x y","382",18,"Battle",null,null,0],
 ["x y","383",0,"Sky Battle",null,null,0],
 ["x y","384",16,"Sky Battle",null,null,0],
 ["x y","385",3,"Battle",null,null,0],
 ["x y","386",17,"Battle",null,null,0],
 ["x y","387",19,"Battle",null,null,0],
 ["x y","388",32,"Battle",null,null,0],
 ["x y","389",32,"Battle",null,null,0,[0,2,1]],
 ["x y","390",32,"Battle",null,null,0],
 ["x y","391",32,"Battle",null,null,0],
 ["x y","392",32,"Battle",null,null,0],
 ["x y","393",18,"Battle",null,null,0],
 ["x y","394",16,"Battle",null,null,0],
 ["x y","395",16,"Battle",null,null,0],
 ["x y","396",16,"Battle",null,null,0],
 ["x y","397",5,"Battle",null,null,0],
 ["x y","398",6,"Battle",null,null,0],
 ["x y","399",18,"Battle",null,null,0],
 ["x y","400",42,"Battle",null,null,0],
 ["x y","401",42,"Battle",null,null,0],
 ["x y","402",19,"Battle",null,null,0],
 ["x y","403",15,"Double Battle","Mysterious Sisters Rune & Rime",null,0],
 ["x y","404",16,"Double Battle","Mysterious Sisters Achlys & Eos",null,0],
 ["x y","406",22,"Battle",null,null,0],
 ["x y","408",22,"Battle",null,null,0],
 ["x y","409",18,"Battle",null,null,0],
 ["x y","41",26,"First Battle",null,null,0],
 ["x y","410",15,"Battle",null,null,0],
 ["x y","411",16,"Battle",null,null,0],
 ["x y","412",19,"Battle",null,null,0,[0,2,1]],
 ["x y","413",4,"Battle",null,null,0],
 ["x y","414",5,"Battle",null,null,0],
 ["x y","415",6,"Battle",null,null,0],
 ["x y","416",3,"Battle",null,null,0],
 ["x y","419",18,"Battle",null,null,0],
 ["x y","42",26,"First Battle",null,null,0],
 ["x y","420",41,"Battle",null,null,0],
 ["x y","421",41,"Battle",null,null,0],
 ["x y","422",16,"Battle",null,null,0],
 ["x y","423",16,"Battle",null,null,0],
 ["x y","424",22,"Double Battle","Ace Duo Elina & Sean",null,0],
 ["x y","425",42,"Battle",null,null,0],
 ["x y","426",19,"Double Battle",null,null,0],
 ["x y","427",32,"Triple Battle",null,null,0,[1,0]],
 ["x y","428",15,"Battle",null,null,0],
 ["x y","429",15,"Battle","Pokémon Ranger Dean",null,0],
 ["x y","43",27,"Battle",null,null,0],
 ["x y","430",15,"Battle",null,null,0],
 ["x y","431",15,"Battle",null,null,0],
 ["x y","432",19,"Battle",null,null,0],
 ["x y","433",19,"Battle",null,null,0],
 ["x y","434",19,"Battle",null,null,0],
 ["x y","44",27,"First Battle",null,null,0],
 ["x y","45",39,"Battle",null,null,0],
 ["x y","459",25,"First Battle",null,null,0],
 ["x y","46",23,"Battle",null,null,0],
 ["x y","460",25,"First Battle",null,null,0],
 ["x y","47",23,"Battle",null,null,0],
 ["x y","480",29,"Battle",null,null,0],
 ["x y","481",29,"First Battle",null,null,0],
 ["x y","483",0,"Battle",null,null,0],
 ["x y","484",10,"First Battle",null,null,0],
 ["x y","49",24,"First Battle",null,null,0],
 ["x y","50",23,"Battle",null,null,0],
 ["x y","508",35,"Battle",null,null,0],
 ["x y","509",35,"Battle",null,null,0],
 ["x y","510",35,"Battle",null,null,0],
 ["x y","516",35,"Battle","Lumiose Gang Member Eris",null,0],
 ["x y","517",35,"Battle","Lumiose Gang Member Sedna",null,0],
 ["x y","518",35,"Battle","Lumiose Gang Member Nix",null,0],
 ["x y","52",24,"First Battle",null,null,0],
 ["x y","522",0,"Sky Battle",null,null,0],
 ["x y","524",0,"Battle",null,null,0],
 ["x y","53",23,"Battle",null,null,0],
 ["x y","548",16,"Battle","Pokémon Ranger Bjorn",null,0],
 ["x y","549",16,"Battle",null,null,0],
 ["x y","55",24,"First Battle",null,null,0],
 ["x y","550",35,"Battle","Team Flare Grunt",null,0],
 ["x y","554",21,"Double Battle",null,null,0,[1,0]],
 ["x y","555",21,"Battle",null,null,0],
 ["x y","556",21,"Battle",null,null,0],
 ["x y","557",21,"Battle",null,null,0],
 ["x y","558",21,"Battle",null,null,0],
 ["x y","56",25,"First Battle",null,null,0],
 ["x y","563",33,"Battle","Chef Kamaboko",null,0],
 ["x y","564",33,"Battle","Garçon Jacopo",null,0],
 ["x y","565",33,"Battle",null,null,0],
 ["x y","566",33,"Battle","Owner Toro",null,0],
 ["x y","567",33,"Battle",null,null,0],
 ["x y","568",33,"Battle",null,null,0],
 ["x y","569",33,"Battle",null,null,0],
 ["x y","57",24,"First Battle",null,null,0],
 ["x y","570",33,"Battle",null,null,0],
 ["x y","571",33,"Battle",null,null,0],
 ["x y","572",33,"Battle",null,null,0],
 ["x y","574",31,"Battle",null,null,0],
 ["x y","58",25,"First Battle",null,null,0],
 ["x y","59",23,"Battle",null,null,0],
 ["x y","60",26,"First Battle",null,null,0],
 ["x y","603",26,"Battle",null,null,0],
 ["x y","61",23,"Battle",null,null,0],
 ["x y","611",40,"Battle","Team Flare Grunt",null,0],
 ["x y","612",40,"Battle","Team Flare Grunt",null,0],
 ["x y","65",23,"Battle",null,null,0],
 ["x y","66",23,"Battle",null,null,0],
 ["x y","67",25,"First Battle",null,null,0],
 ["x y","68",25,"First Battle",null,null,0],
 ["x y","69",27,"Double Battle",null,null,0],
 ["x y","70",25,"First Battle","Gardener Wheaton",null,0],
 ["x y","71",25,"First Battle","Gardener Fabian",null,0],
 ["x y","72",25,"First Battle","Gardener Grover",null,0],
 ["x y","77",27,"First Battle",null,null,0],
 ["x y","78",27,"First Battle",null,null,0],
 ["x y","79",27,"First Battle",null,null,0,[0,2,1]],
 ["x y","80",27,"First Battle",null,null,0],
 ["x y","81",10,"First Battle",null,null,0,[0,2,1]],
 ["x y","82",10,"First Battle",null,null,0,[0,2,1]],
 ["x y","85",26,"First Battle",null,null,0],
 ["x y","86",27,"First Battle",null,null,0],
 ["x y","87",27,"First Battle",null,null,0],
 ["x y","88",26,"Double Battle",null,null,0,[1,0]],
 ["x y","89",27,"First Battle",null,null,0],
 ["x y","90",28,"First Battle",null,null,0],
 ["x y","91",28,"First Battle",null,null,0],
 ["x y","92",28,"Double Battle",null,null,0],
 ["x y","95",2,"Battle",null,null,0],
 ["x y","96",29,"First Battle",null,null,0],
 ["x y","97",29,"First Battle",null,null,0],
 ["x y","98",0,"Battle",null,null,0],
 ["x y","99",29,"First Battle",null,null,0],
];

const redundantReferences=[
 ["x y","00f1be668ae951e3","02700b1fdbab1e5d","03a179ce08ccf5bb","06de7e67cc79bdc1","1286eda955bc1852","1a6436cf7412c22a","1d841520c4f73245","1daaf890d73db951","1ffc01efc8430a80","240362dfe4f1e271","24346bdbb29144fe","260995fe1069769e","26599403273d8ae4","282d9db0abd9e17c","29ad9d34ffdb66ec","2b9a300142f9b682","2ff247288de93944","334162c004736432","393531b65d2d6f56","3b4807c19fa32bcb","4071426f5d726ae7","40cf8cd68a1c27e9","4345d531342036a9","43aaf11eb030ffb0","446f516e7025b56e","44dccd42e83a06ce","47d48fa50d124e1f","485d1aa8c41f0838","4c7bb55524d12d50","511894c0c57f866d","5153d3cd9e63cbfe","53f66efc43d0beac","55605681f31bc9ac","598703bc8a37ce36","5adfc1e45b0f2b8d","5b5a08ea9cf68f97","5d63f91d6b068c65","620d7d54b950e254","62ae312e8a5ae53f","6c7e160801778810","6ca4fa2a30210287","7108963a2c114de6","789eadcfa53005d9","78c9f64fea825f03","796476985657e544","797c75a39a2c15a5","7a213c27f52288d4","7a39587502c9e84b","7d442f689dde62c3","7df3290f758aca1b","801b59b1ee0a5162","803a2b675118c67c","808e878cd856012e","8137824f6edd1d35","890ee1e94830cb56","9112652b5861d5f6","919f0fd02a0fe65a","93b610d75a8e16a6","9f2d23c3b6abb652","a14e409029177a51","a46f04a3399dd5a8","aad8b298e61d7071","b1ddf1a4d0f0b846","b360c37ab91e05b4","b3ed8ff3b3c63ffa","b73de414626c5d8c","b883ee53d60ec247","ba490c2a13843876","bb112c543163d25c","bc8b98fe511da3be","bc8e3781a300b53b","bd5d49d0cdffe1fe","bdde1055bcb3e5fb","c205889dbf6eac60","c2afe7da662e3585","c544f228cabfa002","c5a72132b1657b42","c66ea2822f21b5f8","c7021072b45e03fa","ca0d004e49d6cdf7","d08d4306c32ff0f4","d5d07ade0900abc6","d64baea98233d8b2","d832964e16045799","dc13874dfd52018b","dd2dd81276667c4b","defaa8ba18b994fb","e136e8e61b33e91b","e143db2304bbf5cd","e1d626db0d4da89b","e20bb7887f4a4cdb","e47814db3a746fc7","e5035a94ebffb051","e9bd8c5e699151a8","ef54d75b3186fd32","f1b64d16ca4acd14","f30de48769b09b77","f7fc7d30c28cc5c9","f8f43685fd701d7f","fd320e731ac5dea9","fec58b41415566d2"],
];

const reviewed=new Map();
for(const [editions,id,venue,kind,alias,condition,order,partyOrder] of battles){
 const [key,area,source]=venues[venue];
 const data={key,area,kind,alias,condition,order,partyOrder,verified:true,sources:[source],encounterLocation:area};
 if(editions==='x y')data.sharedBattle='kalos:'+id;
 for(const game of editions.split(' '))reviewed.set(game+'|'+id,data);
}
const redundant=new Set(redundantReferences.flatMap(([editions,...ids])=>editions.split(' ').flatMap(game=>ids.map(id=>game+'|'+id))));

const wiki='https://bulbapedia.bulbagarden.net/wiki/';
const rivalPartner='Calem or Serena partners with the player.';
function kalosFollowup(id,key,area,kind,alias,order,article,condition=null,partner=null,lookup=null,moves=null){
 const battle={key,area,kind,alias,order,condition,partner,lookup,moves,verified:true,encounterLocation:area,
  sharedBattle:'kalos:'+id,sources:[wiki+article]};
 for(const game of ['x','y'])reviewed.set(game+'|'+id,battle);
}
kalosFollowup(573,'kalos-route-5','Kalos Route 5','First Battle','Pokémon Trainer Tierno',1,'Kalos_Route_5#Trainers');
kalosFollowup(438,'kalos-route-7','Kalos Route 7','Multi Battle with Trevor','Pokémon Trainer Tierno',2,'Kalos_Route_7#Trainers',rivalPartner,['439','Tierno','Trevor']);
kalosFollowup(439,'kalos-route-7','Kalos Route 7','Multi Battle with Tierno','Pokémon Trainer Trevor',1,'Kalos_Route_7#Trainers',rivalPartner,
 ['438','Trevor','Tierno'],null,[['Thunder Shock','Quick Attack'],['Vine Whip','Fairy Wind','Tackle']]);
kalosFollowup(324,'kalos-route-19','Kalos Route 19','Rematch','Pokémon Trainer Tierno',3,'Kalos_Route_19#Trainers');
kalosFollowup(325,'kalos-route-19','Kalos Route 19','Rematch','Pokémon Trainer Trevor',2,'Kalos_Route_19#Trainers');

const factory='Poké Ball Factory';
const labs='Lysandre Labs';
const secret='Team Flare Secret HQ';
kalosFollowup(350,'poke-ball-factory',factory,'Multi Battle with Celosia','Team Flare Bryony',1,'Poke_Ball_Factory#Trainers',rivalPartner,['348','Bryony','Celosia']);
kalosFollowup(348,'poke-ball-factory',factory,'Multi Battle with Bryony','Team Flare Celosia',1,'Poke_Ball_Factory#Trainers',rivalPartner,['350','Celosia','Bryony']);
kalosFollowup(175,'kalos-power-plant','Kalos Power Plant','First Battle','Team Flare Aliana',1,'Kalos_Power_Plant#Trainers');
kalosFollowup(346,'frost-cavern','Frost Cavern, 3F','First Battle','Team Flare Mable',1,'Frost_Cavern#Trainers');
for(const [id,name] of [[344,'Aliana'],[349,'Celosia'],[351,'Bryony'],[347,'Mable']]){
 kalosFollowup(id,'lysandre-labs',labs+', B1F','Rematch','Team Flare '+name,2,'Lysandre_Labs#Trainers');
}
kalosFollowup(345,'lysandre-labs',labs+', B3F','Battle','Team Flare Xerosic',1,'Lysandre_Labs#Trainers');

const admin='Team Flare Admin';
const grunt='Team Flare Grunt';
const adminKey='team-flare-admin';
const gruntKey='team-flare-grunt';
kalosFollowup(174,'kalos-power-plant','Kalos Power Plant','Battle',admin,1,'Kalos_Power_Plant#Trainers',null,null,adminKey);
kalosFollowup(304,'poke-ball-factory',factory,'Battle',admin,2,'Poke_Ball_Factory#Trainers',null,null,adminKey);
for(const [i,[adminId,gruntId]] of [[470,611],[476,612],[472,610]].entries()){
 kalosFollowup(adminId,'team-flare-secret-hq',secret+', Walkway','Multi Battle with a Grunt',admin,i+3,
  'Team_Flare_Secret_HQ#Walkway',rivalPartner,[String(gruntId),admin,grunt],adminKey);
 kalosFollowup(gruntId,'team-flare-secret-hq',secret+', Walkway','Multi Battle with an Admin',grunt,i+3,
  'Team_Flare_Secret_HQ#Walkway',rivalPartner,[String(adminId),grunt,admin],gruntKey);
}
for(const [i,id] of [477,478,473,479].entries()){
 kalosFollowup(id,'team-flare-secret-hq',secret+', Legendary Pokémon Room','Battle',admin,i+6,
  'Team_Flare_Secret_HQ#Legendary_Pokémon_Room',null,null,adminKey);
}
for(const id of [109,112,129])kalosFollowup(id,'kalos-route-10','Kalos Route 10','Battle',grunt,0,'Kalos_Route_10#Trainers',null,null,gruntKey);
kalosFollowup(114,'kalos-route-11','Kalos Route 11','Double Battle','Brains & Brawn Frank & Sly',1,'Kalos_Route_11#Trainers');
for(const [route,trainers] of [
 [14,[[158,'Pokémon Ranger Melina'],[161,'Pokémon Ranger Nash'],[160,'Pokémon Ranger Reed'],[156,'Fairy Tale Girl Imogen']]],
 [15,[[430,'Pokémon Ranger Silas'],[431,'Pokémon Ranger Keith'],[428,'Pokémon Ranger Pedro'],[410,'Fairy Tale Girl Mahalyn']]],
 [16,[[549,'Pokémon Ranger Lee'],[411,'Fairy Tale Girl Alice']]],
 [19,[[412,'Fairy Tale Girl Lovelyn'],[433,'Pokémon Ranger Clementine'],[434,'Pokémon Ranger Ambre'],[432,'Pokémon Ranger Shinobu']]],
 [20,[[557,'Fairy Tale Girl Wynne']]],
 [21,[[408,'Veteran Trisha'],[406,'Veteran Louis']]],
])for(const [id,title] of trainers){
 kalosFollowup(id,'kalos-route-'+route,'Kalos Route '+route,'Battle',title,0,'Kalos_Route_'+route+'#Trainers');
}
kalosFollowup(427,'lost-hotel','Lost Hotel','Triple Battle','Punk Couple Zoya & Asa',1,'Lost_Hotel#Trainers');

function kalosPublishedDetails(id,details,source,corroboration){
 for(const game of ['x','y']){
  const key=game+'|'+id;
  reviewed.set(key,{...reviewed.get(key),...details,verified:true,publishedSource:wiki+source,sources:corroboration});
 }
}

kalosPublishedDetails(92,{
 key:'kalos-route-7',area:'Kalos Route 7',kind:'Double Battle',alias:'Artist Family Mona & Paolo',lookup:'mona-paolo',
 sharedBattle:'kalos:92',reward:1792,
 moves:[['Helping Hand','Metal Claw','Gust','Clear Smog'],['Helping Hand','Pursuit','Confusion','Twister']],
},'Kalos_Route_7#Trainers',['https://www.serebii.net/pokearth/kalos/route7.shtml#trainers']);

kalosPublishedDetails(482,{
 key:'azure-bay',area:'Azure Bay',encounterLocation:'Azure Bay',kind:'Battle',
 alias:'Swimmer ♂ Kieran',lookup:'swimmer-m-kieran',sharedBattle:'kalos:482',reward:432,
 abilities:['Sniper','Poison Point','Oblivious'],
 moves:[['Aurora Beam','Bubble Beam','Focus Energy','Water Pulse'],['Acid','Camouflage','Poison Tail','Water Pulse'],
  ['Astonish','Water Pulse','Mist','Rest']],
},'Azure_Bay#Trainers',['https://www.serebii.net/pokearth/kalos/azurebay.shtml',
 'https://wiki.52poke.com/wiki/蔚藍灣#训练家','https://www.pokepedia.fr/Baie_Azur#Dresseurs']);

const skyRequirement='An optional Sky Battle. Bring a Pokémon eligible for Sky Battles.';
for(const [id,route,reward,abilities] of [
 [380,16,3900,['Levitate','Levitate','Flame Body']],
 [382,18,5000,['Speed Boost','Unburden','Levitate']],
]){
 kalosPublishedDetails(id,{kind:'Sky Battle',condition:skyRequirement,reward,abilities},
  'Kalos_Route_'+route+'#Trainers',[
   'https://wiki.52poke.com/wiki/'+(route===16?'１６':'１８')+'号道路（卡洛斯）#训练家',
   'https://www.pokepedia.fr/Route_'+route+'_(Kalos)',wiki+'Sky_Battle',
  ]);
}

for(const [id,ability] of [[326,'Shed Skin'],[352,'Unburden']]){
 kalosPublishedDetails(id,{
  kind:'Café Guard Battle',showTeamInChoice:true,reward:1840,abilities:[ability],
  condition:'After earning the Psychic Badge, battle the disguised Grunts inside Lysandre Café to learn the password for the bookcase entrance.',
 },'Lysandre_Caf%C3%A9#Trainers',[
  'https://wiki.52poke.com/wiki/弗拉达利咖啡店#訓練家','https://www.pokepedia.fr/Caf%C3%A9_Lysandre',
 ]);
}
kalosPublishedDetails(311,{area:'Lysandre Labs, B1F',encounterLocation:'Lysandre Labs, B1F',reward:1840,abilities:['Inner Focus']},
 'Lysandre_Labs#B1',['https://wiki.52poke.com/wiki/弗拉达利研究所#訓練家','https://www.pokepedia.fr/Labos_Lysandre']);

const gymTrainerGroups=[
 ["Santalune","白檀道馆","Arène_de_Neuvartault","Follow the web paths inside the Gym.",[
  [39,"Youngster David","youngster-david",240,null,[["Swarm",["Tackle","Supersonic","Comet Punch"]]]],
  [40,"Youngster Zachary","youngster-zachary",240,null,[["Shed Skin",["Harden","Tackle"]]]],
  [48,"Lass Charlotte","lass-charlotte",216,null,[["Shed Skin",["Harden","Poison Sting"]],["Honey Gather",["Gust"]]]],
 ]],
 ["Cyllage","遥香道馆","Arène_de_Relifac-le-Haut","Climb the rock walls inside the Gym.",[
  [64,"Rising Star Didier","rising-star-didier",1380,null,[["Sturdy",["Rock Blast","Feint Attack"]],["Swift Swim",["Yawn","Rock Tomb","Water Gun"]]]],
  [63,"Rising Star Manon","rising-star-manon",1320,null,[["Levitate",["Psywave","Rock Throw","Fire Spin"]],["Levitate",["Psywave","Rock Throw","Hypnosis"]]]],
  [106,"Hiker Craig","hiker-craig",1344,null,[["Sturdy",["Smack Down","Mud-Slap","Headbutt"]]]],
  [105,"Hiker Bernard","hiker-bernard",1176,null,[["Lightning Rod",["Rock Tomb","Stomp"]],["Sturdy",["Thunder Wave","Rock Throw","Tackle"]],["Rock Head",["Rock Throw","Tackle","Bind"]]]],
 ]],
 ["Shalour","娑罗道馆","Arène_de_Yantreizh","Defeat the four Roller Skaters to complete the rail leading to Korrina.",[
  [83,"Roller Skater Shun","roller-skater-shun",864,null,[["Mold Breaker",["Comet Punch","Slash","Circle Throw","Vital Throw"]],["Inner Focus",["Seismic Toss","Vital Throw","Revenge","Storm Throw"]],["Guts",["Low Sweep","Foresight","Seismic Toss","Revenge"]]]],
  [147,"Roller Skater Dash","roller-skater-dash",960,null,[["Swarm",["Chip Away","Counter","Brick Break","Take Down"]]]],
  [84,"Roller Skater Rolanda","roller-skater-rolanda",928,null,[["Inner Focus",["Double Kick","Low Sweep","Counter","Karate Chop"]],["Guts",["Whirlwind","Knock Off","Smelling Salts","Belly Drum"]]]],
  [146,"Roller Skater Kate","roller-skater-kate",896,null,[["Pure Power",["Hidden Power","Mind Reader","Feint","Calm Mind"]],["Regenerator",["Fake Out","Double Slap","Swift","Calm Mind"]]]],
 ]],
 ["Coumarine","比翼道馆","Arène_de_Port_Tempères","Climb and swing on the vines inside the Gym.",[
  [123,"Pokémon Ranger Chaise","pokemon-ranger-chaise",2560,null,[["Gluttony",["Leer","Lick","Fury Swipes","Seed Bomb"]]]],
  [124,"Pokémon Ranger Maurice","pokemon-ranger-maurice",2320,null,[["Iron Barbs",["Metal Claw","Pin Missile","Gyro Ball","Iron Defense"]],["Swift Swim",["Fake Out","Fury Swipes","Water Sport","Bubble Beam"]],["Levitate",["Vine Whip","Sweet Scent","Ingrain","Feint Attack"]]]],
  [121,"Pokémon Ranger Brooke","pokemon-ranger-brooke",2400,null,[["Poison Point",["Magical Leaf","Grass Whistle","Giga Drain","Toxic Spikes"]],["Anticipation",["Hidden Power","Confusion","Razor Leaf","Growth"]]]],
  [122,"Pokémon Ranger Twiggy","pokemon-ranger-twiggy",2480,null,[["Chlorophyll",["Stun Spore","Sleep Powder","Mega Drain","Lucky Chant"]],["Chlorophyll",["Confusion","Stomp","Psyshock","Egg Bomb"]]]],
 ]],
 ["Lumiose","密阿雷道馆","Arène_d%27Illumis","Restore power at the Kalos Power Plant. Choose an elevator during Bonnie’s quiz to battle its guard. Guards you skipped become unavailable when you advance.",[
  [461,"Schoolboy Arno","schoolboy-arno",1088,"2F",[["Run Away",["Swift","Electro Ball","Sweet Kiss","Thunder Wave"]]]],
  [462,"Schoolboy Sherlock","schoolboy-sherlock",1088,"2F",[["Limber",["Camouflage","Mud Bomb","Discharge","Endure"]]]],
  [463,"Schoolboy Finnian","schoolboy-finnian",1088,"2F",[["Pickup",["Volt Switch","Rest","Snore","Charge Beam"]]]],
  [464,"Rising Star Estel","rising-star-estel",2100,"3F",[["Static",["Thunder Shock","Tail Whip","Quick Attack","Thunderbolt"]]]],
  [465,"Rising Star Nelly","rising-star-nelly",2100,"3F",[["Magnet Pull",["Spark","Mirror Shot","Metal Sound","Electro Ball"]]]],
  [466,"Rising Star Helene","rising-star-helene",2100,"3F",[["Lightning Rod",["Quick Attack","Spark","Odor Sleuth","Bite"]]]],
  [28,"Ace Trainer Mathis","ace-trainer-mathis",3600,"4F",[["Illuminate",["Swallow","Spit Up","Electro Ball","Bubble Beam"]]]],
  [29,"Ace Trainer Maxim","ace-trainer-maxim",3600,"4F",[["Static",["Charge Beam","Light Screen","Electro Ball","Self-Destruct"]]]],
  [30,"Ace Trainer Rico","ace-trainer-rico",3600,"4F",[["Static",["Electro Ball","Confuse Ray","Thunder Punch","Power Gem"]]]],
  [467,"Poké Fan Abigail","poke-fan-abigail",2720,"5F",[["Minus",["Charm","Copycat","Electro Ball","Swift"]]]],
  [468,"Poké Fan Lydie","poke-fan-lydie",2720,"5F",[["Plus",["Play Nice","Copycat","Electro Ball","Swift"]]]],
  [469,"Poké Fan Tara","poke-fan-tara",2720,"5F",[["Static",["Nuzzle","Slam","Thunderbolt","Feint"]]]],
 ]],
 ["Laverre","香薰道馆","Arène_de_Romant-sous-Bois","Use the Gym’s warp panels to reach this room.",[
  [245,"Furisode Girl Kali","furisode-girl-kali",2736,"Middle room",[["Cheek Pouch",["Volt Switch","Rest","Snore","Charge Beam"]],["Huge Power",["Aqua Tail","Double-Edge","Aqua Ring","Rain Dance"]]]],
  [250,"Furisode Girl Linnea","furisode-girl-linnea",2880,"Bottom right room",[["Healer",["Attract","Moonblast","Charm","Flail"]]]],
  [248,"Furisode Girl Blossom","furisode-girl-blossom",2664,"Left room",[["Prankster",["Foul Play","Torment","Mirror Shot","Imprison"]],["Synchronize",["Magical Leaf","Heal Pulse","Calm Mind","Psychic"]],["Quick Feet",["Lick","Headbutt","Roar","Rage"]]]],
  [243,"Furisode Girl Katherine","furisode-girl-katherine",2880,"Top right room",[["Sweet Veil",["Endeavor","Aromatherapy","Draining Kiss","Energy Ball"]]]],
 ]],
 ["Anistar","百刻道馆","Arène_de_Flusselles","Follow the suspended paths inside the Gym.",[
  [170,"Psychic Paschal","psychic-paschal",2576,null,[["Chlorophyll",["Stomp","Psyshock","Egg Bomb","Wood Hammer"]]]],
  [171,"Psychic Harry","psychic-harry",2576,null,[["Pure Power",["Force Palm","High Jump Kick","Psych Up","Acupressure"]]]],
  [172,"Psychic Arthur","psychic-arthur",2576,null,[["Magic Guard",["Pain Split","Psychic","Dizzy Punch","Skill Swap"]]]],
  [366,"Hex Maniac Arachna","hex-maniac-arachna",1472,null,[["Oblivious",["Fake Tears","Wake-Up Slap","Avalanche","Body Slam"]]]],
  [365,"Hex Maniac Melanie","hex-maniac-melanie",1472,null,[["Trace",["Heal Pulse","Calm Mind","Psychic","Imprison"]]]],
 ]],
 ["Snowbelle","映雪道馆","Arène_d%27Auffrac-les-Congères","Talk to Wulfric in Pokémon Village to reopen the Gym. Rotate the platforms to reach the trainers.",[
  [169,"Ace Trainer Imelda","ace-trainer-imelda",5500,null,[["Inner Focus",["Slash","Snatch","Punishment","Ice Shard"]],["Shell Armor",["Aurora Beam","Spike Cannon","Spikes","Icicle Crash"]]]],
  [32,"Ace Trainer Viktor","ace-trainer-viktor",5500,null,[["Hustle",["Present"]],["Snow Cloak",["Mist","Thrash","Earthquake","Blizzard"]]]],
  [168,"Ace Trainer Shannon","ace-trainer-shannon",5400,null,[["Levitate",["Slash","Confuse Ray","Recover","Freeze-Dry"]],["Oblivious",["Mist","Thrash","Earthquake","Blizzard"]],["Oblivious",["Wake-Up Slap","Avalanche","Body Slam","Wring Out"]]]],
  [31,"Ace Trainer Theo","ace-trainer-theo",5500,null,[["Snow Cloak",["Icicle Crash","Rest","Blizzard","Hail"]],["Ice Body",["Acid Armor","Ice Beam","Hail","Mirror Coat"]]]],
 ]],
];
for(const [city,chinese,french,condition,trainers] of gymTrainerGroups){
 const gym=city+' Gym';
 for(const [id,alias,lookup,reward,room,party] of trainers){
  const area=room?gym+', '+room:gym;
  kalosPublishedDetails(id,{
   key:city.toLowerCase()+'-gym',alias,lookup,area,encounterLocation:area,kind:'Gym Trainer Battle',condition,reward,
   sharedBattle:'kalos:'+id,abilities:party.map(([ability])=>ability),moves:party.map(([,moves])=>moves),
   ...(id===121?{partyNames:{1:'Wormadam (Plant)'}}:{}),
   ...(id===124?{partyOrder:[0,2,1]}:{}),
  },city+'_Gym'+(city==='Lumiose'?'#'+room:'#Trainers'),[
   'https://wiki.52poke.com/wiki/'+chinese,'https://www.pokepedia.fr/'+french,
  ]);
 }
}

kalosPublishedDetails(506,{
 key:'looker-bureau',area:'Looker Bureau',encounterLocation:'Looker Bureau',alias:'Butler Chalmers',lookup:'butler-chalmers',
 kind:'Looker Case Battle',condition:'At the start of Chapter 5 of the postgame Looker investigation, accept Chalmers’s challenge at the Bureau.',
 reward:4960,sharedBattle:'kalos:506',abilities:['Keen Eye'],moves:[['Crush Claw','Sky Drop','Superpower','Whirlwind']],
},'Chalmers#Pokémon',[wiki+'Looker_Bureau#Trainers','https://www.pokepedia.fr/Agence_Beladonis']);

const lookerGuide='https://www.serebii.net/xy/looker.shtml';
const lumioseRoster='https://wiki.52poke.com/wiki/密阿雷市';
const backAlleys='During Chapter 2, “In the Back Alleys”, follow Looker’s request to investigate the children in the South Boulevard alleys.';
for(const [id,title,lookup,reward,abilities,moves,partyOrder] of [
 [496,'Preschooler Natalie','preschooler-natalie',848,['Oblivious','Sturdy'],[
  ['Earthquake','Flail','Blizzard','Amnesia'],['Rock Slide','Counter','Sucker Punch','Double-Edge'],
 ]],
 [497,'Preschooler Lily','preschooler-lily',880,['Competitive'],[['Defense Curl','Pound','Sweet Kiss','Copycat']]],
 [498,'Schoolgirl Callie','schoolgirl-callie',1696,['Flash Fire','Chlorophyll','Shell Armor'],[
  ['Fury Attack','Fire Blast','Bounce','Flare Blitz'],['X-Scissor','Entrainment','Swords Dance','Leaf Storm'],['Protect','Guillotine','Slam','Brine'],
 ],[0,2,1]],
 [499,'Schoolboy Macon','schoolboy-macon',1792,['Pressure'],[['Sucker Punch','Nasty Plot','Memento','Dark Pulse']]],
]){
 kalosPublishedDetails(id,{
  key:'south-boulevard',area:'South Boulevard, back alleys',alias:title,lookup,condition:backAlleys,reward,abilities,moves,
  kind:'Looker Case Battle',partyOrder,sharedBattle:'kalos:'+id,alternateLocations:['South Boulevard'],
 },'South_Boulevard#Trainers',[lookerGuide,lumioseRoster]);
}
kalosPublishedDetails(507,{
 key:'hotel-richissime',area:'Hotel Richissime',kind:'Looker Case Battle',alias:'Pokémon Trainer Malva',lookup:'malva',order:2,
 condition:'During Chapter 5 of the Looker cases, follow Emma’s message and meet Malva at the hotel.',
 reward:12600,sharedBattle:'kalos:507',abilities:['Rivalry'],
 moves:[['Hyper Voice','Flamethrower','Wild Charge','Noble Roar']],
},'Malva#Hotel_Richissime',[lookerGuide,wiki+'Hotel_Richissime#Trainers']);

const gangLookups=new Map();
for(const [id,earlierId,name,reward,moves,firstReward,firstAbilities,firstMoves] of [
 [516,500,'eris',4800,[['Entrainment','Parting Shot','Sky Uppercut','Hammer Arm'],['Megahorn','Reversal','Thrash','Swords Dance']],
  4480,['Iron Fist','Reckless'],[['Crunch','Parting Shot','Entrainment','Sky Uppercut'],['Megahorn','Reversal','Swords Dance','Thrash']]],
 [517,501,'sedna',4960,[['Dark Pulse','Embargo','Bone Rush','Whirlwind']],
  4640,['Big Pecks'],[['Dark Pulse','Embargo','Bone Rush','Whirlwind']]],
 [518,502,'nix',4880,[['Night Slash','Dragon Tail','Rock Climb','Superpower'],['Foul Play','Sandstorm','Earthquake','Outrage']],
  4480,['Rough Skin','Intimidate'],[['Night Slash','Dragon Tail','Rock Climb','Superpower'],['Scary Face','Foul Play','Sandstorm','Earthquake']]],
]){
 const lookup='lumiose-gang-member-'+name;
 gangLookups.set(String(id),lookup);
 gangLookups.set(String(earlierId),lookup);
 kalosPublishedDetails(earlierId,{
  key:'lumiose-station',area:'Lumiose Station, North Boulevard',kind:'First Looker Case Battle',
  alias:'Lumiose Gang Member '+name[0].toUpperCase()+name.slice(1),lookup,order:1,
  condition:'During Chapter 3, “Detective, Tourist, Gang”, speak to Looker and Emma about the tourist’s missing Pokémon, then visit the station.',
  reward:firstReward,abilities:firstAbilities,moves:firstMoves,sharedBattle:'kalos:'+earlierId,
  alternateLocations:['North Boulevard','Lumiose Station'],
 },'North_Boulevard#Trainers',[lookerGuide,lumioseRoster]);
 kalosPublishedDetails(id,{
  area:'Lysandre Labs, Hidden Floor',encounterLocation:'Lysandre Labs, Hidden Floor',
  kind:'Looker Case Rematch',reward,moves,order:2,sharedBattle:'kalos:'+id,
  condition:'During Chapter 5 of the Looker cases, Malva unlocks the Hidden Floor on the B1 elevator.',
 },'Lysandre_Labs#Hidden_Floor',[
  'https://wiki.52poke.com/wiki/弗拉达利研究所#訓練家',wiki+'Looker_Bureau',
 ]);
}

// These references share their venue and party with a class-qualified Kalos lookup.
const namedReferenceLookups=new Map([
 ["240c7351ca2e5e61","swimmer-m-kieran"],
 ["10bc041ec53158de","youngster-aidan"],
 ["eea4b28abe42812a","ace-trainer-emil"],
 ["255d14c77947fd57","youngster-anthony"],
 ["74b2b77ec9c68585","youngster-jacob"],
 ["6a3a689123c4ced1","lass-anna"],
 ["40162de259f430ad","schoolgirl-bridget"],
 ["83c3057f36293d89","preschooler-adrian"],
 ["f1864e9543e3838e","artist-georgia"],
 ["9c581923132b9842","pokemon-breeder-mercy"],
 ["e47619e34ea9b429","fisherman-ewan"],
 ["f48cf24a106f1854","psychic-emanuel"],
 ["1044b2f263c533e7","sky-trainer-yvette"],
 ["20ba7b8f38001219","pokemon-breeder-foster"],
 ["72780936de9b553e","ace-trainer-robbie"],
 ["b7fe1d83ea51e3a4","ace-trainer-mireille"],
 ["cccb9e0161d69aba","ace-trainer-neil"],
 ["1902820b5777a530","ace-trainer-evan"],
 ["92162e333e90b492","hex-maniac-luna"],
 ["0a8f585f1be01f86","hex-maniac-carrie"],
 ["e0462a47cd463081","black-belt-alonzo"],
 ["3973ce9d120fe6e8","black-belt-gunnar"],
 ["5abf0bddc7afcb70","worker-dimitri"],
 ["3d0da7dea2bff001","sky-trainer-clara"],
 ["57fba8dd23b4b88e","punk-girl-jeanne"],
 ["685fe621d7b7d011","punk-guy-sid"],
 ["ec32e9c918eed6c1","punk-girl-cecile"],
 ["e6ac57230da1cab5","youngster-jayden"],
 ["d54475f764d2eec7","lass-sara"],
 ["3b16f52e02b122c5","hiker-alain"],
 ["1463b7b821332efa","hiker-brent"],
 ["2382f2ad2efb9fab","hiker-ross"],
 ["859e70fc0dd08f76","hiker-aaron"],
 ["0de69e0c80f757a6","roller-skater-roland"],
 ["bac7c1f5ae5539cd","psychic-robert"],
 ["2f5732732341fa41","scientist-sonia"],
 ["83cb29eda3ebf173","black-belt-markus"],
 ["03759768d43f812a","artist-vincent"],
 ["8f53dcd4bb6734b6","poke-fan-corey"],
 ["1d3be4f6d84a1e31","ace-trainer-anton"],
 ["2752fb40102e32a3","rising-star-tyson"],
]);

for(const game of ['x','y'])for(const id of ['c814da7da7a0f1ad','78c04de3a10f3450','d0e715858b2560b0','b3c674510760d9a4',
 '2a2176f96d7d6bbf','7428833a4ed926f6','2d2250d7b2a8206d','3d5042a735bb0b49',
 '3c10f2912967b713','b30f67dbc80a6fee','170cf9bcf884effd','ec8ed221acc7c49a',
 '3f47feabf66443a1','fe929f1c2567ea71','e8d9b5e316204ae4']){
 redundant.add(game+'|'+id);
}
// Three extra Admin slots and a second Scrafty slot have no independent encounter.
// The second identical Golbat slot has only one published B1 encounter.
// The four alternate Chatelaine parties are absent from the published Maison courses.
const unsupported=new Set(['471','474','475','552','553','559','560','561','562']);
const isKalos=game=>game==='x'||game==='y';
export const excludedKalosArchive=(game,id)=>isKalos(game)&&unsupported.has(id);
export const kalosArchiveLookup=(game,id,role)=>isKalos(game)?
 gangLookups.get(id)??(role===grunt?gruntKey:null):null;
export const kalosReferenceLookup=(game,id)=>isKalos(game)?namedReferenceLookups.get(id):undefined;
export const kalosTrainerReview=(game,id)=>reviewed.get(game+'|'+id);
export const retiredKalosReference=(game,id)=>redundant.has(game+'|'+id);
