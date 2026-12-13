import {normalize} from './pokeapi.js';
import {isHoennSharedTrainerKey} from './hoenn-trainer-identities.js';
import {paldeaRaidPartnerKeys} from '../public/paldea-trainer-profiles.js';

// Roles describe the encounter, not a character's permanent occupation.
const frontier=['Factory Head','Arena Tycoon','Dome Ace','Palace Maven','Pike Queen','Pyramid King','Salon Maiden','Tower Tycoon','Arcade Star','Castle Valet','Hall Matron'];
const gen1Gyms=new Set(['brock','misty','lt.surge','erika','koga','sabrina','blaine']);
const gen1Elite=new Set(['lorelei','bruno','agatha','lance']);
export function archiveRole(file,row){
 const [,name,raw,trainerClass,location]=row;
 const n=name.toLowerCase(),c=trainerClass.toLowerCase(),r=raw.toLowerCase();
 if(file.endsWith('_pwt'))return 'PWT Trainer';
 if(n==='steven'&&file==='emerald'&&/meteor falls/i.test(location))return 'Pokémon Trainer';
 if(n==='giovanni'&&/viridian gym/i.test(location))return 'Gym Leader';
 if(n==='giovanni'||/^rocket boss\b/.test(c))return 'Team Rocket Boss';
 if(/^executive/.test(c))return 'Team Rocket Executive';
 if(/^commander\b/.test(c)||/^galactic commander\b/.test(c))return 'Team Galactic Commander';
 if(/^galactic boss\b/.test(c))return 'Team Galactic Boss';
 if(n==='ghetsis'&&c==='team plasma')return 'Team Plasma Boss';
 if(n==='n'&&c==='team plasma')return 'Team Plasma King';
 if(n==='colress'&&c==='team plasma')return 'Team Plasma Boss';
 const faction=c.match(/^(?:team )?(rocket|aqua|magma|galactic|plasma|flare|skull|yell|star)\b/);
 if(faction){
  const team='Team '+faction[1][0].toUpperCase()+faction[1].slice(1);
  if(/\b(?:leader|boss)\b/.test(c))return team+' Boss';
  if(/\badmin\b/.test(c))return team+' Admin';
  if(/grunt/.test(r)||/grunt/.test(c)||c==='rocket')return team+' Grunt';
  return team+' Member';
 }
 if(/^grunt[fm]$/.test(c))return 'Team Rocket Grunt';
 if(/^leader\b/.test(c)||gen1Gyms.has(c))return 'Gym Leader';
 if(/^elite four\b/.test(c)||gen1Elite.has(c))return 'Elite Four';
 if(/^champion\b/.test(c)||c==='rival3')return 'Champion';
 const f=frontier.find(role=>c===role.toLowerCase()||c.startsWith(role.toLowerCase()+' '));if(f)return f;
 if(/^subway boss\b/.test(c))return 'Subway Boss';
 if(/^boss trainer\b/.test(c))return 'Boss Trainer';
 if(/^rival/.test(c))return 'Rival';
 if(n==='red'&&/^(?:pokemon|pokémon|pkmn) ?trainer/.test(c))return 'Pokémon Trainer';
 return null;
}
export function curatedRole(t,area,game){
 if(t.role)return t.role;
 if(t.kind==='rival')return 'Rival';
 if(/^champion(?:\b|$)/i.test(area))return 'Champion';
 if(/^elite four\b/i.test(area))return 'Elite Four';
 if(/\bgym\b/i.test(area))return 'Gym Leader';
 if(t.name==='Volo'&&game==='legends-arceus')return 'Pokémon Wielder';
 if(t.name==='Wally')return 'Rival';
 return null;
}
const prefix=/^(?:gym leader|elite four|champion|leader|rival|pok[eé]mon trainer|pkmntrainer|pok[eé]mon wielder|(?:team )?(?:rocket|aqua|magma|galactic|plasma|flare|skull|yell|star) (?:grunt|admin|boss|leader|executive|commander|king|member)|executive|commander|factory head|arena tycoon|dome ace|palace maven|pike queen|pyramid king|salon maiden|tower tycoon|arcade star|castle valet|hall matron|subway boss|boss trainer|pwt trainer)\s+/i;
export function titledTrainer(name,role){
 if(!role)return name;
 if(name.toLowerCase().replace(/^team /,'')===role.toLowerCase().replace(/^team /,''))return role;
 if(/^(?:team )?(?:rocket|aqua|magma|galactic|plasma|flare|skull|yell|star) grunt$/i.test(name)&&role.endsWith('Grunt'))return role;
 return role+' '+name.replace(prefix,'');
}

