export function trainerBattleKind(kind, condition) {
 if (!/\brematch\b/i.test(kind)) return kind;
 const stage = (condition??'').split(/\s*[•·;]\s*/).map(part=>part.trim().replace(/^(?:Optional |(?:Daily )?rematch )/i,''))
  .find(part=>/^(?:after\s|postgame$)/i.test(part));
 return stage ? kind+' ('+stage[0].toLowerCase()+stage.slice(1)+')' : kind;
}
