// Curated filenames checked against Pokémon Showdown's trainer sprite index:
// https://play.pokemonshowdown.com/sprites/trainers/?view=sprites
// Includes game sprites and community-made avatars; missing mappings stay text-only.
const base='https://play.pokemonshowdown.com/sprites/trainers/';
const archives='https://archives.bulbagarden.net/media/upload/';
const sinnohAssistants={lucas:'a/a0/LucasChallenge_Everyday_1_BDSP.png',dawn:'e/e2/DawnChallenge_Everyday_1_BDSP.png'};
const hoennBossPortraits={
 archie:{'sapphire emerald':'f/fe/Spr_RS_Archie.png','alpha-sapphire':'thumb/e/e4/VSArchie.png/150px-VSArchie.png',
  'ultra-sun ultra-moon':'thumb/f/fa/VSArchie_USUM.png/150px-VSArchie_USUM.png'},
 maxie:{'ruby emerald':'e/e3/Spr_RS_Maxie.png','omega-ruby':'thumb/2/23/VSMaxie.png/150px-VSMaxie.png',
  'ultra-sun ultra-moon':'thumb/e/e9/VSMaxie_USUM.png/150px-VSMaxie_USUM.png'},
};
const mappings={
 blue:{'red blue red-japan green-japan blue-japan':'blue-gen1rb','yellow':'blue-gen1','firered leafgreen frlg firered-leafgreen':'blue-gen3','gold silver crystal':'blue-gen2','heartgold soulsilver hgss heartgold-soulsilver':'blue'},
 silver:{'gold silver crystal':'silver-gen2','heartgold soulsilver hgss heartgold-soulsilver':'silver'},
 brendan:{'emerald':'brendan-gen3','ruby sapphire ruby-sapphire rse':'brendan-gen3rs','omega-ruby alpha-sapphire oras omega-ruby-alpha-sapphire':'brendan'},
 may:{'emerald':'may-gen3','ruby sapphire ruby-sapphire rse':'may-gen3rs','omega-ruby alpha-sapphire oras omega-ruby-alpha-sapphire':'may'},
 wally:{'ruby sapphire emerald rse ruby-sapphire':'wally-gen3','omega-ruby alpha-sapphire oras omega-ruby-alpha-sapphire':'wally'},
 wattson:{'ruby sapphire emerald rse ruby-sapphire':'wattson-gen3','omega-ruby alpha-sapphire oras omega-ruby-alpha-sapphire':'wattson'},
 barry:{'diamond pearl platinum brilliant-diamond shining-pearl':'barry'},
 cheren:{'black white':'cheren','black-2 white-2':'cheren-gen5bw2'},
 bianca:{'black white':'bianca','black-2 white-2':'bianca-pwt'},
 hugh:{'black-2 white-2':'hugh'},
 n:{'black white black-2 white-2':'n'},
 burgh:{'black white black-2 white-2':'burgh'},
 hau:{'sun moon ultra-sun ultra-moon':'hau'},
 hop:{'sword shield':'hop'},
 nemona:{'scarlet':'nemona-s','violet':'nemona-v'},
 calem:{'x y':'calem'},serena:{'x y':'serena'},bede:{'sword shield':'bede'},marnie:{'sword shield':'marnie'}
};
export function trainerSprite(name,game){
 const key=String(name??'').trim().toLowerCase(),version=String(game??'').trim().toLowerCase();
 const boss=Object.hasOwn(hoennBossPortraits,key)&&Object.entries(hoennBossPortraits[key])
  .find(([games])=>games.split(' ').includes(version))?.[1];
 if(boss)return archives+boss;
 if((version==='brilliant-diamond'||version==='shining-pearl')&&Object.hasOwn(sinnohAssistants,key)){
  const file=sinnohAssistants[key];
  return archives+'thumb/'+file+'/90px-'+file.split('/').at(-1);
 }
 // https://archives.bulbagarden.net/wiki/File:Spr_Y_Jessie_James.png
 if(key==='jessie & james'&&version==='yellow')return 'https://archives.bulbagarden.net/media/upload/8/8f/Spr_Y_Jessie_James.png';
 if(!Object.hasOwn(mappings,key))return null;
 const file=Object.entries(mappings[key]).find(([games])=>games.split(' ').includes(version))?.[1];
 return file?base+file+'.png':null;
}