const primaryTitles={
 'ace-trainer-warren':'Ace Trainer Warren','battle-tower-rei':'Rei (Battle Tower)','battle-girl-rei':'Battle Girl Rei',rei:'Survey Corps’ Rei',
 'biker-ruben':'Biker Ruben','fisherman-kyle':'Fisherman Kyle','school-kid-billy':'School Kid Billy',
 'battle-girl-sadie':'Battle Girl Sadie (Ruby/Sapphire/Emerald)',
 'battle-girl-sadie-oras':'Battle Girl Sadie (Omega Ruby/Alpha Sapphire)',
 barry:'Rival Barry',blue:'Pokémon Trainer Blue',koga:'Gym Leader Koga',larry:'Gym Leader Larry',
 hugh:'Rival Hugh','bird-keeper-hugh':'Bird Keeper Hugh','sailor-hugh':'Sailor Hugh',
 'policeman-hugh':'Policeman Hugh','hiker-hugh':'Hiker Hugh',
 steven:'Champion Steven',trace:'Rival Trace',brendan:'Rival Brendan',may:'Rival May',wally:'Rival Wally',silver:'Rival Silver',
 giovanni:'Team Rocket Boss Giovanni',tate:'Gym Leader Tate',liza:'Gym Leader Liza',
 flint:'Elite Four Flint',olivia:'Island Kahuna Olivia',milo:'Gym Leader Milo',sidney:'Elite Four Sidney',
 'camper-flint-kanto':'Camper Flint (Kanto)','beauty-olivia-kanto':'Beauty Olivia (Kanto)',
 'camper-terrell':'Camper Terrell (Flint in Emerald)','beauty-olivia-hoenn':'Beauty Olivia (Hoenn)','school-kid-karen':'School Kid Karen',
 'battle-girl-jill':'Battle Girl Jill (Paula in Emerald)','cooltrainer-elaine':'Cooltrainer Elaine (Keira in Emerald)',
 archer:'Team Rocket Executive Archer',ariana:'Team Rocket Executive Ariana',petrel:'Team Rocket Executive Petrel',
 proton:'Team Rocket Executive Proton','team-rocket-admin':'Team Rocket Admin',
 eusine:'Mystery Man Eusine',li:'Elder Li','fisher-tully':'Fisherman Tully',
 'gentleman-tucker':'Gentleman Tucker','lady-anette':'Lady Anette',
 'swimmer-luis':'Swimmer Luis','swimmer-luis-route-20':'Swimmer Luis (Kanto Route 20)',
 'youngster-joey-route-25':'Youngster Joey (Kanto Route 25)',
 'bug-catcher-doug-viridian-forest':'Bug Catcher Doug (Viridian Forest)',
 'hiker-jeremy-kanto':'Hiker Jeremy (Kanto Route 9)','camper-drew-route-9':'Camper Drew (Kanto Route 9)',
 'camper-chris':'Camper Chris','super-nerd-glenn':'Super Nerd Glenn','hiker-brice':'Hiker Brice',
 'picnicker-alicia-lgpe':'Picnicker Alicia (Let’s Go)','picnicker-caitlin-lgpe':'Picnicker Caitlin (Let’s Go)',
 'picnicker-heidi-route-10':'Picnicker Heidi (Kanto Route 10)','fisherman-andrew-kanto':'Fisherman Andrew (Kanto Route 12)',
 'hiker-trent':'Hiker Trent',
 'biker-ernest':'Biker Ernest','biker-ernest-route-17':'Biker Ernest (Kanto Route 17)',
 'bird-keeper-perry':'Bird Keeper Perry','bird-keeper-perry-johto-games':'Bird Keeper Perry (Gold/Silver/Crystal and HGSS)',
 'bird-keeper-beck':'Bird Keeper Beck','picnicker-becky-kanto':'Picnicker Becky (Kanto Route 15)',
 'swimmer-douglas-kanto':'Swimmer Douglas (Kanto)','swimmer-spencer-kanto':'Swimmer Spencer (Kanto)',
 'picnicker-irene-kanto':'Picnicker Irene (Kanto Route 20)','fisherman-wade-kanto':'Fisherman Wade (Kanto Route 21)',
 'fisherman-nolan-lgpe':'Fisherman Nolan (Let’s Go)','fisherman-claude':'Fisherman Claude',
 'fisherman-nolan-kanto':'Fisherman Nolan (FireRed/LeafGreen)',
 'swimmer-m-richard':'Swimmer Richard (Kanto Route 19)','swimmer-m-matthew':'Swimmer Matthew (Kanto Route 19)',
 'swimmer-m-dean':'Swimmer Dean (Kanto Route 20)','swimmer-m-roland':'Swimmer Roland (Kanto Route 21)',
 'swimmer-m-jerome':'Swimmer Jerome (Kanto Route 21)',
 'karate-master-koichi':'Karate Master Koichi',
 'black-belt-kiyo-viridian':'Black Belt Kiyo (Viridian Gym)',
 archie:'Team Aqua Boss Archie',maxie:'Team Magma Boss Maxie',
 aarune:'Secret Base Expert Aarune',wallace:'Gym Leader Wallace',zinnia:'Lorekeeper Zinnia',
 tabitha:'Team Magma Admin Tabitha',courtney:'Team Magma Admin Courtney',
 shelly:'Team Aqua Admin Shelly',matt:'Team Aqua Admin Matt',
 mars:'Team Galactic Commander Mars',jupiter:'Team Galactic Commander Jupiter',
 saturn:'Team Galactic Commander Saturn',cyrus:'Team Galactic Boss Cyrus','team-galactic-grunt':'Team Galactic Grunt',
 guzma:'Team Skull Boss Guzma',plumeria:'Team Skull Admin Plumeria',ilima:'Trial Captain Ilima',
 emma:'Emma (Essentia)',lysandre:'Team Flare Boss Lysandre',
 anabel:'Salon Maiden Anabel',
 faba:'Aether Branch Chief Faba',kukui:'Professor Kukui',
 hop:'Rival Hop',morimoto:'GAME FREAK Morimoto',
 adaman:'Diamond Clan Adaman',irida:'Pearl Clan Irida',
 arezu:'Warden Arezu',gaeric:'Warden Gaeric',lian:'Warden Lian',melli:'Warden Melli',
 volo:'Pokémon Wielder Volo',
 miriam:'Instructor Miriam',penny:'Pokémon Trainer Penny',rika:'Elite Four Rika',poppy:'Elite Four Poppy',
 eri:'Team Star Boss Eri',giacomo:'Team Star Boss Giacomo',
 'terarium-student-alex':'Student Alex (Terarium)',
 'terarium-student-leo':'Student Leo (Terarium)',
 'terarium-student-max':'Student Max (Terarium)',
 nemona:'Rival Nemona',sada:'AI Sada',turo:'AI Turo',clavell:'Director Clavell',
};
// These lookup keys distinguish namesakes by their game bundles.
const hoennAdminGames=['bundle-rs','bundle-emerald','bundle-oras'];
const blueberryNamesakes=[
 'alex','alyssa','anne','annie','anthony','cathy','chloe','cindy','craig','dana','darius','eve','felicia','fiona','fleur',
 'hank','harry','ian','imani','john','joseph','leo','lila','mana','max','michael','miriam','peter','ray','riley','roux','sam',
 'sarah','seth','sophie','theo','tony','vanessa','wayne','winter',
];
const hughNamesakeBundles={
 'bird-keeper-hugh':['bundle-rs','bundle-emerald','bundle-oras'],
 'sailor-hugh':['bundle-dp','bundle-bdsp'],
 'policeman-hugh':['bundle-platinum','bundle-hgss'],
 'hiker-hugh':['bundle-bw'],
};
const namedTrainerGames={rei:['bundle-pla'],hugh:['bundle-b2w2'],barry:['bundle-dp','bundle-platinum','bundle-bdsp'],larry:['bundle-sv'],trace:['bundle-lgpe'],
 ariana:['bundle-gsc','bundle-hgss'],shelly:hoennAdminGames,matt:hoennAdminGames,tate:['bundle-b2w2'],
 'black-belt-nob':['bundle-gsc','bundle-hgss'],'black-belt-lao':['bundle-gsc','bundle-hgss'],
 'cooltrainer-paul':['bundle-gsc','bundle-hgss'],
 santiago:['bundle-gsc'],gisela:['bundle-xy'],
 carmine:['bundle-sv'],kieran:['bundle-sv'],emma:['bundle-xy','bundle-za'],
 penny:['bundle-sv'],eri:['bundle-sv'],rika:['bundle-sv'],poppy:['bundle-sv'],giacomo:['bundle-sv'],
 ...Object.fromEntries(blueberryNamesakes.map(name=>[name,['bundle-sv']])),
};
const sharedNameSuffix='-other-trainers';
export const trainerNamesakeKey=name=>name+sharedNameSuffix;
// The short keys below repeat the same published Galar parties as the trainer-class keys.
const galarTrainerLookups=[
 'lass-lauren','youngster-jake','youngster-benjamin','schoolgirl-hannah','schoolboy-marvin','schoolboy-peter',
 'worker-keith','worker-russel','worker-georgia','pokemon-breeder-bradley','cook-stuart','pokemon-breeder-adrian',
 'worker-francis','beauty-anita','office-worker-gabrielle','backpacker-ruth','artist-duncan','cook-derek',
 'backpacker-barbara','musician-charles','black-belt-reece','fisher-harriet','hiker-donald','office-worker-ronald',
 'black-belt-carter','swimmer-logan','swimmer-jacob','swimmer-layla','gentleman-caden','fisher-marina',
 'black-belt-brian','pokemon-breeder-elena','gym-challenger-kent','gym-challenger-terry',
];
const kantoRemakeTrainerLookups=[
 'picnicker-cindy','camper-barry','ace-trainer-brian','ace-trainer-megan','swimmer-diana','swimmer-briana',
 'school-kid-dudley','ace-trainer-kevin','super-nerd-tyrone','youngster-jason','juggler-horton','hiker-bruce','hiker-dwight',
 'gentleman-milton','picnicker-selina','sailor-eddie','swimmer-joy','ace-trainer-salma','hiker-edwin',
 'boarder-bryce','boarder-shaun','scientist-daniel','bug-catcher-ellis',
];
const legacyTrainerKeysByBundle=new Map([
 ['bundle-gsc',new Map([
  ['nathan','psychic-nathan'],['tim','hiker-tim'],['richard','psychic-richard'],['doris','medium-doris'],
  ['cooltrainer-brian','ace-trainer-brian'],['cooltrainer-megan','ace-trainer-megan'],
 ])],
 ['bundle-hgss',new Map([
  ['phillip','hiker-phillip'],['garett','scientist-garett'],['trenton','scientist-trenton'],['devin','hiker-devin'],
  ['roberto','sailor-roberto'],
  ['eoin','hiker-tim'],['hiker-eoin','hiker-tim'],['darcy','medium-doris'],['medium-darcy','medium-doris'],
  ...kantoRemakeTrainerLookups.map(key=>[key.split('-').at(-1),key]),
 ])],
 ['bundle-xy',new Map([['rei','battle-girl-rei']])],
 ['bundle-oras',new Map([['rei','battle-girl-rei']])],
 ['bundle-rs',new Map([['emma','beauty-emma']])],
 ['bundle-emerald',new Map([['emma','expert-emma']])],
 ['bundle-bw',new Map([['serena','school-kid-serena']])],
 ['bundle-b2w2',new Map([['serena','lass-serena'],['rival','hugh']])],
 ['bundle-sm',new Map([['emily','teacher-emily']])],
 ['bundle-usum',new Map([['emily','teacher-emily']])],
 ['bundle-swsh',new Map([['rei','lass-rei'],...galarTrainerLookups.map(key=>[key.split('-').at(-1),key])])],
]);
for(const [lookup,bundles] of Object.entries(hughNamesakeBundles))for(const bundle of bundles){
 if(!legacyTrainerKeysByBundle.has(bundle))legacyTrainerKeysByBundle.set(bundle,new Map());
 legacyTrainerKeysByBundle.get(bundle).set('hugh',lookup);
}
export const legacyTrainerKeyForBundle=(key,bundle)=>legacyTrainerKeysByBundle.get(bundle)?.get(trainerRecordKey(key))??key;
const namesakeTrainerKeys={
 'carmine-other-trainers':'artist-carmine',
 'kieran-other-trainers':'swimmer-m-kieran',
};
const primaryAliases={
 'backers-amy-eira':'ami-eira','backers-ami-eira':'ami-eira','pokéfan-ami-eira':'ami-eira','amy-eira':'ami-eira','backers-joe-ross':'joe-ross','pokéfan-joe-ross':'joe-ross',
 'instructor-dendra':'dendra','dendra-the-instructor':'dendra',
 'instructor-hassel':'hassel','hassel-the-instructor':'hassel',
 'instructor-jacq':'jacq','jacq-the-instructor':'jacq',
 'instructor-miriam':'miriam','miriam-the-instructor':'miriam',
 'instructor-raifort':'raifort','raifort-the-instructor':'raifort',
 'instructor-saguaro':'saguaro','saguaro-the-instructor':'saguaro',
 'instructor-salvatore':'salvatore','salvatore-the-instructor':'salvatore',
 'instructor-tyme':'tyme','tyme-the-instructor':'tyme',
 'nurse-miriam':'miriam',
 'the-royal':'kukui','masked-royal':'kukui','professor-kukui':'kukui','pro-wrestler-the-royal':'kukui',
 'beauty-alice':'swimmer-f-alice','beauty-nora':'swimmer-f-nora','sailor-claude':'fisherman-claude',
 'swimmer-reece':'swimmer-m-reece','swimmer-axle':'swimmer-m-axle','swimmer-darrin':'swimmer-m-darrin',
 'swimmer-m-jack':'swimmer-jack',
 'twins-eli-anne':'eli-anne',
 'emma-lil':'twins-emma-lil','twins-emma-and-lil':'twins-emma-lil',
 'young-couple-gia-jes':'gia-jes',
 'artist-mona-paolo':'mona-paolo','artist-family-mona-paolo':'mona-paolo',
 'dragon-tamer-andre':'dragon-tamer-ondrej',
 'double-team-pat-jo':'double-team-jo-pat','double-team-pat-and-jo':'double-team-jo-pat',
 'double-team-jo-and-pat':'double-team-jo-pat','double-team-al-and-kay':'double-team-al-kay',
 'swimmer-f-debra':'swimmer-debra','swimmer-m-franklin':'swimmer-franklin',
 'm-luis':'swimmer-luis',
 'camper-ruben':'biker-ruben','fisher-kyle':'fisherman-kyle','schoolboy-billy':'school-kid-billy',
 'fisher-walter':'fisherman-walter','fisher-erick':'fisherman-erick','fisher-travis':'fisherman-travis',
 'wake':'crasher-wake','leader-wake':'crasher-wake','gym-leader-wake':'crasher-wake',
 'survey-corps-rei':'rei','survey-corps-s-rei':'rei',
 'rival-hugh':'hugh','pokemon-trainer-hugh':'hugh','pokémon-trainer-hugh':'hugh',
 'rival-barry':'barry','gym-leader-larry':'larry','elite-four-larry':'larry','rival-trace':'trace','rival-silver':'silver',
 'pokemon-trainer-lucas':'lucas','pokemon-trainer-dawn':'dawn','pokémon-trainer-lucas':'lucas','pokémon-trainer-dawn':'dawn',
 'mysticalman-eusine':'eusine','mystical-man-eusine':'eusine','mystery-man-eusine':'eusine',
 'sage-li':'li','elder-li':'li','fisher-chris':'fisher-tully','fisherman-tully':'fisher-tully',
 'gentleman-micah':'gentleman-tucker','lady-naomi':'lady-anette',
 'sailor-parker':'swimmer-parker',
 'motorcyclist-charles':'charles',
 'team-plasma-zinzolin':'zinzolin','team-plasma-member-zinzolin':'zinzolin',
 'subway-boss-ingo':'ingo','subway-boss-emmet':'emmet',
 'blackbelt-kiyo':'black-belt-kiyo',
 'artist-kevin':'artist-william','battle-girl-tylor':'battle-girl-tyler','madame-rebecca':'madam-rebecca',
 '3-brendan':'brendan','3-may':'may','3-wally':'wally','rival-brendan':'brendan','rival-may':'may','rival-wally':'wally',
 'pokemon-trainer-brendan':'brendan','pokemon-trainer-may':'may','pokemon-trainer-wally':'wally','pokémon-trainer-brendan':'brendan',
 'pokémon-trainer-may':'may','pokémon-trainer-wally':'wally',
 'rival-blue':'blue','champion-blue':'blue','gym-leader-blue':'blue','pokemon-trainer-blue':'blue','pokémon-trainer-blue':'blue',
 'pokemon-trainer-red':'red','pokemon-trainer-lance':'lance','pokemon-trainer-wallace':'wallace',
 'pokemon-trainer-cynthia':'cynthia','pokemon-trainer-alder':'alder',
 'rival-gary':'blue','champion-gary':'blue',dianthe:'diantha','grand-duchess-diantha':'diantha','tate-liza':'tate-and-liza','liza-and-tate':'tate-and-liza','liza-tate':'tate-and-liza',
 'leaders-liza-tate':'tate-and-liza','gym-leaders-liza-tate':'tate-and-liza','gym-leader-tate-liza':'tate-and-liza',
 'gym-leader-tate':'tate','pokemon-trainer-tate':'tate','gym-leader-liza':'liza','pokemon-trainer-liza':'liza',
 'pokefan-tate':'tate-other-trainers','pokefan-m-tate':'tate-other-trainers','poke-fan-tate':'tate-other-trainers',
 'gym-leader-koga':'koga','elite-four-koga':'koga',
 'gym-leader-roxanne':'roxanne','gym-leader-brawly':'brawly','gym-leader-wattson':'wattson',
 'gym-leader-flannery':'flannery','gym-leader-norman':'norman',
 'battle-girl-jocelyn':'battle-girl-tessa','battle-girl-danielle':'battle-girl-sadie',
 'cooltrainer-gerald':'cooltrainer-zane','cool-trainer-gerald':'cooltrainer-zane','ace-trainer-zane':'cooltrainer-zane',
 'ninja-boy-shoji':'kindler-jeff','schoolkid-georgia':'school-kid-georgia',
 'ace-trainer-randall':'cooltrainer-randall','ace-trainer-parker':'cooltrainer-parker',
 'ace-trainer-lori':'cooltrainer-lori','ace-trainer-jody':'cooltrainer-jody',
 'ace-trainer-berke':'cooltrainer-berke-hoenn','ace-trainer-george':'cooltrainer-george-hoenn','ace-trainer-mary':'cooltrainer-mary-hoenn',
 'elite-four-flint':'flint','elite-four-olivia':'olivia','island-kahuna-olivia':'olivia',
 'gym-leader-milo':'milo','elite-four-sidney':'sidney','elite-four-phoebe':'phoebe',
 'elite-four-glacia':'glacia','elite-four-drake':'drake',
 'camper-flint':'camper-terrell','picknicker-ashley':'picnicker-ashley','schoolkid-karen':'school-kid-karen',
 'schoolkid-jerry':'school-kid-jerry',
 'schoolkid-ted':'school-kid-ted','battle-girl-paula':'battle-girl-jill','cooltrainer-keira':'cooltrainer-elaine',
 'salon-maiden-anabel':'anabel',spenser:'palace-maven-spenser',
 'cool-trainer-keira':'cooltrainer-elaine','pike-shiel':'ace-duo-pike-shiel',
 'poke-fan-colton':'pokefan-colton','poke-fan-isabel':'pokefan-isabel','poke-fan-marissa':'pokefan-marissa',
 'poke-fan-miguel':'pokefan-miguel','poke-fan-vanessa':'pokefan-vanessa',
 'champion-steven':'steven','pokemon-trainer-steven':'steven','pokémon-trainer-steven':'steven','steven-stone':'steven',
 'boss-giovanni':'giovanni','rocket-boss-giovanni':'giovanni','team-rocket-boss-giovanni':'giovanni',
 jessie:'jessie-james','jessie-and-james':'jessie-james','team-rocket-jessie':'jessie-james','team-rocket-james':'jessie-james',
 'poke-maniac-mark':'pokemaniac-mark',
 'interviewer-gabby-ty':'gabby-ty','interviewers-gabby-ty':'gabby-ty',
 'team-rainbow-rocket-boss-giovanni':'giovanni','gym-leader-giovanni':'giovanni','pokemon-trainer-giovanni':'giovanni',
 lucaian:'lucian',
 'executive-archer':'archer','executive-ariana':'ariana','executive-petrel':'petrel','executive-proton':'proton',
 'team-rocket-executive-archer':'archer','team-rocket-executive-ariana':'ariana','team-rocket-executive-petrel':'petrel',
 'team-rocket-executive-proton':'proton','team-rocket-admin-archer':'archer','pokemon-trainer-archer':'archer',
 'aqua-leader-archie':'archie','team-aqua-leader-archie':'archie','team-aqua-boss-archie':'archie','team-aqua-archie':'archie',
 'magma-leader-maxie':'maxie','team-magma-leader-maxie':'maxie','team-magma-boss-maxie':'maxie','team-magma-maxie':'maxie',
 'secret-base-expert-aarune':'aarune','sootopolitan-wallace':'wallace','gym-leader-wallace':'wallace','champion-wallace':'wallace',
 'galactic-grunt':'team-galactic-grunt',
 essentia:'emma','pokemon-trainer-essentia':'emma','team-flare-lysandre':'lysandre','team-flare-boss-lysandre':'lysandre',
 l:'lysandre','pokemon-trainer-l':'lysandre','pokémon-trainer-l':'lysandre',
 'lorekeeper-zinnia':'zinnia','pokemon-trainer-zinnia':'zinnia',
 'magma-admin-tabitha':'tabitha','team-magma-admin-tabitha':'tabitha',
 'magma-admin-courtney':'courtney','team-magma-admin-courtney':'courtney',
 'aqua-admin-shelly':'shelly','team-aqua-admin-shelly':'shelly','aqua-admin-matt':'matt','team-aqua-admin-matt':'matt',
 'commander-mars':'mars','leader-mars':'mars','team-galactic-commander-mars':'mars','team-galactic-mars':'mars',
 'commander-jupiter':'jupiter','leader-jupiter':'jupiter','team-galactic-commander-jupiter':'jupiter','team-galactic-jupiter':'jupiter',
 'commander-saturn':'saturn','leader-saturn':'saturn','team-galactic-commander-saturn':'saturn','team-galactic-saturn':'saturn',
 'galactic-boss-cyrus':'cyrus','boss-cyrus':'cyrus','team-galactic-boss-cyrus':'cyrus','team-galactic-cyrus':'cyrus',
 'pokemon-ranger-m-cyrus':'pokemon-ranger-cyrus',
 'team-skull-boss-guzma':'guzma','team-skull-admin-plumeria':'plumeria','trial-captain-ilima':'ilima','captain-ilima':'ilima',
 'aether-branch-chief-faba':'faba','aether-foundation-faba':'faba',
 'aether-president-lusamine':'lusamine','team-skull-gladion':'gladion',
 'pokemon-trainer-klara':'klara','pokémon-trainer-klara':'klara','rival-klara':'klara','gym-leader-klara':'klara',
 'pokemon-trainer-avery':'avery','pokémon-trainer-avery':'avery','rival-avery':'avery','gym-leader-avery':'avery',
 'ultra-recon-squad-dulse':'dulse','ultra-recon-squad-soliera':'soliera',
 'rival-hop':'hop','pokémon-trainer-hop':'hop','pokemon-trainer-hop':'hop',
 'game-freak-morimoto':'morimoto','game-freaks-morimoto':'morimoto','coach-trainer-morimoto':'morimoto',
 'diamond-clan-adaman':'adaman','clan-leader-adaman':'adaman','pearl-clan-irida':'irida','clan-leader-irida':'irida',
 'diamond-clan-arezu':'arezu','warden-arezu':'arezu','diamond-clan-melli':'melli','warden-melli':'melli',
 'pearl-clan-gaeric':'gaeric','warden-gaeric':'gaeric','pearl-clan-lian':'lian','warden-lian':'lian',
 'ginkgo-guild-member-volo':'volo','ginko-guild-member-volo':'volo','pokémon-wielder-volo':'volo','pokemon-wielder-volo':'volo',
 'galaxy-team-s-beni':'beni','galaxy-teams-beni':'beni','galaxy-team-s-kamado':'kamado','galaxy-teams-kamado':'kamado',
 'rival-nemona':'nemona','champion-nemona':'nemona','pokemon-trainer-nemona':'nemona','pokémon-trainer-nemona':'nemona',
 'director-clavell':'clavell','top-champion-geeta':'geeta',
 'rika-of-the-elite-four':'rika','poppy-of-the-elite-four':'poppy',
 'professor-sada':'sada','ai-sada':'sada','ai-ai-sada':'sada','professor-turo':'turo','ai-turo':'turo','ai-ai-turo':'turo',
 'team-star-mela':'mela','team-star-boss-mela':'mela','team-star-atticus':'atticus','team-star-boss-atticus':'atticus',
 'team-star-giacomo':'giacomo','team-star-boss-giacomo':'giacomo','team-star-ortega':'ortega','team-star-boss-ortega':'ortega',
 'team-star-eri':'eri','team-star-boss-eri':'eri',
 mimoza:'miriam',rehooru:'raifort',sawaro:'saguaro',seiji:'salvatore',taimu:'tyme',jinia:'jacq',
 'team-star-member-inugaya':'harrington',inugaya:'harrington','team-star-member-tanaka':'carmen',tanaka:'carmen',
 suguri:'kieran',zeiyu:'carmine',sazare:'perrin',nea:'onare','o-nare':'onare','glitterati-onare':'onare',
 'pokémon-trainer-kieran':'kieran','pokemon-trainer-kieran':'kieran','bb-league-champion-kieran':'kieran',
 'pokémon-trainer-carmine':'carmine','pokemon-trainer-carmine':'carmine','photographer-perrin':'perrin',
 'shige-and-aya':'shige-aya',shige:'shige-aya',
 'pokemon-trainer-shige':'shige-aya','pokémon-trainer-shige':'shige-aya',
 'pokemon-trainer-aya':'shige-aya','pokémon-trainer-aya':'shige-aya',
 'yukito-and-hideko':'yukito-hideko',yukito:'yukito-hideko',hideko:'yukito-hideko',
 'grandfather-yukito':'yukito-hideko','grandpa-yukito':'yukito-hideko',
 'grandmother-hideko':'yukito-hideko','grandma-hideko':'yukito-hideko',gfather:'yukito-hideko',ggmother:'yukito-hideko',
 kunitua:'kunitsuna',munetika:'munechika',kanemitu:'kanemitsu',kotetu:'kotetsu',
 shiano:'cyrano',saffron:'cyrano','blueberry-academy-director-cyrano':'cyrano',
 'bb-league-elite-four-lacey':'lacey','bb-league-elite-four-crispin':'crispin',
 'bb-league-elite-four-amarys':'amarys','bb-league-elite-four-drayton':'drayton',
 'taunie-urbain':'taunie','taunie-urbain-of-team-mz':'taunie','team-mz-taunie-urbain':'taunie',
 'team-mz-taunie':'taunie','team-mz-urbain':'urbain',
 'team-mz-lida':'lida','team-mz-naveen':'naveen','detective-emma':'emma','quasartico-inc-vinnie':'vinnie',
 'rust-syndicate-boss-corbeau':'corbeau','successor-korrina':'korrina',
 'lida-of-team-mz':'lida','naveen-of-team-mz':'naveen','fist-of-justice-ivor':'ivor','rust-syndicate-corbeau':'corbeau',
 'sbc-jacinthe':'jacinthe','jacinthe-of':'jacinthe','unstoppable-forces-jacinthe':'jacinthe',
 'dyn4mo-canari':'canari','dyn4mos-canari':'canari','bolts-brawn-canari':'canari',
 'team-flare-nouveau-grisham':'grisham','nouveaus-grisham':'grisham',
 'team-flare-nouveau-griselle':'griselle','nouveaus-griselle':'griselle',
 'team-flare-nouveaus-grisham':'grisham','team-flare-nouveaus-griselle':'griselle',
 'fist-of-justices-ivor':'ivor','fist-of-justice-gwynn':'gwynn','fist-of-justices-gwynn':'gwynn',
 'dyn4mo-tarragon':'tarragon','dyn4mos-tarragon':'tarragon',
 'sbcs-jacinthe':'jacinthe','sbc-lebanne':'lebanne','sbcs-lebanne':'lebanne',
 'rust-syndicates-corbeau':'corbeau','rust-syndicate-philippe':'philippe','rust-syndicates-philippe':'philippe',
 'lebanne-of':'lebanne','philippe-of':'philippe',
};
export const trainerClassKey=key=>key.replace(/^cool-trainer(?=-|$)/,'cooltrainer')
 .replace(/^pkmn-ranger(?=-|$)/,'pokemon-ranger')
 .replace(/^swimmer-m-luis$/,'swimmer-luis')
 .replace(/^(pokefan|swimmer|cooltrainer)[mf](?=-)/,'$1');
