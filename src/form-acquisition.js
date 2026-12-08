import {label} from '../public/catalog.js';

// Rotom's Room, the Rotom Catalog, and the five household appliances.
// https://bulbapedia.bulbagarden.net/wiki/Rotom_(Pokémon)#Form_data
const rotomAppliances={
 'rotom-heat':['microwave oven','Overheat','Mechanical Box'],
 'rotom-wash':['washing machine','Hydro Pump','Mechanical Tub'],
 'rotom-frost':['refrigerator','Blizzard','Mechanical Cabinet'],
 'rotom-fan':['electric fan','Air Slash','Mechanical Pinwheel'],
 'rotom-mow':['lawn mower','Leaf Storm','Mechanical Circular Saw'],
};
const rotomRooms={
 platinum:'Use the event-distributed Secret Key in the Team Galactic Eterna Building to enter Rotom’s Room.',
 hgss:'Lead with Rotom as your walking Pokémon and enter the broken elevator in Silph Co. in Saffron City.',
 bw:'Take Rotom to the appliance boxes in the basement of Shopping Mall Nine on Route 9.',
 b2w2:'Take Rotom to the appliance boxes in the basement of Shopping Mall Nine on Route 9.',
 xy:'Take Rotom to the appliance boxes on the second floor of Professor Sycamore’s lab in Lumiose City.',
 oras:'Take Rotom to the appliance boxes in Professor Birch’s lab in Littleroot Town.',
 sm:'Take Rotom to the appliance boxes in the basement of Professor Kukui’s lab in Hau’oli Outskirts.',
 usum:'Take Rotom to the appliance boxes in the basement of Professor Kukui’s lab in Hau’oli Outskirts.',
 bdsp:'Catch Rotom in the Old Chateau for the Secret Key, then use it to enter Rotom’s Room in the Team Galactic Eterna Building. The form unlocks in the Rotom Catalog after the first change.',
};
const rotomCatalog={
 swsh:'Defeat the League Staff member in a house in Wyndon to get the Rotom Catalog.',
 sv:'After obtaining Rotom, win the Rotom Catalog at the Porto Marinada auction.',
 za:'Get the Rotom Catalog from Lyons in Side Mission 170, “Rotom Showcase!”, in Mega Dimension.',
};
const deoxysMeteorites={
 dp:'Veilstone City',
 platinum:'Veilstone City',
 hgss:'Route 3',
 bw:'Nacrene Museum in Nacrene City',
 b2w2:'Nacrene Museum in Nacrene City',
 xy:'the Fossil Lab in Ambrette Town',
 oras:'Professor Cozmo’s house in Fallarbor Town',
 sm:'Hokulani Observatory on Mount Hokulani',
 usum:'Hokulani Observatory on Mount Hokulani',
 bdsp:'Veilstone City',
};
const nectars={
 'oricorio-baile':'Red Nectar','oricorio-pom-pom':'Yellow Nectar','oricorio-pau':'Pink Nectar','oricorio-sensu':'Purple Nectar',
};
const oricorioPack={
 sm:'Find the nectars in the island meadows. The color determines the style.',
 usum:'Find the nectars in the island meadows. The color determines the style.',
 sv:'Buy Nectar from Delibird Presents after earning three Gym Badges.',
};
const furfrouTrimmers={
 xy:'Friseur Furfrou on Vernal Avenue in Lumiose City',
 oras:'the Pokémon Fan Club in Slateport City',
 sm:'the salon in Malie City',
 usum:'the salons in Malie City and Hau’oli City',
 za:'Mirte in Jaune Sector 6 after completing “Becoming a Furfrou Trimmer”',
};
const megaStones={
 'charizard-mega-x':'Charizardite X','charizard-mega-y':'Charizardite Y',
 'mewtwo-mega-x':'Mewtwonite X','mewtwo-mega-y':'Mewtwonite Y',
 'venusaur-mega':'Venusaurite','blastoise-mega':'Blastoisinite','gengar-mega':'Gengarite',
 'lucario-mega':'Lucarionite','lucario-mega-z':'Lucarionite Z','zygarde-mega':'Zygardite',
};

function applianceAcquisition(form,game){
 const [appliance,move,hisuiItem]=rotomAppliances[form];
 const room=rotomRooms[game];
 let how;
 if(game==='pla')how='Buy the '+hisuiItem+' from Ginter of the Ginkgo Guild when it is in stock, then let Rotom possess it in your quarters in Jubilife Village.';
 else if(rotomCatalog[game])how=rotomCatalog[game]+' Use it on Rotom and select the '+appliance+'.';
 else if(room)how=room+' Let Rotom possess the '+appliance+'.';
 if(!how)return null;
 const signature=game==='za'?'Use the move reminder after changing forms to teach '+move+'.':'Rotom learns '+move+' when it changes into this form.';
 return {how,extra:{name:'Form Move · '+move,value:signature}};
}

function deoxysAcquisition(form,game){
 if(game==='rs')return 'Deoxys takes Normal Forme in Ruby and Sapphire. Import one by trade from a compatible Generation III game.';
 if(game==='emerald')return 'Deoxys takes Speed Forme in Emerald. The AuroraTicket event unlocked the encounter at Birth Island.';
 if(game==='frlg'){
  const edition=form==='deoxys-attack'?'FireRed':'LeafGreen';
  return 'Deoxys takes this Forme in '+edition+'. The AuroraTicket event unlocked the encounter at Birth Island.';
 }
 if(game==='sv')return 'After obtaining Deoxys, win the Meteorite at the Porto Marinada auction. Use it on Deoxys to cycle through its Formes.';
 const where=deoxysMeteorites[game];
 return where?'With Deoxys in your party, interact with the meteorite at '+where+' to change its Forme.':null;
}

