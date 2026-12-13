const wiki='https://bulbapedia.bulbagarden.net/wiki/';
const pokearth='https://www.serebii.net/pokearth/unova/';
const rivalGuide='https://www.serebii.net/black2white2/rival.shtml';
const frenchGuide='https://www.pokepedia.fr/Matis';
const starters=['Snivy','Tepig','Oshawott'];

// Each legacy slot and reference matches the published party for the same starter.
const slots=new Map([
 [1,[[161,162,163],['378a3adc66274e33','fe2e7b5e2b629327','20dbc26bd018cf7a'],'aspertiacity']],
 [2,[[166,167,168],['d3a69b7b15a66043','48892c0df908ed22','aaa0ee675a4dbf34'],'floccesyranch']],
 [3,[[588,589,590],['39c2b292066cd72d','0f7be993cd6defa9','b70757c5bdb27ce1'],'casteliasewers']],
 [5,[[368,369,370],['9705cb5d5fbe89ca','f3557265e4d2a5b0','ce702e986fbe01f5'],'plasmafrigate']],
 [6,[[378,379,380],['3b92083f5d1ee37b','2d0efb2cbb4973bc','c9a17d54afadbe4b'],'undellatown']],
 [7,[[701,702,703],['f4efe9d1fc297c7e','f4740cb6d726b91d','87934a1f53f895e9'],'lacunosatown']],
 [8,[[794,795,796],['69184be4dd4af3fa','3b51435be2f665b3','1a75b3988520d68f'],'plasmafrigate']],
 [9,[[684,685,686],['82c50bf79b3b8600','a114ed715043942c','6e3f46aed2fb495e'],'victoryroad']],
 [10,[[693,694,695],['3267df1c929cdc1b','57fb51441b90e9bb','8da152d40dfbbb44'],'undellatown']],
 [11,[[696,697,698],['294db86579d7ab75','54f29b49dcd51020','d4ced054726c74a3'],'driftveilcity']],
]);
const challengeSlots=new Map([['6:Tepig','black2_white2_challenge:379'],['10:Snivy','black2_white2_challenge:693']]);
export const hughArchiveSlots=[...Array.from(slots.values()).flatMap(([ids])=>ids.map(id=>'black2_white2:'+id)),...challengeSlots.values(),'black2_white2_pwt:56'];
export const hughReferenceSlots=Array.from(slots.values()).flatMap(([,ids])=>ids);

const allyStages=new Set([3,5,7,8]);
const stages=new Map([
 [1,['First Battle','Aspertia City','Battle Hugh at the outlook after receiving your first partner Pokémon from Bianca.']],
 [2,['Second Battle','Floccesy Ranch','Meet Hugh at the ranch to give him the spare Town Map. The battle comes before the search for the missing Herdier.',wiki+'Floccesy_Ranch#Trainers']],
 [3,['Multi Battle Partner','Castelia Sewers','Follow Iris to the sewers and team up with Hugh against two Team Plasma Grunts.',wiki+'Castelia_Sewers#Trainers']],
 [4,['Driftveil Tournament, First Round','Pokémon World Tournament','After beating Clay, enter the first Driftveil Tournament. Hugh is your opening opponent. The tournament awards 1 BP for winning the final.',wiki+'Driftveil_Tournament']],
 [5,['Multi Battle Partner','Plasma Frigate, PWT Harbor','Board the frigate after the first Driftveil Tournament. Hugh joins you against the second pair of Team Plasma Grunts, after Cheren joins you against the first.',wiki+'Plasma_Frigate#Pok%C3%A9mon_World_Tournament']],
 [6,['Story Rival Battle','Undella Town','Hugh challenges you when you reach Undella Town from Reversal Mountain.']],
 [7,['Multi Battle Partner','Lacunosa Town','After hearing the Giant Chasm legend with Bianca and Professor Juniper, meet Hugh west of the Pokémon Center and team up against Zinzolin and a Team Plasma Grunt.',wiki+'Lacunosa_Town#Trainers']],
 [8,['Multi Battle Partner vs. Grunts','Plasma Frigate, Route 21','After beating Marlon, board the frigate with Hugh from Route 21. Team up against the pair of Team Plasma Grunts.',wiki+'Plasma_Frigate#Route_21']],
 [9,['Rival Battle','Victory Road','After defeating Team Plasma, meet Hugh in the tunnel near the Pokémon League end of Victory Road. He gives you TM24 Thunderbolt after the battle.']],
 [10,['Postgame Battle','Undella Town','After entering the Hall of Fame, meet Hugh in Undella Town before he moves to the former Team Plasma safehouse.']],
 [11,['Daily Rematch','Driftveil City','Battle Hugh once per day at the former Team Plasma safehouse after his postgame battle in Undella Town.']],
]);

export function reviewedHughBattles(battle){
 const {order,starter}=battle;
 const [battleKind,encounterLocation,note,areaGuide]=stages.get(order);
 const [ids,references,area]=slots.get(order)??[];
 const starterIndex=starters.indexOf(starter);
 const modeSlot=challengeSlots.get(order+':'+starter);
 const verified={...battle,storyOrder:order,battleKind,encounterLocation,role:'Pokémon Trainer',
  condition:'Player chose '+starter+' • '+note,
  extraSources:[areaGuide,area&&pokearth+area+'.shtml',rivalGuide,frenchGuide].filter(Boolean),
  ...(ids?{battleAliases:['archive:black2_white2:'+ids[starterIndex],'reference:'+references[starterIndex]]}:{}),
  ...(modeSlot?{modeBattleAliases:{challenge:['archive:'+modeSlot]}}:{}),
  ...(allyStages.has(order)?{modeIndependent:true}:{}),
  team:battle.team.map(mon=>mon.name==='Bouffalant'?{...mon,ability:'Reckless'}:mon),
 };
 if(order!==8)return [verified];
 // The same allies participate in two distinct encounters during the Route 21 boarding.
 const {battleAliases:priorAliases,...ally}=verified;
 const zinzolin={...ally,order:12,storyOrder:8.5,battleKind:'Multi Battle Partner vs. Zinzolin',
  encounterLocation:'Plasma Frigate, Route 21, Kyurem’s Room',
  condition:'Player chose '+starter+' • Continue to Kyurem’s room after clearing the frigate’s barriers. Hugh joins you against Zinzolin and a Team Plasma Grunt.'};
 return [verified,zinzolin];
}