export function preferredTrainerKey(key){
 const oldRaid=key.match(/(?:^|-)raid-partner-(\d{2})$/)?.[1];
 return paldeaRaidPartnerKeys[Number(oldRaid)-1]??(Object.hasOwn(primaryAliases,key)?primaryAliases[key]:trainerClassKey(key));
}
export const trainerLookupKey=value=>preferredTrainerKey(normalize(String(value??'').replace(/\s*&\s*/g,' ')));
export const curatedTrainerKey=t=>trainerLookupKey(t.trainerKey??t.name);

// These character profiles have no playable opposing fights in the listed editions.
const nonBattleEditions={
 archie:['ruby','omega-ruby'],maxie:['sapphire','alpha-sapphire'],tabitha:['sapphire','alpha-sapphire'],
 // Ruby and Sapphire's opposing grunts follow the story's villainous team.
 'team-aqua-grunt':['ruby','omega-ruby'],'team-magma-grunt':['sapphire','alpha-sapphire'],
 courtney:['sapphire','emerald','alpha-sapphire'],shelly:['ruby','omega-ruby'],matt:['ruby','omega-ruby'],
 dulse:['ultra-moon'],soliera:['ultra-sun'],
 klara:['sword','shield','the-isle-of-armor-shield','the-crown-tundra-shield'],
 avery:['sword','shield','the-isle-of-armor-sword','the-crown-tundra-sword'],
 bea:['the-crown-tundra-shield'],allister:['the-crown-tundra-sword'],
 gordie:['the-crown-tundra-shield'],melony:['the-crown-tundra-sword'],
 mustard:['sword','shield'],honey:['sword','shield'],peony:['sword','shield'],
 sada:['violet'],turo:['scarlet'],
};
// Johto's six class-only slots are now indexed by their documented counterparts.
const johtoExecutiveSlots=new Set(['executivem','executivef','rocket-executive']);
const originalJohto=new Set(['gold','silver','crystal']);
export const trainerBattlesInEdition=(name,game)=>!(Object.hasOwn(nonBattleEditions,name)&&nonBattleEditions[name].includes(game))&&
 !(originalJohto.has(game)&&johtoExecutiveSlots.has(name));

