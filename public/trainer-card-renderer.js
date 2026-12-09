import {cardName,themes} from './trainer-card-model.js';

function box(ctx,x,y,width,height,radius,fill){
 ctx.beginPath();
 ctx.roundRect(x,y,width,height,radius);
 ctx.fillStyle=fill;
 ctx.fill();
}

function ellipse(ctx,x,y,width,height,fill){
 ctx.beginPath();
 ctx.ellipse(x,y,width,height,0,0,Math.PI*2);
 ctx.fillStyle=fill;
 ctx.fill();
}

function polygon(ctx,points,fill){
 ctx.beginPath();
 ctx.moveTo(...points[0]);
 for(const point of points.slice(1))ctx.lineTo(...point);
 ctx.closePath();
 ctx.fillStyle=fill;
 ctx.fill();
}

function label(ctx,value,x,y,{size,weight=600,color,align='left',width=Infinity}){
 ctx.font=weight+' '+size+'px system-ui,sans-serif';
 ctx.fillStyle=color;
 ctx.textAlign=align;
 if(ctx.measureText(value).width>width){
  const chars=Array.from(value);
  do{chars.pop();}while(chars.length&&ctx.measureText(chars.join('')+'…').width>width);
  value=chars.join('')+'…';
 }
 ctx.fillText(value,x,y);
}

function contain(ctx,image,x,y,width,height){
 const scale=Math.min(width/image.naturalWidth,height/image.naturalHeight);
 const drawWidth=image.naturalWidth*scale,drawHeight=image.naturalHeight*scale;
 ctx.drawImage(image,x+(width-drawWidth)/2,y+(height-drawHeight)/2,drawWidth,drawHeight);
}

export function drawTrainerCard(canvas,card,sprites,portrait){
 const ctx=canvas.getContext('2d');
 const theme=themes[card.theme];
 const name=cardName(card.name);
 ctx.clearRect(0,0,1200,750);
 ctx.save();
 ctx.beginPath();
 ctx.roundRect(0,0,1200,750,32);
 ctx.clip();
 const gradient=ctx.createLinearGradient(0,0,1050,750);
 gradient.addColorStop(0,theme.top);
 gradient.addColorStop(1,theme.bottom);
 ctx.fillStyle=gradient;
 ctx.fillRect(0,0,1200,750);
 ctx.save();
 ctx.globalAlpha=.13;
 for(let i=0;i<7;i++)polygon(ctx,[[921+i*49,0],[941+i*49,0],[1200,228-i*18],[1200,257-i*18]],theme.accent);
 ctx.restore();
 box(ctx,40,43,9,35,4,theme.accent);
 label(ctx,'RotoDex',64,72,{size:32,weight:850,color:theme.text});
 label(ctx,'TRAINER CARD',1150,69,{size:22,weight:700,color:theme.accent,align:'right'});

 box(ctx,40,108,315,602,26,theme.panel);
 box(ctx,64,132,267,289,20,theme.tile);
 ctx.save();
 ctx.beginPath();
 ctx.roundRect(64,132,267,289,20);
 ctx.clip();
 ctx.globalAlpha=.16;
 ellipse(ctx,198,272,96,96,theme.accent);
 ctx.globalAlpha=1;
 if(portrait)contain(ctx,portrait,68,132,259,289);
 else{
  const initials=name.split(/\s+/).slice(0,2).map(part=>Array.from(part)[0]).join('').toUpperCase();
  label(ctx,initials,198,303,{size:91,weight:850,color:theme.accent,align:'center',width:212});
 }
 ctx.restore();
 box(ctx,68,465,44,5,2,theme.accent);
 label(ctx,'TRAINER',68,510,{size:21,color:theme.muted});
 label(ctx,name,68,565,{size:46,weight:850,color:theme.text,width:260});

 label(ctx,'Pokémon team',385,147,{size:34,weight:850,color:theme.text});
 label(ctx,card.team.filter(Boolean).length+' / 6',1150,147,{size:23,color:theme.muted,align:'right'});
 card.team.forEach((member,index)=>{
  const x=382+(index%3)*263,y=172+Math.floor(index/3)*271;
  box(ctx,x,y,245,252,21,theme.tile);
  const sprite=sprites[index];
  if(sprite){
   const scale=Math.min(182/sprite.naturalWidth,181/sprite.naturalHeight);
   const width=sprite.naturalWidth*scale,height=sprite.naturalHeight*scale;
   ctx.imageSmoothingEnabled=sprite.naturalWidth>128;
   ctx.drawImage(sprite,x+122.5-width/2,y+101-height/2,width,height);
   ctx.imageSmoothingEnabled=true;
  }else{
   ctx.globalAlpha=.13;
   ellipse(ctx,x+122.5,y+103,55,55,theme.accent);
   ctx.globalAlpha=1;
   if(member)label(ctx,'#'+member.id,x+122.5,y+113,{size:28,color:theme.text,align:'center',width:120});
  }
  label(ctx,member?.name??'Empty slot',x+122.5,y+228,{size:25,weight:member?750:600,color:member?theme.text:theme.muted,align:'center',width:217});
 });
 ctx.restore();
}
