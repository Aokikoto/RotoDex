// The class, route and party in the area tables identify these Pokéarth rows.
// Canonical lookups keep the existing battle IDs and the more detailed archived teams.
const goldReferences=[
 [13,'bird-keeper-perry-johto-games','74658f17cfe4ccfb','3c302b640af076f7'],
 [17,'biker-riley','5465b461c68d0f4b','f8cdcc4ee3f171df'],
 [19,'swimmer-dawn','199874880d3636be','af5b7934d360c139'],
 [19,'swimmer-harold','556020f578a01a1b','6a0f17ee2825cdad'],
 [19,'swimmer-jerome','013e3a3e8bd7d270','3b7e96d12a2ff64c'],
 [19,'swimmer-tucker','80d7ff30e7389b32','958fe93bab41386c'],
 [20,'swimmer-lori','3735a9bf6ef6391c','9b912904eecaaf7c'],
 [20,'swimmer-nicole','e781e76f0f9e5eff','f9fdf2945b2133f3'],
 [21,'swimmer-nikki','3269d5d7e7071f4a','ebcd7badd83d8239'],
 [21,'swimmer-seth','10a0a00f3000d2fd','c86c8730a6995237'],
];
const fireredReferences=[
 [13,'beauty-lola','709dd6f833c302c6'],
 [13,'biker-jared','bfb274d418651c58'],
 [13,'picnicker-alma','808060af2ce1cd3e'],
 [13,'picnicker-valerie','a2ac7e04a77c524f'],
 [14,'biker-gerald','e20bc1fc44cdc068'],
 [14,'biker-isaac','7dc4572d573950cd'],
 [14,'biker-lukas','67a6351b78734160','fd1cb4ff7fe5223c'],
 [14,'biker-malik','30860b27cf301ad3'],
 [15,'beauty-grace','f92fa8a83dc8ea51','fc6f45fc3226e493'],
 [15,'biker-alex','9bc8d660c08bfd9a'],
 [15,'picnicker-celia','713c238ea90f8857'],
 [16,'biker-hideo','127802714a4a7bd8'],
 [16,'biker-lao','698479850e38f1b7'],
 [16,'biker-ruben','5d69bf0ad115a81c','9b9cdf6d727e9a22'],
 [17,'biker-jaxon','1b9bdb0993f52452','63e560dc44ea66ce'],
 [17,'biker-nikolas','27334f7af9076d6c'],
 [17,'biker-william','82e00791e2131be2'],
 [19,'swimmer-m-douglas','a2a812a6cddb35de'],
 [21,'swimmer-m-spencer','71fd7ac021ddfa3d'],
];
const heartgoldReferences=[
 [12,'fisherman-kyle','11c8dc966e6083cf','702111145d51b97f','8946a16b2b9e5578','cd21db12d28c07a0'],
 [12,'fisherman-kyler','b436b377985dac2a','aa09ba7907694e5d','252ab72d54c39f5d','7f1f4982b6596642'],
 [12,'fisherman-martin','e30401d67de0aa12'],
 [13,'camper-clark','b93252d51115688c'],
 [13,'bird-keeper-perry-johto-games','e04177e2aa7695ec'],
 [13,'camper-tanner','1b05905e46f9855a','553867ce2c0c229f','b9accdf5b0236c73','f8434eef4b5a2de4'],
 [13,'picnicker-ginger','0236dfee18f88191'],
 [13,'picnicker-piper','f626b164f7346ab9'],
 [13,'pokefan-alex','e9cf485404239e9b'],
 [13,'pokefan-joshua','4487a063863b505f'],
 [14,'pokefan-carter','1d09994d899bfd75'],
 [14,'pokefan-trevor','83813427d7fcf7d7'],
 [14,'school-kid-connor','dd2f6a9aead5f0ad'],
 [14,'school-kid-travis','8934012008428dbe'],
 [15,'pokefan-boone','4e017bdffa377912'],
 [15,'pokefan-eleanor','7e11763271ce4a66'],
 [15,'school-kid-billy','0fe520999b2936a0','10727ed686d5f9f9','ca7eac85c0c59646','ee7d149261b05946'],
 [15,'school-kid-kipp','407baa33547e7322'],
 [17,'biker-aiden','102ccbef4edf720e','64de4f90596b4aa9','9819883efd9d712b','9984ad61f5c508cc'],
 [17,'biker-dale','77c554f924aa54da'],
 [17,'biker-ernest-route-17','1c61d1429a7371de','bbffa4fddb0d1f9d','d5e71b0df91f87aa','f026c87a78c14284'],
 [17,'biker-jacob','edb95e3b79470dbb'],
 [17,'biker-reese','0f10f7274a737aa1','340d5d4709025116','504a2dc23dea939a','ed960878a6598210'],
 [19,'swimmer-harold','62f4a3751015c0b6'],
 [19,'swimmer-jerome','6d7c7afa8389d3ea'],
 [19,'swimmer-tucker','b7ffc6d13a10f161'],
 [20,'camper-pedro','8ba2459d7a50d95c'],
 [20,'picnicker-adrian','388272e86344d041'],
 [20,'swimmer-lori','0274f590c2725179'],
 [20,'swimmer-mina','0ad4efac8516bfa8'],
 [20,'swimmer-nicole','828d2afdce5ff0ff'],
 [21,'fisherman-arnold','c1559669a499aefb'],
 [21,'fisherman-gideon','eb87f4075ea3726b'],
 [21,'fisherman-liam','8c13104a034f3600'],
 [21,'swimmer-duane','42af08e4dbc5b6ce'],
 [21,'swimmer-esteban','04d472dc2f2a922a'],
 [21,'swimmer-kendra','f4ec19a4ea453ca3'],
 [21,'swimmer-nikki','10802858a9fbd445'],
];

