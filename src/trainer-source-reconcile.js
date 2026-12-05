// A game-specific, exact species/level multiset matcher. Never resolves by name alone.
// Both the legacy and modern archives can supply normalized candidate objects.
const norm=s=>String(s??'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9♀♂]+/g,'');
export const partySignature=party=>party.map(([name,level])=>norm(name)+':'+Number(level)).sort().join('|');
const sourceHosts=new Set(['www.serebii.net','serebii.net','bulbapedia.bulbagarden.net','littlerootdreams.com','www.littlerootdreams.com']);
function validSource(s){try{const u=new URL(s);return u.protocol==='https:'&&sourceHosts.has(u.hostname);}catch{return false;}}
export function reconcileInventory(inventory,game,candidates){
 const lookup=new Map(),matches=new Map(),issues=[];
 const key=(trainer,party)=>norm(trainer)+'|'+partySignature(party);
 for(const candidate of candidates){const k=key(candidate.trainer,candidate.party),v=lookup.get(k)||[];v.push(candidate);lookup.set(k,v);}
 const blocked=new Set();
 for(const encounter of inventory.filter(x=>x.game===game)){
  if(!encounter.trainer||!encounter.location||!encounter.kind||!Array.isArray(encounter.party)||!encounter.party.length||encounter.party.some(p=>!Array.isArray(p)||!p[0]||!Number.isInteger(p[1])||p[1]<1||p[1]>100)||!Array.isArray(encounter.sources)||!encounter.sources.length||!encounter.sources.every(validSource)){
   issues.push({reason:'invalid-source-record',encounter});continue;
  }
  const hits=(lookup.get(key(encounter.trainer,encounter.party))||[])
   .filter(candidate=>!encounter.format||candidate.format===encounter.format);
  if(hits.length!==1){issues.push({reason:hits.length?'ambiguous-match':'missing-archive-team',encounter,candidateIds:hits.map(x=>x.id)});continue;}
  const id=String(hits[0].id);
  if(blocked.has(id))continue;
  if(matches.has(id)){
   const prior=matches.get(id);
   if(prior.location!==encounter.location||prior.kind!==encounter.kind||(prior.condition||'')!==(encounter.condition||'')){
    issues.push({reason:'conflicting-encounters',id,encounter,prior});matches.delete(id);blocked.add(id);
   }else matches.set(id,{...prior,sources:[...new Set([...prior.sources,...encounter.sources])]});
  }else matches.set(id,encounter);
 }
 return {matches,issues};
}
