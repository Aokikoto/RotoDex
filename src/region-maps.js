// Match each overview to its game. Artwork and guide maps have their own captions.
function map(path,title,width){
 const file=path.split('/').at(-1);
 const media='https://archives.bulbagarden.net/media/upload/';
 const url=width?media+'thumb/'+path+'/'+width+'px-'+file:media+path;
 return {title,url,source:'https://archives.bulbagarden.net/wiki/File:'+file};
}

const lumioseZA=map('f/fe/ZA_Lumiose_City_map.png','Lumiose City map',1200);
const galarMaps={
 sword:map('9/9b/Galar_Sw_DLC.png','Galar Town Map with the Expansion Pass'),
 shield:map('b/be/Galar_Sh.png','Galar Town Map'),
};
const seviiMaps=[
 ['all-islands','All seven islands','3/3f/Sevii_Islands_map.png'],
 ['one-to-three','One, Two and Three Island','6/62/Sevii_Islands_1_2_and_3_Town_Map.png'],
 ['four-and-five','Four and Five Island','b/bb/Sevii_Islands_4_and_5_Town_Map.png'],
 ['six-and-seven','Six and Seven Island','1/19/Sevii_Islands_6_and_7_Town_Map.png'],
 ['navel-rock','Navel Rock','c/cb/Sevii_Islands_Navel_Rock_Map.png','MysticTicket event'],
 ['birth-island','Birth Island','a/ad/Sevii_Islands_Birth_Island_Map.png','AuroraTicket event'],
].map(([id,label,path,description])=>({
 ...map(path,'Sevii Islands Town Map · '+label),id,label,description,
}));

export const regionMaps={
 kanto:{
  rby:map('8/86/Kanto_Town_Map_RBY.png','Kanto Town Map'),
  'rbg-jp':map('0/05/Kanto_Town_Map_RGBY.png','Kanto Town Map · Japanese releases'),
  gsc:map('2/27/Town_Map_Gen_II_Kanto_boy.png','Kanto Town Map'),
  frlg:map('7/7c/KantoTownMap.png','Kanto Town Map'),
  hgss:map('7/78/Kanto.png','Kanto Pokégear Town Map'),
  lgpe:map('d/d5/Kanto_Town_Map_PE.png','Kanto Town Map'),
 },
 johto:{
  gsc:map('1/1e/Town_Map_Gen_II_Johto_boy.png','Johto Town Map'),
  hgss:map('0/04/Johto.png','Johto Pokégear Town Map'),
 },
 hoenn:{
  rs:map('3/3f/Hoenn_RS.png','Hoenn regional artwork'),
  emerald:map('9/9c/HoennIIIE.png','Hoenn regional artwork · Emerald'),
  oras:map('8/80/Hoenn_ORAS_Map.png','Hoenn AreaNav map'),
 },
 sinnoh:{
  dp:map('1/17/Sinnoh_DP.png','Sinnoh Town Map · Diamond/Pearl'),
  platinum:map('a/ac/Sinnoh.png','Sinnoh Town Map · Platinum'),
  bdsp:map('f/f8/Sinnoh_BDSP.png','Sinnoh Town Map'),
 },
 unova:{
  bw:map('b/b4/Unova.png','Unova Town Map · Black/White'),
  b2w2:map('a/a0/Unova_2.png','Unova Town Map · Black 2/White 2'),
 },
 kalos:{xy:map('a/a9/Kalos.png','Kalos Town Map'),za:lumioseZA},
 alola:{
  sm:map('6/6c/Alola.png','Alola map · Sun/Moon'),
  usum:map('e/ed/Alola_USUM.png','Alola map · Ultra Sun/Ultra Moon'),
 },
 galar:galarMaps,
 hisui:{pla:map('5/5b/Hisui.png','Hisui Arc Phone map')},
 paldea:{sv:map('2/2a/Paldea.png','Paldea map')},
 'sevii-islands':{frlg:seviiMaps},
 'ultra-space':{usum:map('d/d2/Ultra_Sun_Ultra_Moon_Ultra_Megalopolis_artwork.png','Ultra Megalopolis artwork')},
 'isle-of-armor':{swsh:map('f/f9/Galar_Isle_of_Armor_SwSh.png','Isle of Armor map')},
 'crown-tundra':{swsh:map('6/61/Galar_Crown_Tundra_SwSh.png','Crown Tundra map')},
 kitakami:{sv:map('0/01/Kitakami.png','Kitakami map')},
 'blueberry-academy':{sv:map('d/d2/Blueberry_Academy.png','Terarium map')},
 lumiose:{xy:map('7/74/Lumiose_City_map.png','Lumiose City guide map'),za:lumioseZA},
 'hyperspace-lumiose':{za:map('6/63/Hyperspace_Lumiose_Map.png','Hyperspace Lumiose map')},
};