const wiki='https://bulbapedia.bulbagarden.net/wiki/';
const serebii='https://www.serebii.net/heartgoldsoulsilver/';
const areaSource=route=>wiki+'Kanto_Route_'+route+'#Trainers';
const coastalBattles=new Map();
const routeVenue=route=>{
 const area='Kanto Route '+route;
 return {key:'kanto-route-'+route,area,encounterLocation:area,verified:true,sources:[areaSource(route)]};
};
for(const [editions,rows] of [
 ['gold silver crystal',goldReferences],['firered leafgreen',fireredReferences],['heartgold soulsilver',heartgoldReferences],
])for(const game of editions.split(' '))for(const [route,lookup,...ids] of rows){
 for(const id of ids)coastalBattles.set(game+'|reference:'+id,{...routeVenue(route),lookup});
}

// The area tables name the post-Champion parties separately from the initial fights.
for(const [route,first,rematch] of [[14,207,661],[15,273,666],[16,202,675],[17,205,677]]){
 for(const game of ['firered','leafgreen'])for(const [index,id] of [first,rematch].entries()){
  coastalBattles.set(game+'|archive:firered_leafgreen:'+id,{
   ...routeVenue(route),kind:index?'Vs. Seeker Rematch':'First Battle',order:index+1,
   ...(index?{condition:'After becoming Champion',sources:[areaSource(route),wiki+'Rematch#Regular_Trainers']} : {}),
  });
 }
}

const callHours={morning:'04:00–09:59',daytime:'10:00–19:59',night:'00:00–03:59 or 20:00–23:59'};
const phoneStages=['First Battle','First Pokégear Rematch','Second Pokégear Rematch','Third Pokégear Rematch Onward'];
const publishedPhoneMoves={
 561:{0:['Faint Attack','Rock Tomb','Rock Slide','Slam']},
 642:{0:['Trick Room','Psychic','Substitute','Safeguard']},
};
for(const [route,day,period,ids,lookup] of [
 [12,'Wednesday','daytime',[59,661,662,663]], // Kyle
 [12,'Thursday','daytime',[558,664,665,666]], // Kyler
 [13,'Monday','night',[561,658,659,660]], // Tanner
 [15,'Friday','night',[331,640,641,642]], // Billy
 [17,'Sunday','night',[313,628,629,630]], // Reese
 [17,'Monday','morning',[574,631,632,633]], // Aiden
 [17,'Sunday','daytime',[579,634,635,636],'biker-ernest-route-17'],
]){
 const sources=[areaSource(route),serebii+'rematch-'+day.toLowerCase()+'.shtml'];
 for(const game of ['heartgold','soulsilver'])for(const [index,id] of ids.entries()){
  const moves=publishedPhoneMoves[id];
  coastalBattles.set(game+'|archive:heartgold_soulsilver:'+id,{
   ...routeVenue(route),kind:phoneStages[index],order:index+1,moves,lookup,
   sources:moves?[...sources,'https://www.serebii.net/pokearth/kanto/4th/route'+route+'.shtml']:sources,
   ...(index?{callWindow:{day,period,hours:callHours[period]},
    condition:'Requires seven Badges and clearing the Goldenrod Radio Tower. Call from outside this route.'}:{}),
  });
 }
}

const westernAlex={...routeVenue(13),alias:'Pokéfan Alex',kind:'Western Versions Battle',order:1,
 sharedBattle:'pokefan-alex-western',condition:'Western-language versions.'};
const cameron={...routeVenue(20),alias:'Swimmer Cameron',sharedBattle:'swimmer-cameron',
 sources:[areaSource(20),'https://www.pokewiki.de/Route_20_(Kanto)']};
const noriaki={...routeVenue(13),lookup:'bird-keeper-perry-johto-games',sharedBattle:'bird-keeper-perry-johto-games'};
for(const game of ['heartgold','soulsilver'])coastalBattles.set(game+'|archive:heartgold_soulsilver:420',noriaki);
const sharedGoldSilverCrystal=[
 [17,'Biker 7','Biker Riley'],[19,'SwimmerF 12','Swimmer Dawn'],[19,'SwimmerM 1','Swimmer Harold'],
 [19,'SwimmerM 14','Swimmer Jerome'],[19,'SwimmerM 15','Swimmer Tucker'],[20,'SwimmerF 15','Swimmer Lori'],
 [20,'SwimmerF 14','Swimmer Nicole'],[21,'SwimmerF 17','Swimmer Nikki'],[21,'SwimmerM 18','Swimmer Seth'],
];
for(const [game,file] of [['gold','gold_silver'],['silver','gold_silver'],['crystal','crystal']]){
 coastalBattles.set(game+'|archive:'+file+':Bird Keeper 15',noriaki);
 coastalBattles.set(game+'|archive:'+file+':PokefanM 12',westernAlex);
 coastalBattles.set(game+'|archive:'+file+':SwimmerM 17',cameron);
 for(const [route,id,alias] of sharedGoldSilverCrystal){
  coastalBattles.set(game+'|archive:'+file+':'+id,{...routeVenue(route),alias,sharedBattle:'kanto-route-'+route+':'+id});
 }
 // The remakes use Fisherman and School Kid for Naofumi and Kiichi.
 for(const [route,id,lookup,alias] of [
  [12,'Fisher 4','fisherman-kyle','Fisher Kyle'],[15,'Schoolboy 9','school-kid-billy','Schoolboy Billy'],
 ]){
  coastalBattles.set(game+'|archive:'+file+':'+id,{...routeVenue(route),lookup,alias,sharedBattle:lookup});
 }
}

export const kantoCoastalTrainerReview=(game,battle)=>coastalBattles.get(game+'|'+battle);
