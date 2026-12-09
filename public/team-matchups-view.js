const multiplier=value=>({0.25:'¼×',0.5:'½×'}[value]??value+'×');

export function renderTeamMatchups(root,data,{el,badge}){
 if(!data.size){
  root.replaceChildren(el('p','Add Pokémon and choose moves to see your coverage and weaknesses.','team-matchups-note'));
  return;
 }
 const {rows,covered,sharedWeaknesses,uncoveredWeaknesses}=data;
 const summary=el('div',null,'team-matchup-summary');
 const offense=el('section',null,'team-matchup-stat');
 const metric=el('p',null,'team-coverage-metric');
 metric.append(el('strong',covered+' / '+rows.length),el('span',' types covered'));
 const progress=el('progress');
 progress.max=rows.length;
 progress.value=covered;
 progress.setAttribute('aria-label','Types hit super effectively');
 offense.append(el('h3','Offensive coverage'),metric,progress);
 summary.append(offense);
 for(const [title,weaknesses] of [['Shared weaknesses',sharedWeaknesses],['Uncovered weaknesses',uncoveredWeaknesses]]){
  const card=el('section',null,'team-matchup-stat');
  const types=el('div',null,'team-matchup-tags');
  if(!weaknesses.length)types.append(el('p','None'));
  for(const row of weaknesses){
   const chip=badge(row.type);
   chip.append(document.createTextNode(' · '+row.weak.length));
   types.append(chip);
  }
  card.append(el('h3',title),types);
  summary.append(card);
 }

 const wrapper=el('div',null,'team-matchup-table');
 const table=el('table');
 const columns=['Type','SE moves','Weak','Resist','Immune'];
 const header=el('thead');
 const heading=el('tr');
 for(const label of columns){
  const cell=el('th',label);
  cell.scope='col';
  heading.append(cell);
 }
 header.append(heading);
 const body=el('tbody');
 let expanded;
 for(const row of rows){
  const line=el('tr');
  const label=el('th');
  label.scope='row';
  const toggle=el('button',null,'team-matchup-toggle');
  toggle.type='button';
  toggle.setAttribute('aria-expanded','false');
  toggle.setAttribute('aria-controls','team-matchup-'+row.type);
  toggle.append(badge(row.type));
  label.append(toggle);
  line.append(label);
  for(const [kind,list] of [['attack',row.attacks],['weak',row.weak],['resist',row.resist],['immune',row.immune]]){
   line.append(el('td',String(list.length),list.length?'team-matchup-'+kind:'team-matchup-zero'));
  }
  const detail=el('tr',null,'team-matchup-detail');
  detail.id='team-matchup-'+row.type;
  detail.hidden=true;
  const cell=el('td');
  cell.colSpan=columns.length;
  const breakdown=el('div',null,'team-matchup-breakdown');
  for(const [title,list] of [['Super-effective moves',row.attacks],['Weak',row.weak],['Resistances and immunities',[...row.resist,...row.immune]]]){
   const column=el('section');
   column.append(el('h4',title));
   if(list.length){
    const entries=el('ul');
    for(const entry of list){
     const text=entry.move?entry.name+' · '+entry.move:entry.name;
     entries.append(el('li',text+' · '+multiplier(entry.multiplier)));
    }
    column.append(entries);
   }else column.append(el('p','None'));
   breakdown.append(column);
  }
  cell.append(breakdown);
  detail.append(cell);
  toggle.addEventListener('click',()=>{
   const opening=detail.hidden;
   if(expanded){
    expanded.detail.hidden=true;
    expanded.toggle.setAttribute('aria-expanded','false');
   }
   detail.hidden=!opening;
   toggle.setAttribute('aria-expanded',String(opening));
   expanded=opening?{detail,toggle}:undefined;
  });
  body.append(line,detail);
 }
 table.append(header,body);
 wrapper.append(table);
 const note=el('p','SE moves hit a single type super effectively. Defense uses Pokémon typings. Tap a type for the Pokémon and moves behind the counts.','team-matchups-note');
 root.replaceChildren(summary,note,wrapper);
}
