// Main-series battle and field mechanics verified against the individual Berry articles.
const statusCures={
 'przcureberry':'paralysis','cheri-berry':'paralysis','mint-berry':'sleep','chesto-berry':'sleep',
 'psncureberry':'poison','pecha-berry':'poison','ice-berry':'burn','rawst-berry':'burn',
 'burnt-berry':'freezing','aspear-berry':'freezing','bitter-berry':'confusion','persim-berry':'confusion',
 'miracleberry':'any major status condition or confusion','lum-berry':'any major status condition or confusion',
 'pumkin-berry':'freezing','drash-berry':'poison','yago-berry':'burn','touga-berry':'confusion',
};
const lowHpFlavors={
 'figy-berry':'spicy','wiki-berry':'dry','mago-berry':'sweet','aguav-berry':'bitter','iapapa-berry':'sour',
};
const effortStats={
 'pomeg-berry':'HP','kelpsy-berry':'Attack','qualot-berry':'Defense',
 'hondew-berry':'Special Attack','grepa-berry':'Special Defense','tamato-berry':'Speed',
};
const resistTypes={
 'occa-berry':'Fire','passho-berry':'Water','wacan-berry':'Electric','rindo-berry':'Grass',
 'yache-berry':'Ice','chople-berry':'Fighting','kebia-berry':'Poison','shuca-berry':'Ground',
 'coba-berry':'Flying','payapa-berry':'Psychic','tanga-berry':'Bug','charti-berry':'Rock',
 'kasib-berry':'Ghost','haban-berry':'Dragon','colbur-berry':'Dark','babiri-berry':'Steel',
 'chilan-berry':'Normal','roseli-berry':'Fairy',
};
const boostStats={
 'liechi-berry':'Attack','ganlon-berry':'Defense','salac-berry':'Speed',
 'petaya-berry':'Special Attack','apicot-berry':'Special Defense',
};
const heldEffects={
 'eggant-berry':'The holder eats it to cure infatuation.',
 'ginema-berry':'The holder eats it to restore stats that were lowered in battle.',
 'enigma-berry':'Heals 25% of the holder’s maximum HP after it is hit by a super-effective move.',
 'lansat-berry':'Raises the holder’s critical-hit rate by two stages at 25% HP or less.',
 'starf-berry':'Raises one random battle stat by two stages at 25% HP or less.',
 'micle-berry':'Boosts the accuracy of the holder’s next move by 20% at 25% HP or less.',
 'custap-berry':'Lets the holder act first within its move’s priority bracket at 25% HP or less.',
 'jaboca-berry':'After a physical hit, deals damage equal to ⅛ of the attacker’s maximum HP.',
 'rowap-berry':'After a special hit, deals damage equal to ⅛ of the attacker’s maximum HP.',
 'kee-berry':'Raises Defense by one stage after the holder is hit by a physical move.',
 'maranga-berry':'Raises Special Defense by one stage after the holder is hit by a special move.',
};
const legendsHealing={
 'sitrus-berry':'50% of maximum HP','oran-berry':'20 HP','razz-berry':'⅓ of maximum HP',
 'nanab-berry':'⅓ of maximum HP','pinap-berry':'⅓ of maximum HP',
};
const catching={
 'razz-berry':'Makes the wild Pokémon slightly easier to catch.',
 'silver-razz-berry':'Makes the wild Pokémon easier to catch.',
 'golden-razz-berry':'Makes the wild Pokémon much easier to catch.',
 'nanab-berry':'Calms the wild Pokémon so it moves less.',
 'silver-nanab-berry':'Calms the wild Pokémon more effectively.',
 'golden-nanab-berry':'Calms the wild Pokémon most effectively.',
 'pinap-berry':'Raises the chance of getting more item rewards after a catch.',
 'silver-pinap-berry':'Further raises the chance of getting more item rewards after a catch.',
 'golden-pinap-berry':'Gives the highest chance of getting more item rewards after a catch.',
};

const earlyHealing=new Set(['rs','emerald','frlg']);
const alola=new Set(['sm','usum']);

