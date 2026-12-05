export const pretty=value=>String(value??'').split('-').map(s=>s?s[0].toUpperCase()+s.slice(1):'').join(' ');
export function conditionText(d){return Object.entries(d).map(([k,v])=>k==='trigger'?pretty(v):k==='min_level'?'Lv. '+v:pretty(k.replace(/_/g,'-'))+': '+pretty(v)).join(', ');}
