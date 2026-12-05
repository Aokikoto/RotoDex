// Independently written, selected facts with source links; not a complete guide.
const bulb='https://bulbapedia.bulbagarden.net/wiki/Mauville_City';
const serebii='https://www.serebii.net/pokearth/hoenn/mauvillecity.shtml';
const item=(name,key,detail,type=null)=>({name,key,detail,type});
const mon=(name,id,level)=>({name,id,level});
export const mauvilleGuide={sources:[{name:'Bulbapedia — geography, history and locations',url:bulb},{name:'Serebii Pokéarth — maps and gameplay reference',url:serebii}],versions:[
 {key:'oras',name:'Omega Ruby / Alpha Sapphire',description:'A large indoor city built around Square Tower, with shops, battles and residential areas.',source:serebii,areas:[
 {name:'Center',description:'Square Tower and the Poké Mart.',items:[item('X Defense','x-defense','Hidden behind the tower'),item('TM58 — Sky Drop','tm58','Gift at the Poké Mart','flying')],shops:[{name:'Poké Mart',items:[item('Poké Ball','poke-ball','₽200'),item('Potion','potion','₽300'),item('Revive','revive','₽1,500')]}]},
 {name:'Ground floor',description:'Shops, cafés and the first Wally battle.',items:[item('Mach Bike','mach-bike','Rydel’s bicycle shop'),item('Acro Bike','acro-bike','Rydel’s bicycle shop'),item('HM06 — Rock Smash','hm06','Wally’s uncle after the battle','fighting'),item('TM48 — Round','tm48','Gift in Crooner’s Café','normal')],trainers:[{name:'Wally',team:[mon('Ralts',280,17)]}]},
 {name:'Gym',description:'An Electric-type Gym with switch-controlled fences.',items:[item('TM72 — Volt Switch','tm72','Defeat Wattson','electric')],trainers:[{name:'Wattson',team:[mon('Magnemite',81,19),mon('Voltorb',100,19),mon('Magneton',82,21)]}]},
 {name:'Food Court',description:'Dining and battle challenges.'},
 {name:'Mauville Hills',description:'Residential apartments. Additional guide records pending.'},
 {name:'Top floor',description:'Upper-level area. Additional guide records pending.'}
 ]},
 {key:'rse',name:'Ruby / Sapphire / Emerald',description:'The original outdoor city at the junction of four Hoenn routes.',source:'https://www.serebii.net/pokearth/hoenn/3rd/mauvillecity.shtml',areas:[{name:'Town',description:'Gym, bicycle shop and Game Corner.',items:[item('HM06 — Rock Smash','hm06','Gift from a resident','fighting'),item('TM34 — Shock Wave','tm34','Defeat Wattson','electric')]}]}
]};
