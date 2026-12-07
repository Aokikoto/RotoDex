// Main-series field mechanics summarized from Bulbapedia's individual Ability articles.
const emeraldToAlola='emerald dp platinum hgss bw b2w2 xy oras sm usum'.split(' ');
const johto='hgss';
const lowLevel='With this Pokémon in the lead slot, a random wild encounter is skipped 50% of the time if the wild Pokémon would be at least 5 levels lower. A fainted lead still works.';
const highLevel='A lead Pokémon with this Ability gives a 50% chance to force a wild encounter to the top of its level range.';
const moreItems='A lead Pokémon with this Ability increases common and rare wild held-item rates from 50%/5% to 60%/20%.';
const fewerEncounters='With this Pokémon in the lead slot, the random wild encounter rate is halved.';
const hatch='An egg takes half as many cycles to hatch while a Pokémon with this Ability is in the party. The effect does not stack with other egg-hatching Abilities.';
const noFieldEffect='This Ability has no documented field effect in these games.';

function dominantType(type,bundle){
 return 'A lead Pokémon with this Ability gives a '+(bundle==='swsh'?'51%':'50%')+' chance to force a '+type+'-type encounter when one is available.';
}

export function abilityFieldEffect(key,bundle,generation){
 const older=emeraldToAlola.includes(bundle);
 const classic=older||bundle==='bdsp';
 if(['flame-body','magma-armor'].includes(key)&&classic||['flame-body','magma-armor','steam-engine'].includes(key)&&generation>=8)return hatch;
 if(key==='pickup')return 'After winning a battle, each Pokémon with Pickup that is not holding an item has a 10% chance to find one, even while fainted. '+(generation>=4||bundle==='emerald'?'The pool of items depends on its level.':'The game uses a fixed pool of items.');
 if(key==='honey-gather')return 'After a win, a Pokémon with Honey Gather that is not holding an item can find Honey. Its chance starts at 5% and rises by 5 percentage points every 10 levels, up to 50%.';
 if(key==='intimidate'||key==='keen-eye'){
  if(key==='keen-eye'&&bundle===johto)return lowLevel+' Rock Smash also has a 5-percentage-point increase in item drop chance.';
  return older?lowLevel:noFieldEffect;
 }
 if(['hustle','pressure','vital-spirit'].includes(key)&&classic)return highLevel;
 if(key==='compound-eyes'&&(classic||bundle==='swsh'))return moreItems+(generation===5?' In dark grass, the three item rates become 60%/20%/5%.':'');
 if(key==='super-luck'&&generation===8)return moreItems;
 if(key==='cute-charm'&&(classic||bundle==='swsh'))return 'A lead Pokémon with Cute Charm has a '+(bundle==='swsh'?'66%':'66.7%')+' chance to force a wild Pokémon of the opposite gender when possible.'+(generation===4?' In these games it can also affect shininess, depending on Trainer ID values.':'');
 if(key==='synchronize'){
  if(bundle==='swsh')return 'A lead Pokémon with Synchronize guarantees a matching Nature for ordinary wild encounters. Static encounters, Max Raids and gifts are excluded.';
  if(bundle==='bdsp')return 'Entering a Grand Underground Pokémon Hideaway with a Synchronize lead makes the wild Pokémon inside match its Nature.';
  if(older)return 'A lead Pokémon with Synchronize gives ordinary wild Pokémon a 50% chance of inheriting its Nature.'+
   (bundle==='usum'?' Most non-Egg gifts also match its Nature, except Mystery Gifts.':bundle==='oras'||bundle==='sm'?' Non-Egg gifts in the No Eggs Discovered group also match its Nature, except Mystery Gifts.':'');
 }
 if(['flash-fire','harvest','lightning-rod','storm-drain'].includes(key)&&(bundle==='swsh'||bundle==='bdsp')){
  return dominantType({'flash-fire':'Fire',harvest:'Grass','lightning-rod':'Electric','storm-drain':'Water'}[key],bundle);
 }
 if(key==='lightning-rod'&&bundle==='emerald')return 'Registered Trainers call twice as often through the PokéNav Match Call feature when this Pokémon leads the party.';
 if(key==='static'&&(classic||bundle==='swsh'))return dominantType('Electric',bundle);
 if(key==='magnet-pull'&&(classic||bundle==='swsh'))return dominantType('Steel',bundle)+(bundle===johto?' Rock Smash also increases the item drop chance by 5 percentage points.':'');
 if(key==='infiltrator'&&bundle==='swsh')return 'A lead Pokémon with this Ability reduces the chance of a random encounter by 87.5%.';
 if(['stench','white-smoke','quick-feet'].includes(key)){
  if(bundle==='swsh')return 'A lead Pokémon with this Ability reduces hidden encounter chance by 87.5%.';
  if(classic||key==='stench'&&generation===3)return fewerEncounters;
 }
 if(['arena-trap','illuminate','no-guard'].includes(key)){
  if(bundle==='swsh')return 'A lead Pokémon with this Ability doubles the rate of '+(key==='arena-trap'?'hidden':'random')+' encounters.';
  if(classic||key==='illuminate'&&generation===3)return 'A lead Pokémon with this Ability doubles the random wild encounter rate.'+(key==='illuminate'&&bundle===johto?' It also increases the Rock Smash encounter rate.':'');
 }
 if(['sand-veil','snow-cloak'].includes(key)&&classic)return fewerEncounters+' Applies in '+(key==='sand-veil'?'sandstorms.':'hail.');
 if(['sticky-hold','suction-cups'].includes(key)&&[...emeraldToAlola,'swsh'].includes(bundle)&&!['dp','platinum'].includes(bundle)){
  return 'Bites occur more often while fishing with this Pokémon leading the party.'+(bundle===johto&&key==='suction-cups'?' Rock Smash also increases the item drop chance by 5 percentage points.':'');
 }
 if(['serene-grace','super-luck'].includes(key)&&bundle===johto)return 'An item found while using Rock Smash shifts to the next item on the game’s list, except for the 5% item.';
 if(key==='hyper-cutter'&&bundle==='emerald')return 'Cut clears tall grass two squares away instead of one square when this Pokémon uses it in the field.';
 if(key==='swarm'&&bundle==='emerald')return 'Wild Pokémon cries play twice as often in the overworld when this Pokémon leads the party.';
 return noFieldEffect;
}

export function battleEffectOverride(key,generation){
 if(key!=='intimidate')return '';
 const introduction='When this Pokémon enters battle, it lowers adjacent opponents’ Attack by one stage. A target behind a Substitute is unaffected.';
 const gained=generation>=4?' It can also trigger when the Pokémon gains the Ability during battle.':'';
 const immune=generation>=8?' Inner Focus, Oblivious, Own Tempo and Scrappy block Intimidate. Rattled can trigger when hit by Intimidate.':'';
 const guardDog=generation>=9?' Guard Dog raises Attack by one stage instead.':'';
 const sos=generation===7?' Wild Pokémon are more likely to call for help when facing it in SOS battles.':'';
 return introduction+gained+immune+guardDog+sos;
}
