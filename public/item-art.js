export const colors={normal:'#a8a878',fire:'#ef8030',water:'#6791ef',electric:'#f7d02c',grass:'#7ac74c',ice:'#96d9d6',fighting:'#c22e28',poison:'#a33ea1',ground:'#e2bf65',flying:'#a98ff3',psychic:'#f95587',bug:'#a6b91a',rock:'#b6a136',ghost:'#735797',dragon:'#6f35fc',dark:'#705746',steel:'#b7b7ce',fairy:'#d685ad'};
export function itemSprite(key){return /^[a-z0-9-]+$/.test(key||'')&&!/^(tm|hm|tr)\d+$/.test(key)?'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/'+key+'.png':null;}
const spriteBase='https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/';
const hmTypes=new Set(['fighting','flying','normal','water']);
export function machineSprite(key,type){
 if(!Object.hasOwn(colors,type||''))return null;
 const kind=String(key).toLowerCase().match(/^(tm|hm|tr)\d+$/)?.[1];
 if(kind==='tm'||(kind==='hm'&&hmTypes.has(type)))return spriteBase+kind+'-'+type+'.png';
 return null;
}
export function iconSpec(key,type=null){return /^(tm|hm|tr)\d+$/i.test(key||'')?{kind:'machine',color:colors[type]||'#77879a',type,url:machineSprite(key,type)}:{kind:'item',url:itemSprite(key)};}
