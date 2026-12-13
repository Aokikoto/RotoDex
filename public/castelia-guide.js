// Original factual summary of the Black/White city guide; version-specific items.
const casteliaSource='https://bulbapedia.bulbagarden.net/wiki/Castelia_City';
const gymSource='https://bulbapedia.bulbagarden.net/wiki/Castelia_Gym';
export const casteliaGuide={
 games:['Black','White','Black 2','White 2'],
 description:'A harbor city in southern Unova, reached from Skyarrow Bridge, with Route 4 to the north.',
 versions:[
 {key:'black',name:'Black',description:'Unova’s third Gym is here. Help recover Bianca’s Munna before challenging Burgh.',source:casteliaSource,areas:[
 {name:'Castelia Gym — Insect Badge',items:[{name:'Fresh Water',key:'fresh-water',detail:'From Clyde at the entrance'},{name:'TM76 — Struggle Bug',key:'tm76',type:'bug',detail:'Defeat Burgh'}],trainers:[{
  name:'Burgh',reward:2760,source:gymSource,encounterLocation:'Castelia Gym',battleKind:'Gym Battle',
  condition:'Recover Bianca’s Munna from Team Plasma first.',battleAliases:['archive:black_white:22'],
  team:[{name:'Whirlipede',level:21},{name:'Dwebble',level:21},{name:'Leavanny',level:23}],
 }]},
 {name:'Thumb Pier',items:[{name:'Leaf Stone / Fire Stone / Water Stone',detail:'Choose one from the scientist'}]},
 {name:'Battle Company',description:'Office building with trainer battles.',items:[]},
 {name:'Café',items:[{name:'Lemonade',key:'lemonade',detail:'First visit gift'}]}
 ]},
 {key:'white',name:'White',description:'Unova’s third Gym is here. Help recover Bianca’s Munna before challenging Burgh.',source:casteliaSource,areas:[]}
 ]};
casteliaGuide.versions[1].areas=casteliaGuide.versions[0].areas;
