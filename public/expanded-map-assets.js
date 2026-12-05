// Explicit file names catalogued in Bulbagarden Archives' RBY and RSE game-map categories.
// Hash prefixes follow MediaWiki's MD5 file storage convention. Keep source file pages.
// These are game illustrations, not freely licensed art; review usage before distribution.
const games={E:['Emerald','rse',['emerald']],RS:['Ruby / Sapphire','rse',['ruby','sapphire']],RSE:['Ruby / Sapphire / Emerald','rse',['ruby','sapphire','emerald']],RBY:['Red / Blue / Yellow / Blue (Japan)','rby',['red','blue','yellow','blue-japan']],RB:['Red / Blue / Blue (Japan)','rby',['red','blue','blue-japan']],Y:['Yellow','rby',['yellow']]};
const blueJapanSource='https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9mon_Blue_Version_(Japanese)#Changes_from_Red_and_Green';
const result=[];
function add(location,filename,hash,code,title){
 const [game,version,versions]=games[code],file=filename.replaceAll(' ','_')+'.png';
 result.push({id:'archive-'+file.toLowerCase().replace(/[^a-z0-9]+/g,'-'),location,version,versions,file,game,title,src:'https://archives.bulbagarden.net/media/upload/'+hash[0]+'/'+hash+'/'+encodeURIComponent(file),source:'https://archives.bulbagarden.net/wiki/File:'+encodeURIComponent(file),note:'Game-specific map; source file history contains original attribution.',contributor:'See source file history',rights:'Pokémon / respective rights holders',basis:'Contextual game-guide illustration; fair-use assessment, not a license',...(versions.includes('blue-japan')?{versionSource:blueJapanSource}:{})});
}
const routeSets=[
 ['Hoenn','E','101:8d,102:03,103:c0,104:a4,105:8c,106:b3,107:4e,108:8a,109:a3,111:7f,112:04,113:cf,114:41,115:f6,116:3c,117:fc,118:6b,119:83,120:51,121:2c,123:ca,124:bc,125:90,127:ad,134:fa'],
 ['Hoenn','RS','101:a5,102:c3,103:6e,104:91,105:8f,106:0b,107:2d,108:62,109:46,110:24,111:60,112:0a,113:a3,114:96,115:e7,116:b1,117:07,118:1d,119:e5,120:8c,121:bc,123:75,124:b4,125:84,127:ee,134:92'],
 ['Hoenn','RSE','122:ec,126:77,128:23,129:89,130:9a,131:3a,132:e8,133:2b'],
 ['Kanto','RBY','1:23,2:60,3:65,4:11,5:10,6:08,7:88,8:03,9:a7,10:b6,11:ae,12:e6,13:8d,14:9e,15:dc,16:85,17:28,18:3f,20:39,21:77,22:cb,23:c4,24:4b,25:18'],
 ['Kanto','RB','19:a2'],['Kanto','Y','19:4e']
];
for(const [region,code,list] of routeSets)for(const pair of list.split(',')){
 const [n,hash]=pair.split(':'),location=region.toLowerCase()+'-'+(region==='Kanto'&&['19','20','21'].includes(n)?'sea-':'')+'route-'+n;
 add(location,region+' Route '+n+' '+code,hash,code,region+' Route '+n+' — route layout');
}
for(const [n,code,hash] of [[105,'E','57'],[124,'RSE','3e'],[125,'E','f1'],[126,'RSE','cb'],[127,'E','31'],[127,'RS','71'],[128,'RSE','b7'],[129,'E','b2'],[134,'RSE','16']]){
 add('hoenn-route-'+n,'Hoenn Route '+n+' underwater '+code,hash,code,'Hoenn Route '+n+' — underwater');
}
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
const sets=[
 ['RBY','Pallet Town:c7;Pewter City:c2;Cerulean City:01;Celadon City:ff;Fuchsia City:44;Saffron City:74;Lavender Town:3b;Cinnabar Island:5a;Indigo Plateau:4c;Mt Moon 1F:b3;Mt Moon B1F:6b;Mt Moon B2F:f3;Rock Tunnel 1F:89;Rock Tunnel B1F:0f;Diglett Cave:87;Power Plant interior:ab;Pokémon Mansion 1F:bf;Pokémon Mansion 2F:12;Pokémon Mansion 3F:80;Pokémon Mansion B1F:3a;Pokémon Tower 1F:c1;Pokémon Tower 2F:24;Pokémon Tower 3F:b5;Pokémon Tower 4F:ef;Pokémon Tower 5F:08;Pokémon Tower 6F:13;Pokémon Tower 7F:1d;Seafoam Islands 1F:8a;Seafoam Islands B1F:72;Seafoam Islands B2F:fd;Seafoam Islands B3F:73;Seafoam Islands B4F:1d;Safari Zone entrance:3e;Safari Zone area 1:40;Safari Zone area 2:8c;Safari Zone area 3:26;SS Anne 1F:d6;SS Anne 2F:76;SS Anne 3F:aa;SS Anne Basement:20'],
 ['E','Dewford Town:7a;Ever Grande City:1a;Fallarbor Town:b7;Fortree City:0b;Granite Cave 1F:78;Granite Cave B1F:83;Granite Cave B2F:04;Cave of Origin 1F:48;Cave of Origin B1F:64;Hoenn Safari Zone:0b;Desert Underpass:88;Artisan Cave 1F:4c;Artisan Cave B1F:b4'],
 ['RS','Dewford Town:1c;Ever Grande City:31;Fallarbor Town:5a;Fortree City:7c;Granite Cave 1F:6d;Granite Cave B1F:76;Granite Cave B2F:07;Cave of Origin 1F:a5;Cave of Origin B1F:63;Hoenn Safari Zone:70'],
 ['RSE','Abandoned Ship 1F and rooms:b0;Abandoned Ship 2F:fb;Abandoned Ship B1F and rooms:8e;Abandoned Ship exterior:f9;Fiery Path:fc']
];
for(const [code,list] of sets)for(const row of list.split(';')){
 const [name,hash]=row.split(':');
 const prefixes=[['Mt Moon','mt-moon'],['Rock Tunnel','rock-tunnel'],['Diglett Cave','digletts-cave'],['Power Plant','kanto-power-plant'],['Pokémon Mansion','pokemon-mansion'],['Pokémon Tower','pokemon-tower'],['Seafoam Islands','seafoam-islands'],['Safari Zone','kanto-safari-zone'],['SS Anne','ss-anne'],['Granite Cave','granite-cave'],['Cave of Origin','cave-of-origin'],['Artisan Cave','artisan-cave'],['Abandoned Ship','abandoned-ship']];
 const location=prefixes.find(([prefix])=>name===prefix||name.startsWith(prefix+' '))?.[1]||slug(name);
 add(location,name+' '+code,hash,code,name+' — map');
}
export const expandedMapAssets=result;
