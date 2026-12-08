import {label} from '../public/catalog.js';
import {editionEmojiName} from './discord-game-tags.js';
import images from './discord-type-badge-images.js';

export const typeName=type=>type==='unknown'?'???':label(type);

export function typeBadge(type,ids){
 const key='type-'+String(type).toLowerCase();
 const id=ids?.[key];
 return Object.hasOwn(images,key)&&typeof id==='string'&&/^\d{1,22}$/.test(id)?`<:${editionEmojiName(key)}:${id}>`:'';
}

export function typeTag(type,ids){
 return [typeBadge(type,ids),typeName(type)].filter(Boolean).join(' ');
}

export const typeTags=(types,ids)=>types.map(type=>typeTag(type,ids)).join(' / ');

export function typeReferences(text,ids){
 if(!ids)return text;
 return text.replace(/\b([a-z]+)(?=-type\b)/gi,(name,type)=>{
  const badge=typeBadge(type,ids);
  return badge?badge+' '+name:name;
 });
}
