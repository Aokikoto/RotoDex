import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {handleDiscord} from '../src/discord.js';
import {createEncyclopedia} from '../src/encyclopedia.js';
import {trainerDirectoryAsset} from '../src/discord-trainer-directory.js';

const origin='https://example.com';
const applicationId='123456789012345678';
const owner='987654321012345678';
const otherUser='987654321012345679';
const guild='112233445566778899';
const emojiIds={
 'bundle-hgss':'123456789012345601',emerald:'123456789012345602','legends-za':'123456789012345603',
 ...Object.fromEntries(['electric','ghost','water','dragon','fairy'].flatMap((type,index)=>[1,2,3].map(part=>[
  't-swsh-'+type+part,String(123456789012345604n+BigInt(3*index+part)),
 ]))),
};
const typeEmoji=key=>[1,2,3].map(part=>`<:rd_t_swsh_${key}${part}:${emojiIds['t-swsh-'+key+part]}>`).join('\u2060');
const editionEmojis={
 idFromName:name=>name,
 get:()=>({fetch:async()=>Response.json({applicationId,ids:emojiIds})}),
};
const catalogs=new Map(await Promise.all(['move-data/1.json','move-data/5.json','move-data/9.json','discord-catalog.json','discord-abilities.json','discord-berries.json','discord-types.json','discord-evolutions.json','discord-breeding.json','discord-forms.json'].map(async path=>[
 '/'+path,await readFile(new URL('../public/'+path,import.meta.url),'utf8'),
])));
const trainerDirectory=[
 ['iono','Gym Leader Iono','iono','gymleaderiono','iono|gymleaderiono',['bundle-sv']],
 ['may','Rival May','may','rivalmay','may|rivalmay',['bundle-rs','bundle-emerald','bundle-oras']],
];
const contexts=[
 {name:'guild installation in a guild',context:0,guild_id:guild,authorizing_integration_owners:{0:guild}},
 {name:'user installation in a guild',context:0,guild_id:guild,authorizing_integration_owners:{1:owner}},
 {name:'bot DM',context:1,authorizing_integration_owners:{0:'0'}},
 {name:'private channel from User Install',context:2,authorizing_integration_owners:{1:owner}},
];

