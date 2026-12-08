import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {formResult} from '../src/discord-form.js';

const catalog=JSON.parse(await readFile(new URL('../public/discord-forms.json',import.meta.url),'utf8'));
const evolutions=JSON.parse(await readFile(new URL('../public/discord-evolutions.json',import.meta.url),'utf8'));
const assets={fetch:async request=>Response.json(new URL(request.url).pathname.includes('evolutions')?evolutions:catalog)};
const origin='https://example.com';
const owner='12345';
const typeEntries=(...types)=>types.map((name,index)=>({slot:index+1,type:{name}}));
const stats=(...values)=>['hp','attack','defense','special-attack','special-defense','speed'].map((name,index)=>({stat:{name},base_stat:values[index]}));
const names=name=>[{name,language:{name:'en'}}];
const flavor=(version,flavor_text)=>({version:{name:version},language:{name:'en'},flavor_text});
const fields=message=>Object.fromEntries(message.embeds[0].fields.map(field=>[field.name,field.value]));

function fixture(key,form,pokemon,species,locations=[]){
 const [formId,pokemonId,speciesKey]=catalog.forms[key];
 return {
  dex:{lookup:async (category,input)=>{
   assert.equal(category,'pokemon-form');
   assert.equal(input,key);
   return {data:{name:key,id:formId,...form}};
  }},
  get:async path=>{
   if(path==='pokemon/'+pokemonId+'/')return pokemon;
   if(path==='pokemon-species/'+speciesKey+'/')return species;
   assert.fail('Unexpected PokéAPI path '+path);
  },
  locations:async()=>({locations}),
 };
}

test('Wash Rotom shows historical typing, version-specific Pokédex entries and its appliance',async()=>{
 const types=typeEntries('electric','water');
 const art='https://example.com/wash.png';
 const api=fixture('rotom-wash',{types,names:names('Wash Rotom'),sprites:{other:{home:{front_default:art}}}},{
  name:'rotom-wash',types,stats:stats(50,65,107,105,107,86),height:3,weight:3,
  past_types:[{generation:{name:'generation-iv'},types:typeEntries('electric','ghost')}],
  abilities:[{slot:1,ability:{name:'levitate'}}],
 },{id:479,flavor_text_entries:[flavor('platinum','Platinum species entry')]});
 const result=async (query,game)=>formResult(api,assets,query,origin,owner,{game});
 const platinum=await result('Wash Rotom','bundle-platinum');
 assert.equal(platinum.embeds.length,1);
 assert.equal(platinum.embeds[0].thumbnail.url,art);
 assert.equal(fields(platinum).Typing,'Electric / Ghost');
 assert.equal(fields(platinum).Abilities,'Levitate');
 assert.match(fields(platinum)['Base Stats · 520 total'],/\*\*Sp\. Atk\*\* 105/);
 assert.match(fields(platinum)['Pokédex Entries · Species'],/Platinum species entry/);
 assert.match(fields(platinum)['How to Get This Form'],/Secret Key.*Eterna Building.*washing machine/);
 const gameOptions=platinum.components[0].components[0].options;
 assert.ok(gameOptions.every(option=>option.emoji?.name));
 assert.equal(gameOptions[0].value,'bundle-platinum');
 assert.equal(gameOptions.find(option=>option.default).value,'bundle-platinum');
 const bw=await result('10059','bundle-bw');
 assert.equal(fields(bw).Typing,'Electric / Water');
 assert.match(fields(bw)['How to Get This Form'],/Shopping Mall Nine/);
 const sv=await result('rotom-wash','bundle-sv');
 assert.match(fields(sv)['Pokédex Entries'],/Scarlet.*\n.*floods the surrounding area.*\n\n.*Violet.*\n.*discontinued/);
 assert.match(fields(sv)['How to Get This Form'],/Rotom Catalog.*Porto Marinada/);
 const za=await result('rotom-wash','bundle-za');
 assert.match(fields(za)['How to Get This Form'],/Side Mission 170.*Mega Dimension/);
 assert.match(fields(za)['Form Move · Hydro Pump'],/move reminder/);
 assert.equal(fields(za).Abilities,undefined);
});

test('base stats use the selected generation and recorded acquisitions keep their edition',async()=>{
 const types=typeEntries('electric');
 const api=fixture('pikachu',{types},{
  name:'pikachu',types,stats:stats(35,55,40,50,50,90),
  past_stats:[
   {generation:{name:'generation-v'},stats:[{stat:{name:'defense'},base_stat:30}]},
   {generation:{name:'generation-i'},stats:[{stat:{name:'special'},base_stat:50}]},
  ],
 },{id:25,flavor_text_entries:[]},[
  {game:'red',location:'viridian-forest-area',method:'walk'},
  {game:'scarlet',location:'south-province-area-two',method:'walk'},
 ]);
 const rby=fields(await formResult(api,assets,'pikachu',origin,owner,{game:'bundle-rby'}));
 assert.match(rby['Base Stats · 260 total'],/\*\*Defense\*\* 30.*\n\*\*Special\*\* 50/);
 assert.doesNotMatch(rby['Base Stats · 260 total'],/Sp\. Def/);
 assert.match(rby['How to Get This Form'],/Viridian Forest/);
 assert.doesNotMatch(rby['How to Get This Form'],/South Province/);
});

test('battle and cosmetic forms use their own acquisition and artwork',async()=>{
 const megaTypes=typeEntries('fire','dragon');
 const mega=fixture('charizard-mega-x',{types:megaTypes},{types:megaTypes,stats:stats(78,130,111,130,85,100)},{id:6});
 const card=await formResult(mega,assets,'charizard-mega-x',origin,owner,{game:'bundle-lgpe'});
 assert.match(card.embeds[0].description,/Mega Evolution · Temporary battle form/);
 assert.match(fields(card)['How to Get This Form'],/Charizardite X in your Bag/);
 assert.equal(fields(card).Typing,'Fire / Dragon');
 assert.ok(card.components[0].components[0].options.every(option=>option.value!=='bundle-sv'));
 const bugTypes=typeEntries('bug','flying');
 const art='https://example.com/polar.png';
 const vivillon=fixture('vivillon-polar',{types:bugTypes,sprites:{front_default:art}},{
  name:'vivillon',types:bugTypes,sprites:{other:{home:{front_default:'https://example.com/meadow.png'}}},
 },{id:666});
 const polar=await formResult(vivillon,assets,'vivillon-polar',origin,owner,{game:'bundle-sv'});
 assert.equal(polar.embeds[0].thumbnail.url,art);
 assert.match(fields(polar)['How to Get This Form'],/postcard.*Polar Pattern/);
});
