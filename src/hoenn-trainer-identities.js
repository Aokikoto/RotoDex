// Published area tables identify these opponents by their trainer class and name.
// https://bulbapedia.bulbagarden.net/wiki/Hoenn
// https://www.serebii.net/pokearth/hoenn/
const editions=new Set(['ruby','sapphire','emerald','omega-ruby','alpha-sapphire']);
const trainersByArea={
 '102':'lass-tiana youngster-allen',
 '103':'pokefan-miguel',
 '104':'youngster-billy',
 '105':'ruin-maniac-foster swimmer-austin swimmer-beverly swimmer-dawn swimmer-luis',
 '106':'swimmer-nicole triathlete-caleb',
 '107':'swimmer-beth swimmer-darrin swimmer-denise swimmer-tony',
 '108':'swimmer-darrin swimmer-jerome swimmer-matthew swimmer-missy swimmer-tara',
 '109':'ace-trainer-portia beauty-johanna street-thug-blair swimmer-alice swimmer-david',
 '110':'gentleman-everett pokefan-isabel pokemon-ranger-sebastian pokemon-ranger-sophia psychic-alexis psychic-edward school-kid-ted triathlete-jasmine',
 '111':'ace-trainer-brooke camper-cliff camper-travis',
 '112':'camper-larry street-thug-jaylin',
 '113':'ninja-boy-lao ninja-boy-lung',
 '115':'ruin-maniac-hayes',
 '116':'bug-catcher-jose school-kid-jerry',
 '117':'triathlete-maria',
 '119':'ninja-boy-takashi ninja-boy-yasu pokemon-ranger-catherine',
 '120':'ace-trainer-jennifer bird-keeper-colin bug-maniac-brandon ninja-boy-keigo ninja-boy-riley parasol-lady-angelica pokemon-ranger-lorenzo ruin-maniac-chip',
 '121':'pokefan-vanessa',
 '123':'ace-trainer-clyde ace-trainer-wendy',
 '124':'swimmer-chad swimmer-grace swimmer-jenny swimmer-roland',
 '125':'swimmer-cody swimmer-sharon swimmer-tanya',
 '126':'swimmer-barry swimmer-brenda swimmer-dean swimmer-nikki',
 '127':'ace-trainer-claudia ace-trainer-hisato fisherman-henry fisherman-jonah fisherman-roger',
 '128':'fisherman-wayne triathlete-isaiah',
 '129':'triathlete-chase',
 '130':'swimmer-katie swimmer-rodney',
 '131':'swimmer-kara swimmer-richard swimmer-susie',
 '132':'swimmer-gilbert',
 '133':'ace-trainer-warren backpacker-grayson fisherman-river swimmer-debra swimmer-franklin swimmer-linda',
 '134':'ace-trainer-elaine dragon-tamer-aaron swimmer-jack swimmer-laurel',
 'dewford-town':'sailor-brenden',
 'jagged-pass':'hiker-eric',
 'lavaridge-town':'kindler-andy kindler-jeff',
 'mossdeep-city':'gentleman-nate hex-maniac-kathleen hex-maniac-kindra hex-maniac-sylvia psychic-blake psychic-nicholas psychic-samantha',
 'mossdeep-gym':'gentleman-clifford gentleman-nate hex-maniac-kathleen hex-maniac-sylvia psychic-blake psychic-fritz psychic-hannah psychic-macey psychic-maura psychic-nicholas psychic-preston psychic-samantha psychic-virgil',
 'mt-pyre':'hex-maniac-tasha',
 'petalburg-city':'ace-trainer-berke ace-trainer-george ace-trainer-jody ace-trainer-lori ace-trainer-parker ace-trainer-randall',
 'petalburg-woods':'bug-catcher-lyle',
 'rustboro-city':'hiker-marc youngster-tommy',
 'sootopolis-gym':'lady-daphne pokefan-marissa',
 'ss-tidal':'pokefan-colton',
 'victory-road':'ace-trainer-albert ace-trainer-edgar ace-trainer-hope ace-trainer-vito dragon-tamer-egon',
};

// The same class and name also occur in other regions.
const sharedTitles=new Set((
 'ruin-maniac-foster swimmer-dawn swimmer-nicole swimmer-denise swimmer-tony swimmer-darrin swimmer-jerome swimmer-matthew swimmer-tara '+
 'swimmer-barry swimmer-nikki fisherman-henry fisherman-jonah swimmer-katie swimmer-kara swimmer-susie swimmer-jack hiker-eric '+
 'psychic-preston gentleman-clifford youngster-ben youngster-josh cooltrainer-berke cooltrainer-george cooltrainer-mary').split(' '));

const identities=new Map(Object.entries(trainersByArea).map(([area,names])=>[area,new Set(names.split(' '))]));
const key=value=>value.normalize('NFKD').replace(/[.\p{M}]/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export function hoennNamedTrainerKey(game,area,title){
 if(!editions.has(game)||!area||!title)return null;
 const venue=key(area).replace(/^(?:hoenn-)?route-(?=\d)/,'');
 const named=key(title).replace(/^schoolkid-/,'school-kid-').replace(/^poke-fan-/,'pokefan-').replace(/^swimmer-?[mf]-/,'swimmer-');
 const name=venue==='133'&&/^cool-?trainer-warren$/.test(named)?'ace-trainer-warren':named;
 if(!identities.get(venue)?.has(name))return null;
 return sharedTitles.has(name)?name+'-hoenn':name;
}

export const isHoennSharedTrainerKey=key=>key.endsWith('-hoenn')&&sharedTitles.has(key.slice(0,-6));