export function trainerRecordKey(key){
 if(Object.hasOwn(hughNamesakeBundles,key))return 'hugh';
 if(Object.hasOwn(namesakeTrainerKeys,key))return namesakeTrainerKeys[key];
 if(!key.endsWith(sharedNameSuffix))return key;
 const name=key.slice(0,-sharedNameSuffix.length);
 return Object.hasOwn(namedTrainerGames,name)?name:key;
}

export function trainerNameFitsBundle(key,bundle){
 if(legacyTrainerKeyForBundle(key,bundle)!==key)return false;
 if(Object.hasOwn(hughNamesakeBundles,key))return hughNamesakeBundles[key].includes(bundle);
 const name=trainerRecordKey(key);
 return !Object.hasOwn(namedTrainerGames,name)||namedTrainerGames[name].includes(bundle)===(key===name);
}

export const trainerChoiceKey=(name,bundle)=>
 Object.hasOwn(namedTrainerGames,name)&&!trainerNameFitsBundle(name,bundle)?trainerNamesakeKey(name):name;

export function preferredTrainerTitle(key,byGame){
 if(Object.hasOwn(primaryTitles,key))return primaryTitles[key];
 if(key==='skier-roxanne')return 'Skier Roxanne';
 if(key==='black-belt-nob'||key==='black-belt-lao')return (key.endsWith('nob')?'Black Belt Nob':'Black Belt Lao')+' (Cianwood Gym)';
 if(key==='cooltrainer-paul')return 'Cooltrainer Paul (Blackthorn Gym)';
 const counts=new Map();
 for(const titles of byGame)for(const title of new Set(titles))counts.set(title,(counts.get(title)??0)+1);
 const title=[...counts].reduce((best,entry)=>best&&best[1]>=entry[1]?best:entry,null)?.[0];
 if(title&&key.endsWith('-trick-house'))return title+' (Trick House)';
 if(title&&key.startsWith('battle-royal-'))return title+' (Battle Royal Dome)';
 return title&&isHoennSharedTrainerKey(key)?title+' (Hoenn)':title;
}