for(const {name,...context} of contexts)test('Discord commands and controls work in '+name,async t=>{
 let directoryReads=0;
 const assets={fetch:request=>{
  const path=new URL(request.url).pathname;
  if(path==='/'+trainerDirectoryAsset){
   directoryReads++;
   return Response.json(trainerDirectory);
  }
  const data=catalogs.get(path);
  return new Response(data,{status:data?200:404});
 }};
 const keys=await crypto.subtle.generateKey('Ed25519',true,['sign','verify']);
 const hex=value=>Buffer.from(value).toString('hex');
 const publicKey=hex(await crypto.subtle.exportKey('raw',keys.publicKey));
 const english=(version,text,field)=>({version_group:{name:version},language:{name:'en'},[field]:text});
 const washTypes=['electric','water'].map((name,index)=>({slot:index+1,type:{name}}));
 const api={
  get:async path=>({
   'pokemon/10009/':{name:'rotom-wash',types:washTypes,past_types:[{generation:{name:'generation-iv'},
    types:[washTypes[0],{slot:2,type:{name:'ghost'}}]}]},
   'pokemon-species/rotom/':{id:479},
   'item/328/':{flavor_text_entries:[english('firered-leafgreen','A strong electrical attack that may also leave the foe paralyzed.','text')]},
   'item/1969/':{flavor_text_entries:[english('scarlet-violet','N/A','text')]},
   'move/225/':{type:{name:'dragon'},flavor_text_entries:['gold-silver','crystal'].map(group=>english(group,'A strong breath attack.','flavor_text'))},
   'move/85/':{type:{name:'electric'},flavor_text_entries:[english('scarlet-violet','The user attacks the target with a strong electric blast.','flavor_text')]},
   'move/57/':{type:{name:'water'},flavor_text_entries:['gold-silver','crystal'].map(group=>english(group,'A strong water attack.','flavor_text'))},
  }[path]),
  pokemon:async()=>({id:25,speciesId:25,name:'pikachu',displayName:'Pikachu',types:['electric'],abilities:[],
   stats:[],baseStatTotal:320,heightM:.4,weightKg:6,homeArtwork:'https://example.com/home/25.png',
   evolution:{name:'pikachu',conditions:[],children:[{name:'raichu',conditions:[{trigger:'use-item',item:'thunder-stone'}],children:[]}]},
  }),
  dex:createEncyclopedia(async path=>{
   if(path==='pokemon-form/rotom-wash/')return {id:10059,name:'rotom-wash',types:washTypes,names:[{name:'Wash Rotom',language:{name:'en'}}]};
   if(['nature/adamant/','nature/11/'].includes(path))return {
    id:11,name:'adamant',increased_stat:{name:'attack'},decreased_stat:{name:'special-attack'},
    likes_flavor:{name:'spicy'},hates_flavor:{name:'dry'},
    move_battle_style_preferences:[['attack',38,70],['defense',31,15],['support',31,15]].map(([name,high_hp_preference,low_hp_preference])=>({
     move_battle_style:{name},high_hp_preference,low_hp_preference,
    })),
   };
   if(path==='nature/1/')return {
    id:1,name:'hardy',increased_stat:null,decreased_stat:null,likes_flavor:null,hates_flavor:null,
   };
   if(['ability/intimidate/','ability/22/'].includes(path))return {
    id:22,name:'intimidate',generation:{name:'generation-iii'},
    flavor_text_entries:[['scarlet-violet','The Pokémon intimidates opposing Pokémon.'],['emerald','Lowers the foe’s ATTACK.']].map(([name,flavor_text])=>({
     version_group:{name},language:{name:'en'},flavor_text,
    })),
   };
   if(['move/thunderbolt/','move/85/'].includes(path))return {
    id:85,name:'thunderbolt',power:90,accuracy:100,pp:15,priority:0,type:{name:'electric'},damage_class:{name:'special'},
    past_values:[{version_group:{name:'x-y'},power:95}],
    flavor_text_entries:[['legends-za','The user attacks with a strong electric blast.'],['black-2-white-2','A strong electric blast is loosed at the target.'],['x-y','A strong electric blast crashes down on the target.']].map(([name,flavor_text])=>({
     version_group:{name},language:{name:'en'},flavor_text,
    })),
   };
   if(['item/thunder-stone/','item/83/'].includes(path))return {
    id:83,name:'thunder-stone',sprites:{default:'https://example.com/thunder-stone.png'},
    flavor_text_entries:[['legends-za','A peculiar stone with a distinct thunderbolt pattern.'],['red-blue','Evolves certain kinds of Pokémon.']].map(([name,text])=>({
     version_group:{name},language:{name:'en'},text,
    })),
   };
   if(path==='version/blue/')return {name:'blue',version_group:{name:'red-blue'}};
   if(path==='location-area/kanto-route-1-area/')return {
    name:'kanto-route-1-area',pokemon_encounters:[{
     pokemon:{name:'pidgey',url:'https://pokeapi.co/api/v2/pokemon/16/'},
     version_details:['red','blue'].map(name=>({
      version:{name},encounter_details:['walk','old-rod'].map(method=>({method:{name:method},min_level:2,max_level:3,chance:25})),
     })),
    }],
   };
   assert.fail('Unexpected PokéAPI request '+path);
  }),
  locations:async()=>({
   id:25,name:'pikachu',displayName:'Pikachu',game:'red',
   events:[{games:['scarlet','violet'],title:'Fixture gift',status:'Ended',location:'Mystery Gift',details:'Fixture'}],
   locations:Array.from({length:7},(_,index)=>({
    game:'red',location:'kanto-route-'+index,method:'walk',chance:5,minLevel:3,maxLevel:3,conditions:[],
   })),
  }),
 };
 let responseMessage;
 const webhook=t.mock.method(globalThis,'fetch',async(url,request)=>{
  assert.equal(url,'https://discord.com/api/v10/webhooks/'+applicationId+'/fixture-token/messages/@original');
  assert.equal(request.method,'PATCH');
  responseMessage=JSON.parse(request.body);
  return new Response(null,{status:204});
 });

 async function interact(type,data,{userId=owner,message}={}){
  const participant=context.context===0?{member:{user:{id:userId}}}:{user:{id:userId}};
  const body=JSON.stringify({type,data,message,...context,...participant,application_id:applicationId,token:'fixture-token'});
  const stamp=String(Math.floor(Date.now()/1000));
  const signature=hex(await crypto.subtle.sign('Ed25519',keys.privateKey,new TextEncoder().encode(stamp+body)));
  const request=new Request(origin+'/discord/interactions',{
   method:'POST',body,headers:{'X-Signature-Ed25519':signature,'X-Signature-Timestamp':stamp},
  });
  const tasks=[];
  const env={DISCORD_PUBLIC_KEY:publicKey,ASSETS:assets,DISCORD_BOT_TOKEN:'fixture-bot-token',EDITION_EMOJIS:editionEmojis};
  const response=await handleDiscord(request,env,{waitUntil:task=>tasks.push(task)},api);
  await Promise.all(tasks);
  return response.json();
 }

 const mapGame={name:'game',value:'bundle-rby'};
 const completion=await interact(4,{name:'map',options:[mapGame,{name:'name',value:'Silph',focused:true}]});
 assert.deepEqual(completion,{type:8,data:{choices:[{name:'Silph Co.',value:'silph-co'}]}});
 const complete=(name,field,value,selected=[])=>interact(4,{name,options:[...selected,{name:field,value,focused:true}]});
 assert.deepEqual((await complete('item','name','thunder st')).data.choices[0],{name:'Thunder Stone',value:'thunder-stone'});
 assert.equal((await complete('move','name','thunderb')).data.choices[0].value,'thunderbolt');
 assert.equal((await complete('pokemon','name','nidoran♀')).data.choices[0].value,'nidoran-f');
 assert.equal((await complete('lookup','category','species')).data.choices[0].value,'pokemon-species');
 assert.equal((await complete('lookup','name','intim',[{name:'category',value:'ability'}])).data.choices[0].value,'intimidate');
 const machineGame=value=>[{name:'game',value}];
 assert.deepEqual((await complete('tm','name','tm126')).data.choices,[]);
 assert.equal((await complete('tm','game','gold')).data.choices[0].value,'bundle-gsc');
 assert.deepEqual((await complete('tm','game','arceus')).data.choices,[]);
 assert.deepEqual((await complete('tm','name','tm126',machineGame('bundle-sv'))).data.choices,[{name:'TM126 · Thunderbolt',value:'2024'}]);
 assert.deepEqual((await complete('tm','name','tm24',machineGame('bundle-gsc'))).data.choices,[{name:'TM24 · Dragon Breath',value:'510'}]);
 assert.deepEqual((await complete('tm','name','tm24',machineGame('bundle-frlg'))).data.choices,[{name:'TM24 · Thunderbolt',value:'514'}]);
 assert.deepEqual((await complete('tm','name','hm03',machineGame('bundle-gsc'))).data.choices,[{name:'HM03 · Surf',value:'1618'}]);
 assert.deepEqual((await complete('tm','name','thunderbolt',machineGame('bundle-swsh'))).data.choices,[{name:'TR08 · Thunderbolt',value:'1707'}]);
 assert.equal((await complete('evolution','name','pikachu')).data.choices[0].value,'10');
 assert.equal(webhook.mock.callCount(),0);
 const map=await interact(2,{name:'map',options:[mapGame,{name:'name',value:'silph-co'}]});
 assert.deepEqual(map,{type:5});
 assert.match(responseMessage.embeds[0].image.url,/Silph_Co_1F_RBY\.png$/);
 const [picker]=responseMessage.components[0].components;
 const floor={custom_id:picker.custom_id,values:[picker.options.at(-1).value]};
 const forbidden=await interact(3,floor,{userId:otherUser,message:responseMessage});
 assert.equal(forbidden.type,4);
 assert.equal(forbidden.data.flags,64);
 assert.equal(webhook.mock.callCount(),1);

 assert.deepEqual(await interact(3,floor,{message:responseMessage}),{type:6});
 assert.match(responseMessage.embeds[0].image.url,/Silph_Co_11F_RBY\.png$/);

 const encounters=await interact(2,{name:'encounters',options:[mapGame,{name:'name',value:'kanto-route-1-area'}]});
 assert.deepEqual(encounters,{type:5});
 assert.equal(responseMessage.embeds,null);
 const [encounterCard]=responseMessage.components;
 assert.equal(encounterCard.type,17);
 assert.match(encounterCard.components.find(component=>component.type===9).accessory.media.url,/16\.png$/);
 const [methods]=encounterCard.components.find(component=>component.type===1).components;
 assert.deepEqual(methods.options.map(option=>option.label),['Regular','Old Rod']);
 assert.deepEqual(await interact(3,{custom_id:methods.custom_id,values:['old-rod']},{message:responseMessage}),{type:6});
 const updated=responseMessage.components[0].components;
 assert.match(updated[0].content,/Old Rod/);
 assert.match(updated.find(component=>component.type===9).components[0].content,/Red \/ Blue/);

 const place=await interact(2,{name:'place',options:[mapGame,{name:'category',value:'landmarks'},{name:'name',value:'silph-co'}]});
 assert.deepEqual(place,{type:5});
 assert.equal(responseMessage.flags,32768);
 assert.equal(responseMessage.embeds,null);
 const placeMenus=()=>responseMessage.components[0].components.filter(row=>row.type===1).map(row=>row.components[0]);
 const [editions,sections]=placeMenus();
 assert.deepEqual(editions.options.map(option=>option.value),['red','blue','yellow']);
 assert.equal(sections.options[0].label,'Overview');
 assert.deepEqual(await interact(3,{custom_id:editions.custom_id,values:['yellow']},{message:responseMessage}),{type:6});
 assert.match(responseMessage.components[0].components[0].content,/Pokémon Yellow/);
 const [,floors]=placeMenus();
 const eleventhFloor=floors.options.find(option=>option.label==='Silph Co. 11F');
 assert.ok(eleventhFloor);
 assert.deepEqual(await interact(3,{custom_id:floors.custom_id,values:[eleventhFloor.value]},{message:responseMessage}),{type:6});
 const gallery=responseMessage.components[0].components.find(component=>component.type===12);
 assert.match(gallery.items[0].media.url,/Silph_Co_11F_RBY\.png$/);

 const game=await interact(2,{name:'game',options:[mapGame]});
 assert.deepEqual(game,{type:5});
 assert.equal(responseMessage.embeds[0].title,'Pokémon Red/Blue/Yellow');
 assert.match(responseMessage.embeds[0].thumbnail.url,/Red_EN_boxart\.png$/);
 const [versions]=responseMessage.components[0].components;
 assert.deepEqual(await interact(3,{custom_id:versions.custom_id,values:['blue']},{message:responseMessage}),{type:6});
 assert.match(responseMessage.embeds[0].title,/— Blue$/);
 assert.match(responseMessage.embeds[0].thumbnail.url,/Blue_EN_boxart\.png$/);

 assert.deepEqual((await complete('game','game','stadium')).data.choices,[
  {name:'Pokémon Stadium',value:'stadium'},
  {name:'Pokémon Stadium 2',value:'stadium-2'},
 ]);
 assert.deepEqual(await interact(2,{name:'game',options:[{name:'game',value:'stadium-2'}]}),{type:5});
 assert.equal(responseMessage.embeds[0].title,'Pokémon Stadium 2');
 assert.equal(responseMessage.embeds[0].fields[0].value,'Nintendo 64');
 assert.match(responseMessage.embeds[0].thumbnail.url,/Stadium_2_EN_boxart\.jpg$/);

 const regionSearch=await complete('region','name','hisu');
 assert.deepEqual(regionSearch.data.choices,[{name:'Hisui',value:'hisui'}]);
 assert.deepEqual(await interact(2,{name:'region',options:[{name:'name',value:'hoenn'}]}),{type:5});
 assert.equal(responseMessage.embeds[0].title,'Hoenn');
 const [regionGame]=responseMessage.components[0].components;
 const hoennGame={custom_id:regionGame.custom_id,values:['bundle-rs']};
 assert.equal((await interact(3,hoennGame,{userId:otherUser})).data.flags,64);
 assert.deepEqual(await interact(3,hoennGame,{message:responseMessage}),{type:6});
 assert.match(responseMessage.embeds[0].thumbnail.url,/Ruby_EN_boxart\.png$/);
 assert.equal(responseMessage.embeds[0].fields.find(field=>field.name==='Regional Villains').value,'Team Magma');
 const [regionRelease]=responseMessage.components[1].components;
 assert.deepEqual(await interact(3,{custom_id:regionRelease.custom_id,values:['sapphire']},{message:responseMessage}),{type:6});
 assert.match(responseMessage.embeds[0].thumbnail.url,/Sapphire_EN_boxart\.png$/);
 assert.equal(responseMessage.embeds[0].fields.find(field=>field.name==='Regional Villains').value,'Team Aqua');

 const location=await interact(2,{name:'location',options:[{name:'pokemon',value:'pikachu'},mapGame]});
 assert.deepEqual(location,{type:5});
 assert.match(responseMessage.embeds[0].description,/Page 1 of 2/);
 const [locationPages]=responseMessage.components[0].components;
 assert.deepEqual(await interact(3,{custom_id:locationPages.custom_id,values:['2']},{message:responseMessage}),{type:6});
 assert.match(responseMessage.embeds[0].description,/Page 2 of 2/);
 assert.match(responseMessage.embeds[0].fields[0].name,/^Red •/);

 const events=await interact(2,{name:'events',options:[{name:'pokemon',value:'pikachu'},{name:'game',value:'bundle-sv'}]});
 assert.deepEqual(events,{type:5});
 assert.match(responseMessage.embeds[0].description,/Scarlet \/ Violet/);

 assert.equal((await complete('trainer','name','May')).data.choices[0].value,'may');
 const trainer=await interact(2,{name:'trainer',options:[{name:'name',value:'may'}]});
 assert.deepEqual(trainer,{type:5});
 assert.equal(responseMessage.flags,32768);
 const [container]=responseMessage.components;
 assert.equal(container.type,17);
 const trainerMenu=placeholder=>responseMessage.components[0].components.filter(c=>c.type===1).map(c=>c.components[0]).find(menu=>menu.placeholder===placeholder);
 const trainerClick=(placeholder,value)=>({custom_id:trainerMenu(placeholder).custom_id,values:[value]});
 const trainerGame=trainerClick('Choose a game','bundle-emerald');
 assert.equal((await interact(3,trainerGame,{userId:otherUser,message:responseMessage})).data.flags,64);
 assert.deepEqual(await interact(3,trainerGame,{message:responseMessage}),{type:6});
 const emeraldBattle=trainerMenu('Choose a battle').options.find(option=>option.label==='Rematch — Route 110');
 assert.deepEqual(await interact(3,trainerClick('Choose a battle',emeraldBattle.value),{message:responseMessage}),{type:6});
 assert.deepEqual(await interact(3,trainerClick('Choose your starter','torchic'),{message:responseMessage}),{type:6});
 assert.equal(responseMessage.components[0].type,17);
 assert.ok(responseMessage.components[0].components.some(component=>component.components?.[0].content?.includes('Marshtomp')));
 assert.equal(directoryReads,1);

 const pokemon=await interact(2,{name:'pokemon',options:[{name:'name',value:'pikachu'}]});
 assert.deepEqual(pokemon,{type:5});
 assert.equal(responseMessage.embeds[0].fields.find(field=>field.name==='Types').value,typeEmoji('electric'));
 assert.equal(responseMessage.embeds[0].thumbnail.url,'https://example.com/home/25.png');
 const [views]=responseMessage.components[0].components;
 const locations={custom_id:views.custom_id,values:['locations']};
 assert.equal((await interact(3,locations,{userId:otherUser,message:responseMessage})).data.flags,64);
 assert.deepEqual(await interact(3,locations,{message:responseMessage}),{type:6});
 assert.match(responseMessage.embeds[0].fields[0].name,/^🟥 Red ·/);
 const [games]=responseMessage.components[1].components;
 assert.deepEqual(await interact(3,{custom_id:games.custom_id,values:['bundle-rby']},{message:responseMessage}),{type:6});
 const [locationPagesAgain]=responseMessage.components.at(-1).components;
 assert.deepEqual(await interact(3,{custom_id:locationPagesAgain.custom_id,values:['2']},{message:responseMessage}),{type:6});
 assert.match(responseMessage.embeds[0].description,/Page 2 of 2/);
 const [locationViews]=responseMessage.components[0].components;
 assert.deepEqual(await interact(3,{custom_id:locationViews.custom_id,values:['evolutions']},{message:responseMessage}),{type:6});
 assert.deepEqual(responseMessage.embeds[0].fields,[{name:'Raichu',value:'Use Thunder Stone'}]);

 const item=await interact(2,{name:'item',options:[{name:'name',value:'thunder-stone'}]});
 assert.deepEqual(item,{type:5});
 assert.equal(responseMessage.embeds.length,1);
 assert.equal(responseMessage.embeds[0].title,'Thunder Stone');
 assert.match(responseMessage.embeds[0].thumbnail.url,/\/za\/thunderstone\.png$/);
 assert.match(responseMessage.embeds[0].description,/Bag description · Legends: Z-A.*\nA peculiar stone/);
 const pick=(position,value,userId)=>interact(3,{custom_id:responseMessage.components[position].components[0].custom_id,values:[value]},{userId,message:responseMessage});
 assert.deepEqual(responseMessage.components[0].components[0].options.map(option=>option.label),['Details','Where to Obtain']);
 assert.equal((await pick(0,'locations',otherUser)).data.flags,64);
 assert.deepEqual(await pick(0,'locations'),{type:6});
 assert.match(responseMessage.embeds[0].description,/Pokémon Legends: Z-A/);
 assert.deepEqual(await pick(1,'bundle-sv'),{type:6});
 assert.ok(responseMessage.embeds[0].fields.some(field=>field.name==='Item Printer'&&field.value.includes('The Indigo Disk')));
 const [itemPages]=responseMessage.components[2].components;
 assert.ok(itemPages.options.every(option=>!/^(Page |\d+$)/.test(option.label)));
 assert.deepEqual(await pick(2,itemPages.options.at(-1).value),{type:6});
 assert.ok(responseMessage.embeds[0].fields.some(field=>field.name==='Mesagoza'&&field.value==='Shop'));
 assert.deepEqual(await pick(1,'bundle-rby'),{type:6});
 assert.deepEqual(responseMessage.embeds[0].fields.map(field=>field.name),['Celadon Dept. Store']);
 assert.match(responseMessage.embeds[0].fields[0].value,/Red \/ Blue \/ Yellow/);
 assert.deepEqual(await pick(0,'details'),{type:6});
 assert.match(responseMessage.embeds[0].description,/Bag description · Red \/ Blue.*\nEvolves certain kinds/);

 const move=await interact(2,{name:'move',options:[{name:'name',value:'thunderbolt'}]});
 assert.deepEqual(move,{type:5});
 assert.equal(responseMessage.embeds.length,1);
 assert.match(responseMessage.embeds[0].description,/Legends: Z-A.*\nThe user attacks/);
 assert.equal(responseMessage.embeds[0].fields.find(field=>field.name==='Type').value,typeEmoji('electric'));
 assert.ok(responseMessage.embeds[0].fields.some(field=>field.name==='Cooldown'&&field.value==='8 s'));
 assert.equal((await pick(1,'bundle-b2w2',otherUser)).data.flags,64);
 assert.deepEqual(await pick(1,'bundle-b2w2'),{type:6});
 assert.match(responseMessage.embeds[0].description,/Black 2 \/ White 2.*\nA strong electric blast is loosed/);
 assert.ok(responseMessage.embeds[0].fields.some(field=>field.name==='Power'&&field.value==='95'));
 assert.deepEqual(await pick(1,'bundle-xy'),{type:6});
 assert.ok(responseMessage.embeds[0].fields.some(field=>field.name==='Power'&&field.value==='90'));
 assert.deepEqual(await pick(0,'learners'),{type:6});
 assert.deepEqual(await pick(1,'bundle-rby'),{type:6});
 assert.match(responseMessage.embeds[0].description,/Pikachu\*\* · Lv\. 26 \(Yellow\)/);
 assert.deepEqual(await pick(2,'4'),{type:6});
 const [learnPages]=responseMessage.components.at(-1).components;
 assert.ok(learnPages.options.every(option=>!/^(Page |\d+$)/.test(option.label)));
 const firstLearnPage=responseMessage.embeds[0].description;
 assert.deepEqual(await pick(3,learnPages.options.at(-1).value),{type:6});
 assert.notEqual(responseMessage.embeds[0].description,firstLearnPage);
 assert.deepEqual(await pick(0,'machines'),{type:6});
 assert.equal(responseMessage.embeds[0].fields[0].name,'TM24');
 assert.match(responseMessage.embeds[0].fields[0].value,/Vermilion Gym/);
 assert.deepEqual(await pick(1,'bundle-swsh'),{type:6});
 assert.equal(responseMessage.embeds[0].fields[0].name,'TR08');
 assert.deepEqual(await pick(1,'bundle-sv'),{type:6});
 const [itemLocation]=responseMessage.embeds[0].fields;
 assert.equal(itemLocation.name,'TM126');
 assert.match(itemLocation.value,/Chilling Waterhead · The Teal Mask/);
 assert.match(itemLocation.value,/Defeat Team Star Boss Eri/);
 assert.match(itemLocation.value,/Pachirisu Fur × 5/);

 const machine=(value,bundle)=>interact(2,{name:'tm',options:[...(bundle?machineGame(bundle):[]),{name:'name',value}]});
 assert.deepEqual(await machine('TM024','bundle-gsc'),{type:5});
 assert.equal(responseMessage.embeds[0].title,'TM24 — Dragon Breath');
 assert.match(responseMessage.embeds[0].description,/Bag description · Gold \/ Silver \/ Crystal.*\nA strong breath attack/);
 assert.match(responseMessage.embeds[0].fields[0].value,/Dragon Fang.*Gold \/ Silver/);
 assert.match(responseMessage.embeds[0].fields[0].value,/Dragon Shrine elder.*Crystal/);
 assert.equal(responseMessage.embeds[0].fields.find(field=>field.name==='Move Type').value,typeEmoji('dragon'));
 assert.equal((await pick(0,'learners',otherUser)).data.flags,64);
 assert.deepEqual(await pick(0,'learners'),{type:6});
 assert.equal(responseMessage.embeds.length,1);
 assert.match(responseMessage.embeds[0].description,/\*\*Charizard\*\*/);
 const [machinePages]=responseMessage.components[1].components;
 assert.ok(machinePages.options.every(option=>!/^(Page |\d+$)/.test(option.label)));
 assert.deepEqual(await pick(1,machinePages.options.at(-1).value),{type:6});
 assert.doesNotMatch(responseMessage.embeds[0].description,/\*\*Charizard\*\*/);
 assert.deepEqual(await machine('514'),{type:5});
 assert.equal(responseMessage.embeds[0].title,'TM24 — Thunderbolt');
 assert.match(responseMessage.embeds[0].description,/Bag description · FireRed \/ LeafGreen/);
 assert.match(responseMessage.embeds[0].fields[0].value,/Rocket Game Corner.*4,000 Coins/);
 assert.deepEqual(await machine('514','bundle-gsc'),{type:5});
 assert.match(responseMessage.content,/documented for Pokémon Gold\/Silver\/Crystal/);
 assert.deepEqual(await machine('1618','bundle-gsc'),{type:5});
 assert.equal(responseMessage.embeds[0].title,'HM03 — Surf');
 assert.match(responseMessage.embeds[0].fields[0].value,/Dance Theater/i);
 assert.deepEqual(await machine('1707','bundle-swsh'),{type:5});
 assert.equal(responseMessage.embeds[0].title,'TR08 — Thunderbolt');
 assert.match(responseMessage.embeds[0].fields[0].value,/Max Raid Battles/);
 assert.deepEqual(await machine('2024','bundle-sv'),{type:5});
 assert.match(responseMessage.embeds[0].description,/Move description · Scarlet \/ Violet/);
 assert.doesNotMatch(responseMessage.embeds[0].description,/N\/A/);
 assert.match(responseMessage.embeds[0].fields[0].value,/Defeat Team Star Boss Eri/);

 const ability=await interact(2,{name:'ability',options:[{name:'name',value:'intimidate'}]});
 assert.deepEqual(ability,{type:5});
 assert.match(responseMessage.embeds[0].description,/Scarlet\/Violet.*\n\n\*\*Scarlet \/ Violet\*\*\nThe Pokémon intimidates/);
 assert.match(responseMessage.embeds[0].fields.find(field=>field.name==='In Battle').value,/Guard Dog/);
 assert.match(responseMessage.embeds[0].fields.find(field=>field.name==='Outside Battle').value,/no documented field effect/);
 assert.equal((await pick(0,'regular',otherUser)).data.flags,64);
 assert.deepEqual(await pick(0,'regular'),{type:6});
 assert.match(responseMessage.embeds[0].description,/\*\*Growlithe\*\*/);
 assert.doesNotMatch(responseMessage.embeds[0].description,/\*\*Litten\*\*/);
 assert.deepEqual(await pick(0,'hidden'),{type:6});
 assert.match(responseMessage.embeds[0].description,/\*\*Litten\*\*/);
 assert.doesNotMatch(responseMessage.embeds[0].description,/\*\*Growlithe\*\*/);
 assert.deepEqual(await pick(0,'details'),{type:6});
 assert.deepEqual(await pick(1,'bundle-emerald'),{type:6});
 assert.match(responseMessage.embeds[0].description,/Lowers the foe’s ATTACK/);
 assert.match(responseMessage.embeds[0].fields.find(field=>field.name==='Outside Battle').value,/50%.*at least 5 levels lower/);
 assert.deepEqual(await pick(1,'bundle-gsc'),{type:6});
 assert.match(responseMessage.embeds[0].description,/predate Abilities/);

 assert.deepEqual((await complete('item','name','poké gear')).data.choices[0],{name:'Pokégear',value:'pokegear'});
 const gear=await interact(2,{name:'item',options:[{name:'name',value:'PokéGear'}]});
 assert.deepEqual(gear,{type:5});
 assert.equal(responseMessage.embeds.length,1);
 assert.match(responseMessage.embeds[0].fields.find(field=>field.name==='EXPN Card').value,/Lavender Radio Tower.*Machine Part/);
 assert.equal((await pick(0,'gyms',otherUser)).data.flags,64);
 assert.deepEqual(await pick(0,'gyms'),{type:6});
 assert.equal(responseMessage.components[2].components[0].options.length,16);
 assert.match(responseMessage.embeds[0].fields[0].value,/Department Store 4F.*Mondays/);
 assert.match(responseMessage.embeds[0].fields[1].value,/Saturday morning · 04:00–09:59/);
 assert.deepEqual(await pick(2,'Blue'),{type:6});
 assert.match(responseMessage.embeds[0].fields[0].value,/Daisy Oak.*seven massages/);
 assert.match(responseMessage.embeds[0].fields[1].value,/Sunday night/);
 assert.deepEqual(await pick(0,'radio'),{type:6});
 assert.match(responseMessage.embeds[0].fields.find(field=>field.name.includes('Hoenn Sound')).value,/Wednesday/);
 assert.match(responseMessage.embeds[0].fields.find(field=>field.name.includes('Sinnoh Sound')).value,/Thursday/);
 assert.deepEqual(await pick(1,'bundle-gsc'),{type:6});
 assert.equal(responseMessage.embeds[0].fields.find(field=>field.name.includes('Buena')).name,'Johto 10.5 · Buena’s Password (Crystal)');
 assert.deepEqual(await pick(0,'contacts'),{type:6});
 assert.equal(responseMessage.embeds[0].fields.some(field=>field.name==='Buena'),false);
 assert.deepEqual(await pick(2,'crystal'),{type:6});
 assert.match(responseMessage.embeds[0].fields.find(field=>field.name==='Buena').value,/30 Blue Card points/);

 const berry=(value,bundle)=>interact(2,{name:'berry',options:[...(bundle?machineGame(bundle):[]),{name:'name',value}]});
 assert.deepEqual((await complete('berry','name','sitrus')).data.choices,[]);
 assert.deepEqual((await complete('berry','game','emerald')).data.choices,[{name:'Pokémon Emerald',value:'bundle-emerald'}]);
 assert.deepEqual((await complete('berry','name','sitrus',machineGame('bundle-gsc'))).data.choices,[]);
 assert.deepEqual((await complete('berry','name','sitrus',machineGame('bundle-emerald'))).data.choices,[{name:'Sitrus Berry',value:'sitrus-berry'}]);
 assert.deepEqual(await berry('Sitrus Berry','bundle-emerald'),{type:5});
 assert.equal(responseMessage.embeds.length,1);
 assert.match(responseMessage.embeds[0].description,/Bag description · Emerald.*\nA hold item that restores 30 HP/);
 assert.match(responseMessage.embeds[0].fields[0].value,/restores 30 HP/);
 assert.match(responseMessage.embeds[0].fields[1].value,/Use from the Bag.*30 HP/);
 assert.match(responseMessage.embeds[0].fields[2].value,/Ready after 24 hours/);
 assert.equal((await pick(0,'contest',otherUser)).data.flags,64);
 assert.deepEqual(await pick(0,'contest'),{type:6});
 assert.match(responseMessage.embeds[0].fields[0].value,/Aspear Berry.*sourness 12.*\nRaises Toughness/);
 assert.deepEqual(await pick(1,'bundle-platinum'),{type:6});
 assert.match(responseMessage.embeds[0].fields[0].value,/Sourness 9 and smoothness 19.*\nRaises Toughness/);
 assert.deepEqual(await pick(0,'details'),{type:6});
 assert.match(responseMessage.embeds[0].fields[0].value,/25% of maximum HP/);
 assert.match(responseMessage.embeds[0].fields[2].value,/Ready after 32 hours/);
 assert.deepEqual(await pick(0,'locations'),{type:6});
 assert.match(responseMessage.embeds[0].fields[0].name,/Fuego Ironworks/);
 assert.deepEqual(await berry('gold-berry','bundle-gsc'),{type:5});
 assert.deepEqual(await pick(0,'locations'),{type:6});
 assert.equal(responseMessage.embeds[0].fields[0].name,'Ruins of Alph');
 assert.match(responseMessage.embeds[0].fields[0].value,/Crystal/);
 assert.deepEqual(await berry('10','bundle-pla'),{type:5});
 assert.match(responseMessage.embeds[0].fields[0].value,/50% of maximum HP/);
 assert.match(responseMessage.embeds[0].fields[1].value,/Max Potion/);
 assert.deepEqual(await berry('hyper-cheri','bundle-za'),{type:5});
 assert.match(responseMessage.embeds[0].description,/Mega Dimension/);
 assert.match(responseMessage.embeds[0].fields[1].value,/donut ingredient/);

 assert.deepEqual((await complete('nature','name','adam')).data.choices,[{name:'Adamant',value:'adamant'}]);
 const nature=value=>interact(2,{name:'nature',options:[{name:'name',value}]});
 const natureFields=()=>Object.fromEntries(responseMessage.embeds[0].fields.map(field=>[field.name,field.value]));
 assert.deepEqual(await nature('adamant'),{type:5});
 assert.equal(responseMessage.embeds.length,1);
 assert.equal(responseMessage.embeds[0].title,'Adamant Nature');
 assert.match(natureFields()['Stat Effects'],/\+10% Attack.*−10% Sp\. Atk/);
 assert.match(natureFields()['Flavor Preferences'],/Likes\*\* Spicy.*Dislikes\*\* Dry/);
 const [natureMenu]=responseMessage.components[0].components;
 assert.equal(natureMenu.type,3);
 assert.equal(natureMenu.options.length,19);
 assert.deepEqual(natureMenu.options[0],{value:'overview',label:'Overview',default:true});
 assert.ok(natureMenu.options.slice(1).every(option=>option.label.startsWith('Pokémon ')&&option.emoji?.name));
 const natureOption=(value,menu=natureMenu)=>menu.options.find(option=>option.value===value);
 assert.deepEqual(natureOption('bundle-hgss').emoji,{id:emojiIds['bundle-hgss'],name:'rd_bundle_hgss'});
 assert.deepEqual(natureOption('bundle-emerald').emoji,{id:emojiIds.emerald,name:'rd_emerald'});
 assert.deepEqual(natureOption('bundle-za').emoji,{id:emojiIds['legends-za'],name:'rd_legends_za'});
 assert.deepEqual(natureOption('bundle-bdsp').emoji,{name:'🟦'});
 assert.equal((await pick(0,'bundle-emerald',otherUser)).data.flags,64);
 assert.equal((await pick(0,'bundle-gsc')).data.content,'Unknown control.');
 assert.deepEqual(await pick(0,'bundle-emerald'),{type:6});
 assert.equal(responseMessage.embeds[0].description,'Pokémon Emerald');
 assert.deepEqual(natureOption('bundle-emerald',responseMessage.components[0].components[0]),{
  ...natureOption('bundle-emerald'),default:true,
 });
 assert.match(natureFields()['Battle Palace'],/Attack 38%.*Defense 31%.*\n.*Attack 70%/);
 assert.match(natureFields()['Breeding with an Everstone'],/female parent or Ditto.*50%/);
 assert.match(natureFields().Synchronize,/50%/);
 assert.equal(natureFields()['Matching Mint'],undefined);
 assert.deepEqual(await pick(0,'bundle-lgpe'),{type:6});
 assert.match(natureFields()['Madam Celadon'],/midnight.*\*\*Red\*\* first and \*\*Blue\*\* second/);
 assert.deepEqual(await pick(0,'bundle-sv'),{type:6});
 assert.match(natureFields()['Matching Mint'],/Adamant Mint.*\n.*Chansey Supply.*20,000.*six Gym Badges/);
 assert.match(natureFields()['Toxel Evolution'],/Amped Form Toxtricity/);
 assert.ok(!natureFields().Synchronize);
 assert.deepEqual(await pick(0,'bundle-za'),{type:6});
 assert.match(natureFields()['Matching Mint'],/Lumiose City.*Rouge Sector 1/);
 assert.deepEqual(await nature('1'),{type:5});
 assert.equal(natureFields()['Stat Effects'],'Neutral stat modifiers');
 assert.equal(natureFields()['Flavor Preferences'],'Neutral flavor preferences');
 assert.deepEqual(await pick(0,'bundle-lgpe'),{type:6});
 assert.match(natureFields()['Madam Celadon'],/\*\*Red\*\* first and \*\*Red\*\* second/);
 assert.deepEqual(await pick(0,'bundle-swsh'),{type:6});
 assert.match(natureFields()['Matching Mint'],/Serious Mint.*\n.*Wyndon Battle Tower for 50 BP/);
 assert.deepEqual(await pick(0,'overview'),{type:6});
 assert.ok(!natureFields()['Matching Mint']);

 assert.deepEqual((await complete('type','name','fai')).data.choices,[{name:'Fairy',value:'fairy'}]);
 assert.deepEqual((await complete('type','name','shadow')).data.choices,[]);
 const lookupType=value=>interact(2,{name:'type',options:[{name:'name',value}]});
 assert.deepEqual(await lookupType('fairy'),{type:5});
 assert.equal(responseMessage.embeds.length,1);
 assert.equal(responseMessage.embeds[0].title,'Type Matchups');
 assert.ok(responseMessage.embeds[0].description.includes(typeEmoji('fairy')));
 assert.ok(responseMessage.embeds[0].fields[0].value.includes(typeEmoji('dragon')));
 const [typeGames]=responseMessage.components[1].components;
 assert.equal(typeGames.options[0].value,'bundle-xy');
 assert.deepEqual(typeGames.options.at(-1).emoji,{id:emojiIds['legends-za'],name:'rd_legends_za'});
 assert.equal((await pick(1,'bundle-sv',otherUser)).data.flags,64);
 assert.deepEqual(await pick(1,'bundle-sv'),{type:6});
 assert.deepEqual(await pick(0,'pokemon'),{type:6});
 assert.equal(responseMessage.embeds[0].title,'Pokémon by Type');
 const [pokemonRanges]=responseMessage.components[2].components;
 assert.ok(pokemonRanges.options.every(option=>!/^(Page |\d+$)/.test(option.label)));
 assert.deepEqual(await pick(2,pokemonRanges.options[1].value),{type:6});
 assert.equal(responseMessage.components[2].components[0].options[1].default,true);
 assert.deepEqual(await lookupType('17'),{type:5});
 assert.deepEqual(await pick(0,'moves'),{type:6});
 assert.deepEqual(await pick(2,'special'),{type:6});
 assert.match(responseMessage.embeds[0].description,/\[Dark Void\].*· Special/);
 assert.deepEqual(await pick(1,'bundle-gsc'),{type:6});
 assert.match(responseMessage.embeds[0].description,/\[Bite\].*· Special/);
 assert.deepEqual(await pick(1,'bundle-hgss'),{type:6});
 assert.deepEqual(await pick(2,'physical'),{type:6});
 assert.match(responseMessage.embeds[0].description,/\[Bite\].*· Physical/);

 const eevee=(await complete('evolution','name','eevee')).data.choices[0];
 assert.equal(eevee.value,'67');
 assert.deepEqual(await interact(2,{name:'evolution',options:[{name:'name',value:eevee.value}]}),{type:5});
 assert.equal(responseMessage.flags,32768);
 assert.equal(responseMessage.components.length,1);
 const evolutionChildren=()=>responseMessage.components[0].components;
 const evolutionGames=()=>evolutionChildren().find(row=>row.type===1).components[0];
 assert.deepEqual(evolutionGames().options.at(-1).emoji,{id:emojiIds['legends-za'],name:'rd_legends_za'});
 const pickEvolution=(game,userId)=>interact(3,{custom_id:evolutionGames().custom_id,values:[game]},{userId,message:responseMessage});
 assert.equal((await pickEvolution('bundle-dp',otherUser)).data.flags,64);
 assert.deepEqual(await pickEvolution('bundle-dp'),{type:6});
 const branch=name=>evolutionChildren().find(row=>row.type===9&&row.components[0].content.includes('['+name+']'));
 assert.match(branch('Leafeon').components[0].content,/Moss Rock \(Eterna Forest\)/);
 assert.match(branch('Leafeon').accessory.media.url,/\/470\.png$/);
 assert.deepEqual(await pickEvolution('bundle-swsh'),{type:6});
 assert.match(branch('Leafeon').components[0].content,/Use Leaf Stone/);
 assert.equal(evolutionChildren().filter(row=>row.type===9).length,9);

 assert.deepEqual((await complete('breeding','name','field')).data.choices,[{name:'Field',value:'ground'}]);
 assert.deepEqual((await complete('breeding','name','dragon')).data.choices,[{name:'Dragon',value:'dragon'}]);
 assert.deepEqual(await interact(2,{name:'breeding',options:[{name:'name',value:'dragon'}]}),{type:5});
 assert.equal(responseMessage.embeds.length,1);
 assert.match(responseMessage.embeds[0].fields.find(field=>field.name==='Where to Picnic').value,/basket/);
 assert.match(responseMessage.embeds[0].fields.find(field=>field.name==='Egg Moves').value,/Mirror Herb/);
 const [breedingGames]=responseMessage.components[1].components;
 assert.deepEqual(breedingGames.options.find(option=>option.value==='bundle-hgss').emoji,{
  id:emojiIds['bundle-hgss'],name:'rd_bundle_hgss',
 });
 assert.equal((await pick(1,'bundle-hgss',otherUser)).data.flags,64);
 assert.deepEqual(await pick(1,'bundle-hgss'),{type:6});
 assert.match(responseMessage.embeds[0].fields.find(field=>field.name==='Where to Breed').value,/Route 34 Day Care/);
 assert.deepEqual(await pick(0,'pokemon'),{type:6});
 assert.match(responseMessage.embeds[0].description,/\[Charmander\].*Monster \/ Dragon/);
 assert.deepEqual(await pick(1,'bundle-sv'),{type:6});
 const [breedingPages]=responseMessage.components[2].components;
 assert.ok(breedingPages.options.every(option=>!/^(Page |\d+$)/.test(option.label)));
 assert.deepEqual(await pick(2,breedingPages.options.at(-1).value),{type:6});
 assert.ok(responseMessage.components[2].components[0].options.at(-1).default);

 assert.deepEqual((await complete('form','name','wash rotom')).data.choices,[{name:'Wash Rotom',value:'rotom-wash'}]);
 assert.deepEqual((await complete('form','name','caterpie')).data.choices,[]);
 assert.equal((await complete('pokemon','name','caterpie')).data.choices[0].value,'caterpie');
 const rotomForms=(await complete('form','name','rotom')).data.choices;
 assert.deepEqual(rotomForms.map(choice=>choice.value).sort(),[
  'rotom','rotom-fan','rotom-frost','rotom-heat','rotom-mow','rotom-wash',
 ]);
 assert.deepEqual(await interact(2,{name:'form',options:[{name:'name',value:'rotom-wash'}]}),{type:5});
 assert.equal(responseMessage.embeds.length,1);
 assert.equal(responseMessage.embeds[0].title,'#0479 — Wash Rotom');
 const [formGames]=responseMessage.components[0].components;
 assert.deepEqual(formGames.options.at(-1).emoji,{id:emojiIds['legends-za'],name:'rd_legends_za'});
 assert.equal((await pick(0,'bundle-platinum',otherUser)).data.flags,64);
 assert.deepEqual(await pick(0,'bundle-platinum'),{type:6});
 const formFields=()=>Object.fromEntries(responseMessage.embeds[0].fields.map(field=>[field.name,field.value]));
 assert.equal(formFields().Typing,typeEmoji('electric')+' / '+typeEmoji('ghost'));
 assert.match(formFields()['How to Get This Form'],/Secret Key/);
 assert.deepEqual(await pick(0,'bundle-bw'),{type:6});
 assert.equal(formFields().Typing,typeEmoji('electric')+' / '+typeEmoji('water'));
 assert.match(formFields()['How to Get This Form'],/Shopping Mall Nine/);
 assert.deepEqual(await pick(0,'bundle-sv'),{type:6});
 assert.match(formFields()['Pokédex Entries'],/Scarlet.*\n.*floods.*\n\n.*Violet.*\n.*discontinued/);

 assert.deepEqual(await interact(2,{name:'lookup',options:[{name:'category',value:'move'},{name:'name',value:'thunderbolt'}]}),{type:5});
 assert.equal(responseMessage.embeds[0].fields.find(field=>field.name==='Type').value,typeEmoji('electric'));

 assert.deepEqual(await interact(2,{name:'trainer',options:[{name:'name',value:'iono'}]}),{type:5});
 assert.equal(responseMessage.flags,32768);
 assert.deepEqual(trainerMenu('Choose a game').options.map(option=>option.value),['bundle-sv']);
 assert.equal(trainerMenu('Choose your starter'),undefined);
 assert.ok(responseMessage.components[0].components.some(row=>row.type===9&&row.components[0].content.includes('**Tera type:** '+typeEmoji('electric')+'\n')));
});