function legendsEffects(key){
 const healing=legendsHealing[key]??(lowHpFlavors[key]?'50% of maximum HP':'');
 let use=healing?'Restores '+healing+' when used on a party Pokémon.':'';
 let wild='Toss it near wild Pokémon to draw their attention.';
 if(lowHpFlavors[key])wild='A wild Pokémon that dislikes '+lowHpFlavors[key]+' flavors briefly pauses after eating it.';
 if(key==='razz-berry')wild='A wild Pokémon that eats it becomes easier to catch.';
 if(key==='nanab-berry')wild='A wild Pokémon that eats it becomes calmer.';
 if(key==='pinap-berry')wild='Catching a wild Pokémon that ate it yields more Exp. Points.';
 if(key==='leppa-berry'||key==='hopo-berry')use='Restores 10 PP to one move.';
 if(key==='hopo-berry')wild='A wild Pokémon that eats it becomes less alert to the player.';
 if(statusCures[key]){
  const status=({'chesto-berry':'drowsiness','aspear-berry':'frostbite','lum-berry':'any status condition'})[key]??statusCures[key];
  use='Cures '+status+' when used on a party Pokémon.';
 }
 return {battle:use||'Used from the satchel.',field:[use,wild].filter(Boolean).join(' ')};
}

export function berryEffects(key,bundle){
 if(key.startsWith('hyper-'))return {battle:'No held battle effect.',field:'Use it as a donut ingredient in Mega Dimension. Hyperspace Berries contribute stronger flavor and calories than regular Berries.'};
 if(bundle==='pla')return legendsEffects(key);
 if(bundle==='lgpe')return {battle:'Use from the Bag during a wild catch encounter. '+(catching[key]??''),field:'This Berry is used during catches.'};
 if(statusCures[key]){
  const status=statusCures[key];
  const field=status==='confusion'?'This Berry treats confusion during battle.':
   'Use from the Bag to cure '+(status.includes('or confusion')?'a major status condition':status)+'.';
  return {battle:'The holder eats it to cure '+status+'.',field};
 }
 if(['sitrus-berry','oran-berry','gold-berry','berry'].includes(key)){
  const original=bundle==='gsc'||earlyHealing.has(bundle);
  const amount=key==='gold-berry'||key==='sitrus-berry'&&original?'30 HP':key==='sitrus-berry'?'25% of maximum HP':'10 HP';
  const timing=earlyHealing.has(bundle)?'when a turn ends below half HP':bundle==='gsc'?'below half HP':'at half HP or less';
  return {battle:'The holder eats it '+timing+' and restores '+amount+'.'+(bundle==='swsh'?' Ripen doubles the healing.':''),
   field:'Use from the Bag on a party Pokémon to restore '+amount+'.'};
 }
 if(key==='leppa-berry'||key==='mysteryberry'){
  const amount=key==='mysteryberry'?5:10;
  return {battle:'Restores '+amount+' PP to a move that reaches 0 PP when held.',field:'Use from the Bag to restore '+amount+' PP to a selected move.'};
 }
 if(lowHpFlavors[key]){
  const earlier=earlyHealing.has(bundle)||['dp','platinum','hgss','bw','b2w2','xy','oras'].includes(bundle);
  const amount=earlier?'⅛':alola.has(bundle)?'½':'⅓';
  return {battle:'Restores '+amount+' of maximum HP at '+(earlier?'half HP':'25% HP')+' or less. The holder becomes confused if it dislikes '+lowHpFlavors[key]+' flavors.',
   field:alola.has(bundle)?'Consumed as a held Berry in these releases.':'Use from the Bag to restore '+amount+' of maximum HP.'};
 }
 if(effortStats[key]&&!['rs','frlg'].includes(bundle)){
  const genFour=['dp','platinum','hgss'].includes(bundle);
  const ev=genFour?'Drops '+effortStats[key]+' EVs to 100 if above 110. Otherwise it removes up to 10.':'Removes up to 10 '+effortStats[key]+' EVs.';
  return {battle:'No automatic held effect.',field:'Use from the Bag to raise friendship. '+ev};
 }
 if(resistTypes[key]&&!(bundle==='rs'&&key==='chilan-berry')){
  return {battle:'Halves damage from '+(key==='chilan-berry'?'a Normal-type hit':'one super-effective '+resistTypes[key]+'-type hit')+' when held.'};
 }
 if(boostStats[key])return {battle:'Raises '+boostStats[key]+' by one stage at 25% HP or less when held.'};
 if(heldEffects[key]&&!(key==='enigma-berry'&&earlyHealing.has(bundle)))return {battle:heldEffects[key]};
 if(key==='enigma-berry'&&earlyHealing.has(bundle))return {battle:'The effect depends on the scanned e-Reader card.',field:'The scanned card determines which Berry grows.'};
 return {battle:'No documented direct held effect in this game.'};
}
