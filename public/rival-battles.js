// Selected independently structured game facts. Each starter alternative is a separate battle record.
// Sources identify the specific game's battle tables; this is not a complete rival archive.
const bulb='https://bulbapedia.bulbagarden.net/wiki/';
const ids={"Wingull":278,"Lombre":271,"Slugma":218,"Combusken":256,"Marshtomp":259,"Grovyle":253,"Starly":396,"Purrloin":509,"Pidove":519,"Timburr":532,"Tympole":535,"Eevee":133,"Pikachu":25,"Wooloo":831,"Bulbasaur":1,"Charmander":4,"Squirtle":7,"Chikorita":152,"Cyndaquil":155,"Totodile":158,"Treecko":252,"Torchic":255,"Mudkip":258,"Turtwig":387,"Chimchar":390,"Piplup":393,"Snivy":495,"Tepig":498,"Oshawott":501,"Rowlet":722,"Litten":725,"Popplio":728,"Grookey":810,"Scorbunny":813,"Sobble":816,"Sprigatito":906,"Fuecoco":909,"Quaxly":912};
const m=(name,level,ability,moves)=>({name,id:ids[name],level,...(ability?{ability}:{}),...(moves?{moves:moves.split('|').map(name=>({name}))}:{})});
const records=[];
const add=(games,location,area,name,order,reward,source,team,starter=null,condition=null)=>{
 records.push({games:games.split(' '),location,area,name,order,reward,source:bulb+source,team,starter,condition:[starter?'Player chose '+starter:null,condition].filter(Boolean).join(' • ')||null,kind:'rival'});
};
const strong=(starters)=>starters.map((s,i)=>[s,starters[(i+1)%3]]);
const weak=(starters)=>starters.map((s,i)=>[s,starters[(i+2)%3]]);
const abilities={Bulbasaur:'Overgrow',Charmander:'Blaze',Squirtle:'Torrent',Chikorita:'Overgrow',Cyndaquil:'Blaze',Totodile:'Torrent',Treecko:'Overgrow',Torchic:'Blaze',Mudkip:'Torrent',Turtwig:'Overgrow',Chimchar:'Blaze',Piplup:'Torrent',Snivy:'Overgrow',Tepig:'Blaze',Oshawott:'Torrent',Rowlet:'Overgrow',Litten:'Blaze',Popplio:'Torrent',Grookey:'Overgrow',Scorbunny:'Blaze',Sobble:'Torrent',Sprigatito:'Overgrow',Fuecoco:'Blaze',Quaxly:'Torrent'};
const starter=(name,level,modern=true)=>m(name,level,modern?abilities[name]:null);
for(const [player,opponent] of strong(['Bulbasaur','Charmander','Squirtle'])){
 add('red blue red-japan green-japan blue-japan','pallet-town','Professor Oak’s Laboratory','Blue',1,175,'Blue_(game)/Red,_Green,_and_Blue',[starter(opponent,5,false)],player);
 add('firered leafgreen','pallet-town','Professor Oak’s Laboratory','Blue',1,80,'Blue_(game)/FireRed_and_LeafGreen',[starter(opponent,5)],player);
}
for(const [player,opponent] of strong(['Chikorita','Cyndaquil','Totodile'])){
 add('gold silver crystal','cherrygrove-city','Town outskirts','Silver',1,300,'Silver_(game)/Gold,_Silver,_and_Crystal',[starter(opponent,5,false)],player);
 add('heartgold soulsilver','cherrygrove-city','Town outskirts','Silver',1,500,'Silver_(game)/HeartGold_and_SoulSilver',[starter(opponent,5)],player);
}
for(const rival of ['May','Brendan']){
 const source=rival+'_(game)',role=rival==='May'?'Male player character':'Female player character';
 for(const [player,opponent] of strong(['Treecko','Torchic','Mudkip'])){
  add('ruby sapphire emerald','hoenn-route-103','Route 103',rival,1,300,source,[starter(opponent,5)],player,role);
 }
 const wingull=m('Wingull',18,'Keen Eye','Growl|Water Gun|Supersonic|Wing Attack'),lombre=m('Lombre',18,'Swift Swim','Astonish|Growl|Absorb|Nature Power'),slugma=m('Slugma',18,'Magma Armor','Yawn|Smog|Ember|Rock Throw');
 const variants=[
 ['Treecko',[wingull,lombre,m('Combusken',20,'Blaze','Focus Energy|Ember|Double Kick|Peck')]],
 ['Torchic',[lombre,slugma,m('Marshtomp',20,'Torrent')]],
 ['Mudkip',[...(rival==='May'?[wingull,slugma]:[slugma,wingull]),m('Grovyle',20,'Overgrow')]]
 ];
 for(const [player,team] of variants)add('emerald','hoenn-route-110','Route 110',rival,3,1200,source,team,player,role);
}
for(const [player,opponent] of strong(['Turtwig','Chimchar','Piplup'])){
 add('diamond pearl','sinnoh-route-203','Route 203','Barry',1,900,'Barry_(game)/Diamond_and_Pearl',[m('Starly',7,'Keen Eye','Quick Attack|Growl'),starter(opponent,9)],player);
 add('platinum','sinnoh-route-201','Route 201','Barry',1,500,'Barry_(game)/Platinum',[starter(opponent,5)],player);
}
const unovaStarter=name=>m(name,5,abilities[name],name==='Snivy'?'Tackle|Leer':name==='Tepig'?'Tackle|Tail Whip':'Tackle|Tail Whip');
for(const [player,opponent] of strong(['Snivy','Tepig','Oshawott'])){
 add('black white','nuvema-town','Player’s house','Cheren',1,500,'Cheren',[unovaStarter(opponent)],player);
 add('black-2 white-2','aspertia-city','Aspertia City','Hugh',1,500,'Hugh',[unovaStarter(opponent)],player);
}
for(const [player,opponent] of weak(['Snivy','Tepig','Oshawott']))add('black white','nuvema-town','Player’s house','Bianca',1,500,'Bianca_(game)',[unovaStarter(opponent)],player);
add('black white','accumula-town','Town square','N',1,700,'N',[m('Purrloin',7,'Unburden','Scratch|Growl')]);
add('black white','nacrene-city','Outside the museum','N',2,1300,'N',[m('Pidove',13,'Big Pecks','Gust|Quick Attack|Leer|Growl'),m('Timburr',13,'Sheer Force','Low Kick|Focus Energy|Bide|Leer'),m('Tympole',13,'Swift Swim','Supersonic|Bubble Beam|Growl|Round')]);
for(const [player,opponent] of weak(['Rowlet','Litten','Popplio'])){
 add('sun moon','iki-town','Iki Town','Hau',1,100,'Hau',[starter(opponent,5)],player);
 add('ultra-sun ultra-moon','alola-route-1','Route 1','Hau',1,100,'Hau',[starter(opponent,5)],player);
}
add('lets-go-pikachu','pallet-town','Professor Oak’s Laboratory','Trace',1,120,'Trace_(game)',[m('Eevee',6,null,'Tackle|Growl')]);
add('lets-go-eevee','pallet-town','Professor Oak’s Laboratory','Trace',1,120,'Trace_(game)',[m('Pikachu',6)]);
for(const [player,opponent] of weak(['Grookey','Scorbunny','Sobble']))add('sword shield','postwick','Hop’s house','Hop',1,400,'Hop/Sword_and_Shield',[m('Wooloo',3,'Run Away','Tackle'),starter(opponent,5)],player);
for(const [player,opponent] of weak(['Sprigatito','Fuecoco','Quaxly']))add('scarlet violet','cabo-poco','Beach battle court','Nemona',1,300,'Nemona',[starter(opponent,5)],player);
export const rivalBattles=Object.freeze(records);
export const rivalsAt=(location,game)=>records.filter(r=>r.location===location&&r.games.includes(game));
export const rivalGamesAt=location=>[...new Set(records.filter(r=>r.location===location).flatMap(r=>r.games))];
