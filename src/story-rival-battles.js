const sinnohLines=[['Turtwig','Grotle','Torterra'],['Chimchar','Monferno','Infernape'],['Piplup','Prinplup','Empoleon']];
const unovaLines=[['Snivy','Servine','Serperior'],['Tepig','Pignite','Emboar'],['Oshawott','Dewott','Samurott']];
const first='First Battle',rematch='Rematch',partner='Multi Battle Partner',weekend='Weekend Rematch';
const hallOfFame='After entering the Hall of Fame 20 times';
const route203=['sinnoh-route-203','Route 203'];
const hearthome=['hearthome-city','Hearthome City'];
const pastoria=['pastoria-city','Pastoria City'];
const canalave=['canalave-city','Canalave City'];
const spear=['spear-pillar','Spear Pillar'];
const league=['pokemon-league','Pokémon League'];
const fight=['fight-area','Fight Area'];
const survival=['survival-area','Survival Area'];
const sinnohSource='https://bulbapedia.bulbagarden.net/wiki/Barry_(game)';
const cherenSource='https://bulbapedia.bulbagarden.net/wiki/Cheren#First_battle';
// Story order and maximum party levels are keyed by release and checked against
// the individual battle tables. In Platinum, the Lv. 75 variant is unused.
const diamondPearl=[
 [9,route203,first],[21,hearthome,rematch],[28,pastoria,rematch],[35,canalave,rematch],
 [43,spear,partner],[53,league,rematch],[64,fight,weekend],[74,fight,weekend,hallOfFame],
];
const platinum=[
 [5,['sinnoh-route-201','Route 201'],first],[9,route203,rematch],[27,['sinnoh-route-209','Route 209'],rematch],
 [36,pastoria,rematch],[38,canalave,rematch],[44,spear,partner],[51,league,rematch],
 [56,fight,partner],[65,survival,weekend],[85,survival,weekend,hallOfFame],
];
const remakes=[
 [9,route203,first],[21,hearthome,rematch],[31,pastoria,rematch],[37,canalave,rematch],
 [45,spear,partner],[55,league,rematch],[64,fight,weekend],[74,fight,weekend,hallOfFame],
];
const unova=[
 [5,['nuvema-town','Nuvema Town'],first],[8,['striaton-city','Striaton City'],rematch],
 [14,['unova-route-3','Route 3'],rematch],[22,['unova-route-4','Route 4'],rematch],
 [26,['unova-route-5','Route 5'],rematch],[35,['twist-mountain','Twist Mountain'],rematch],
 [45,['unova-route-10','Route 10'],rematch],[67,['victory-road','Victory Road'],'Postgame Rematch','After entering the Hall of Fame'],
];
const barryStages={diamond:diamondPearl,pearl:diamondPearl,platinum,'brilliant-diamond':remakes,'shining-pearl':remakes};

export function storyRivalStage(name,game,team){
 const barry=name==='Barry'&&Object.hasOwn(barryStages,game);
 const cheren=name==='Cheren'&&(game==='black'||game==='white');
 if(!barry&&!cheren)return null;
 const lines=barry?sinnohLines:unovaLines;
 const branch=lines.findIndex(line=>team.some(mon=>line.includes(mon.name)));
 if(branch<0)return null;
 const level=Math.max(...team.map(mon=>mon.level));
 const stages=barry?barryStages[game]:unova;
 const order=stages.findIndex(stage=>stage[0]===level);
 if(order<0)return null;
 const [,[key,area],kind,note]=stages[order];
 const starter=lines[(branch+lines.length-1)%lines.length][0];
 return {key,area,kind,note,starter,order,menuNote:note===hallOfFame?'20 Hall of Fame entries':null,source:barry?sinnohSource:cherenSource};
}
