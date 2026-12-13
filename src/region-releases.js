// Original launches. Dates for DLC refer to the playable expansion opening.
// https://bulbapedia.bulbagarden.net/wiki/List_of_games_by_release_date
const gb='Game Boy';
const gbc='Game Boy Color';
const gba='Game Boy Advance';
const ds='Nintendo DS';
const threeDS='Nintendo 3DS';
const ns='Nintendo Switch';

const territories=['Japan','North America','Europe','Australia'];
const dates=(...values)=>values.flatMap((date,index)=>date?[[territories[index],date]]:[]);
const worldwide=date=>[['Worldwide',date]];
const archive='https://archives.bulbagarden.net/media/upload/';
const releases=(generation,platform,launch,covers,source)=>Object.fromEntries(
 Object.entries(covers).map(([key,cover])=>[key,{generation,platform,launch,cover:cover?archive+cover:undefined,source}]),
);
const dlcSource=article=>'https://bulbapedia.bulbagarden.net/wiki/'+article;

export const regionReleases={
 ...releases(1,gb,dates(null,'1998-09-28','1999-10-05','1998-11-01'),{
  red:'8/80/Red_EN_boxart.png',blue:'5/5a/Blue_EN_boxart.png',
 }),
 ...releases(1,gb,dates('1998-09-12','1999-10-18','2000-06-16','1999-09-03'),{
  yellow:'9/95/Yellow_EN_boxart.png',
 }),
 ...releases(1,gb,dates('1996-02-27'),{'red-japan':'a/a8/Red_JP_boxart.png','green-japan':'2/21/Green_JP_boxart.png'}),
 ...releases(1,gb,[['Japan (CoroCoro mail order)','1996-10-15'],['Japan (retail)','1999-10-10']],{'blue-japan':'b/b5/Blue_JP_boxart.png'}),
 ...releases(2,gbc,dates('1999-11-21','2000-10-15','2001-04-06','2000-10-13'),{
  gold:'c/c7/Gold_EN_boxart.png',silver:'f/f5/Silver_EN_boxart.png',
 }),
 ...releases(2,gbc,dates('2000-12-14','2001-07-30','2001-10-31','2001-09-30'),{crystal:'6/60/Crystal_EN_boxart.png'}),
 ...releases(3,gba,dates('2002-11-21','2003-03-19','2003-07-25','2003-04-03'),{
  ruby:'5/5f/Ruby_EN_boxart.png',sapphire:'6/62/Sapphire_EN_boxart.png',
 }),
 ...releases(3,gba,dates('2004-09-16','2005-05-01','2005-10-21','2005-06-09'),{emerald:'6/65/Emerald_EN_boxart.jpg'}),
 ...releases(3,gba,dates('2004-01-29','2004-09-09','2004-10-01','2004-09-23'),{
  firered:'4/43/FireRed_EN_boxart.png',leafgreen:'d/d7/LeafGreen_EN_boxart.png',
 }),
 ...releases(4,ds,dates('2006-09-28','2007-04-22','2007-07-27','2007-06-21'),{
  diamond:'6/69/Diamond_EN_boxart.jpg',pearl:'a/af/Pearl_EN_boxart.jpg',
 }),
 ...releases(4,ds,dates('2008-09-13','2009-03-22','2009-05-22','2009-05-14'),{platinum:'8/83/Platinum_EN_boxart.png'}),
 ...releases(4,ds,dates('2009-09-12','2010-03-14','2010-03-26','2010-03-25'),{
  heartgold:'6/6e/HeartGold_EN_boxart.jpg',soulsilver:'5/5c/SoulSilver_EN_boxart.jpg',
 }),
 ...releases(5,ds,dates('2010-09-18','2011-03-06','2011-03-04','2011-03-10'),{
  black:'d/dc/Black_EN_boxart.png',white:'0/08/White_EN_boxart.png',
 }),
 ...releases(5,ds,dates('2012-06-23','2012-10-07','2012-10-12','2012-10-11'),{
  'black-2':'3/34/Black_2_EN_boxart.png','white-2':'1/14/White_2_EN_boxart.png',
 }),
 ...releases(6,threeDS,worldwide('2013-10-12'),{x:'2/27/X_EN_boxart.png',y:'4/41/Y_EN_boxart.png'}),
 ...releases(6,threeDS,dates('2014-11-21','2014-11-21','2014-11-28','2014-11-21'),{
  'omega-ruby':'5/5b/Omega_Ruby_EN_boxart.png','alpha-sapphire':'f/f2/Alpha_Sapphire_EN_boxart.png',
 }),
 ...releases(7,threeDS,dates('2016-11-18','2016-11-18','2016-11-23','2016-11-18'),{
  sun:'0/06/Sun_EN_boxart.png',moon:'3/38/Moon_EN_boxart.png',
 }),
 ...releases(7,threeDS,worldwide('2017-11-17'),{
  'ultra-sun':'d/de/Ultra_Sun_EN_boxart.png','ultra-moon':'8/86/Ultra_Moon_EN_boxart.png',
 }),
 ...releases(7,ns,worldwide('2018-11-16'),{
  'lets-go-pikachu':'a/ae/Lets_Go_Pikachu_EN_boxart.png','lets-go-eevee':'1/1e/Lets_Go_Eevee_EN_boxart.png',
 }),
 ...releases(8,ns,worldwide('2019-11-15'),{sword:'4/47/Sword_EN_boxart.png',shield:'8/8d/Shield_EN_boxart.png'}),
 ...releases(8,ns,worldwide('2020-06-17'),{
  'the-isle-of-armor-sword':null,'the-isle-of-armor-shield':null,
 },dlcSource('The_Isle_of_Armor')),
 ...releases(8,ns,[['Launch (depending on time zone)','2020-10-22/2020-10-23']],{
  'the-crown-tundra-sword':null,'the-crown-tundra-shield':null,
 },dlcSource('The_Crown_Tundra')),
 ...releases(8,ns,worldwide('2021-11-19'),{
  'brilliant-diamond':'3/33/Brilliant_Diamond_EN_boxart.png','shining-pearl':'f/fa/Shining_Pearl_EN_boxart.png',
 }),
 ...releases(8,ns,worldwide('2022-01-28'),{'legends-arceus':'3/3a/Legends_Arceus_EN_boxart.png'}),
 ...releases(9,ns,worldwide('2022-11-18'),{scarlet:'5/5f/Scarlet_EN_boxart.png',violet:'1/13/Violet_EN_boxart.png'}),
 ...releases(9,ns,worldwide('2023-09-13'),{'the-teal-mask-scarlet':null,'the-teal-mask-violet':null},dlcSource('The_Teal_Mask')),
 ...releases(9,ns,worldwide('2023-12-14'),{'the-indigo-disk-scarlet':null,'the-indigo-disk-violet':null},dlcSource('The_Indigo_Disk')),
 ...releases(9,ns+' and Nintendo Switch 2 Edition',worldwide('2025-10-16'),{'legends-za':'7/7a/Legends_Z-A_EN_boxart.png'}),
 ...releases(9,ns+' and Nintendo Switch 2 Edition',worldwide('2025-12-10'),{'mega-dimension':null},dlcSource('Mega_Dimension')),
};