function megaAcquisition(form,species,game){
 const stone=megaStones[form]??'its matching Mega Stone';
 const ray=species==='rayquaza';
 if(game==='za')return 'Fill the Mega Gauge in battle, then activate Mega Evolution. '+(ray?'Rayquaza must know Dragon Ascent.':'Equip '+stone+' on '+label(species)+'.');
 if(game==='lgpe')return 'Keep '+stone+' in your Bag and select Mega Evolution when choosing a move in battle.';
 return ray?'With a Key Stone and Mega Evolution unlocked, use Mega Evolution in battle when Rayquaza knows Dragon Ascent.':
  'With a Key Stone and Mega Evolution unlocked, have '+label(species)+' hold '+stone+' and select Mega Evolution in battle.';
}

export function formAcquisition(form,species,kind,game){
 if(!game)return null;
 if(Object.hasOwn(rotomAppliances,form))return applianceAcquisition(form,game);
 if(species==='deoxys')return {how:deoxysAcquisition(form,game)};
 if(Object.hasOwn(nectars,form))return {how:['Use '+nectars[form]+' on Oricorio to change its style.',oricorioPack[game]].filter(Boolean).join(' ')};
 if(species==='furfrou'&&furfrouTrimmers[game]){
  if(form==='furfrou-natural')return {how:'Furfrou’s usual appearance is its Natural Form.'};
  return {how:'Have Furfrou groomed at '+furfrouTrimmers[game]+' for ₽500. Choose the '+label(form.replace('furfrou-',''))+' Trim.'};
 }
 if(species==='castform'&&kind==='battle'){
  const weather={'castform-sunny':'harsh sunlight','castform-rainy':'rain','castform-snowy':'hail'}[form];
  if(weather)return {how:'Castform’s Forecast Ability activates in '+weather+' to give it this form in battle.'};
 }
 if(species==='ogerpon'){
  const mask=form.replace(/^ogerpon-?/,'').replace(/-mask|-tera/g,'');
  const held=mask&&mask!=='teal'?'Give Ogerpon the '+label(mask)+' Mask to hold.':'The Teal Mask is Ogerpon’s standard form.';
  return {how:held+' Ogerpon and its masks are obtained in The Teal Mask story.',
   extra:{name:'Ivy Cudgel',value:'Ivy Cudgel takes the type of Ogerpon’s mask.'}};
 }
 if(form==='kyogre-primal'||form==='groudon-primal'){
  return {how:'Have '+label(species)+' hold the '+(species==='kyogre'?'Blue Orb':'Red Orb')+' to trigger Primal Reversion when it enters battle.'};
 }
 if(kind==='mega')return {how:megaAcquisition(form,species,game)};
 if(kind==='gmax'){
  const soup=species==='melmetal'?'Use the Gigantamax-capable Melmetal distributed through Pokémon HOME.':
   'Give an eligible '+label(species)+' Max Soup on the Isle of Armor to add the Gigantamax Factor.'+
   (species==='urshifu'?' Urshifu’s soup also requires Max Honey.':'');
  return {how:soup+' Choose Dynamax in a battle where it is available.'};
 }
 if(form==='palafin-hero')return {how:'In battle, switch Palafin out to activate Zero to Hero. It returns in Hero Form.'};
 if(form==='pichu-spiky-eared')return {how:'Take the event Pikachu-colored Pichu to the Ilex Forest shrine to meet Spiky-eared Pichu.'};
 if(form==='zygarde-complete'){
  return {how:game==='za'?'In battle, 10% or 50% Forme Zygarde becomes Complete Forme at half HP or below.':
   'Use a 10% or 50% Forme Zygarde with Power Construct. It becomes Complete Forme in battle when its HP drops below half.'};
 }
 if(species==='vivillon'){
  if(form==='vivillon-poke-ball')return {how:'Obtain a Poké Ball Pattern Vivillon through a distribution or from a compatible game by trade or transfer.'};
  const pattern=label(form.replace('vivillon-',''));
  if(game==='sv')return {how:form==='vivillon-fancy'?'Wild Vivillon normally have the Fancy Pattern.':
   'Receive a postcard from the region for the '+pattern+' Pattern through the game’s postcard feature, then catch Vivillon while the pattern is active.'};
  if(game==='za'){
   const how={meadow:'Catch Vivillon in Lumiose City, or evolve a Scatterbug or Spewpa caught there.',
    garden:'Catch Vivillon in Hyperspace Lumiose in Mega Dimension, or evolve a Scatterbug or Spewpa caught there.',
    marine:'Evolve the Spewpa from Side Mission 021, “Spewpa in the Museum!”.'}[form.replace('vivillon-','')];
   return {how:how??'Obtain this pattern through a compatible transfer or distribution.'};
  }
  if(form==='vivillon-fancy')return {how:'Obtain the Fancy Pattern from a compatible distribution or trade.'};
  return {how:'Evolve Spewpa from a save file set to the region for the '+pattern+' Pattern, or trade for this pattern.'};
 }
 return null;
}
