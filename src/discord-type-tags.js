import {label} from '../public/catalog.js';
import {editionEmojiName} from './discord-game-tags.js';
import tiles from './discord-type-badge-tiles.js';

const wordJoiner='\u2060';
export const typeName=type=>type==='unknown'?'???':label(type);

export function typeBadge(type,ids){
 const prefix='t-'+String(type).toLowerCase();
 if(!ids||!Object.hasOwn(tiles,prefix+'-left'))return '';
 const parts=[['-left','-right'],['1','2','3']].map(suffixes=>suffixes.map(suffix=>prefix+suffix))
  .find(keys=>keys.every(key=>typeof ids[key]==='string'&&/^\d{1,22}$/.test(ids[key])));
 return parts?.map(key=>`<:${editionEmojiName(key)}:${ids[key]}>`).join(wordJoiner)??'';
}

export function typeTag(type,ids){
 return typeBadge(type,ids)||typeName(type);
}

export const typeTags=(types,ids)=>types.map(type=>typeTag(type,ids)).join(' / ');

export function typeReferences(text,ids){
 if(!ids)return text;
 return text.replace(/\b([a-z]+)(?=-type\b)/gi,name=>typeBadge(name,ids)||name);
}

export function clipTypeText(text,limit){
 if(text.length<=limit)return text;
 let end=limit-1;
 for(const badge of text.matchAll(/<:rd_t_[a-z]+_left:\d+>\u2060<:rd_t_[a-z]+_right:\d+>|<:rd_t_[a-z]+1:\d+>(?:\u2060<:rd_t_[a-z]+[23]:\d+>){2}/g)){
  if(badge.index>=end)break;
  if(badge.index+badge[0].length>end){end=badge.index;break;}
 }
 return text.slice(0,end).trimEnd()+'…';
}
