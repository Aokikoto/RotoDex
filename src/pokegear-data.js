// Verified against Bulbapedia's Pokégear and Radio pages and Serebii's game guides.
export const pokegearKey=value=>String(value??'').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g,'')==='pokegear';

const radioCard='Goldenrod Radio Tower 1F. Pass the reception quiz to unlock the Radio.';
const expnCard='Lavender Radio Tower 1F. Return the missing Machine Part to restore the Kanto Power Plant, then speak to the manager. Tune to Poké Flute to wake Snorlax east of Vermilion City.';
export const gearCards={
 gsc:[
  ['Pokégear','Mom gives it to you at home in New Bark Town at the beginning. The phone and the clock are available from the start.'],
  ['Map Card','Cherrygrove City. Follow the Guide Gent’s tour and he gives you the Map Card at the end.'],
  ['Radio Card',radioCard],['EXPN Card',expnCard+' In Crystal it is required for the other Kanto stations as well.'],
  ['Blue Card (Crystal)','Speak to Buena on Goldenrod Radio Tower 2F. It records points earned from Buena’s Password.'],
 ],
 hgss:[
  ['Pokégear','Mom gives it to you at home in New Bark Town before you leave for Mr. Pokémon’s house. The phone is available from the start.'],
  ['Map Card','Cherrygrove City. After the Guide Gent’s tour, try to leave north toward Route 30. He catches up and installs the Map Card.'],
  ['Radio Card',radioCard],['EXPN Card',expnCard],
  ['Blue Card','Speak to Buena on Goldenrod Radio Tower 2F. It records points earned from Buena’s Password.'],
 ],
};

const gen2Music='March on Sunday, Tuesday, Thursday and Saturday. Lullaby on Monday, Wednesday and Friday. March increases wild encounter frequency, and Lullaby reduces it.';
export const gearRadio={
 gsc:[
  ['Johto 4.5 · Pokédex Show','Daily 04:00–09:59. Reads entries for Pokémon you have caught.'],
  ['Johto 4.5 · Prof. Oak’s Pokémon Talk','Daily 10:00–03:59. Oak and DJ Mary discuss where Pokémon are found.'],
  ['Johto 7.5 · Pokémon Music','All day. '+gen2Music],
  ['Johto 8.5 · Lucky Number Show','All day. The Trainer ID lottery number changes on Fridays. Claim matching-ID prizes at Goldenrod Radio Tower.'],
  ['Johto 10.5 · Buena’s Password (Crystal)','Daily 18:00–23:59. Listen for the password and answer at Goldenrod Radio Tower 2F to earn a Blue Card point.'],
  ['Johto 13.5 · Mysterious Transmission','Ruins of Alph only. The eerie signal doubles the wild encounter rate.'],
  ['Johto 20.5 · Radio Transmission','Mahogany Town, Route 43 and Lake of Rage until the Rocket Hideout is cleared. Team Rocket uses this signal to force evolution.'],
  ['Kanto 16.5 · Places and People','All day. Lily talks about Trainers and places. Crystal needs the EXPN Card.'],
  ['Kanto 18.5 · Let’s All Sing!','All day. '+gen2Music+' Crystal needs the EXPN Card.'],
  ['Kanto 20.0 · Poké Flute','All day with the EXPN Card. Play it near the sleeping Snorlax by Diglett’s Cave.'],
  ['Team Rocket Announcement','Replaces regular programming during Team Rocket’s Goldenrod Radio Tower takeover.'],
 ],
 hgss:[
  ['Station 1 · Pokémon Music','All day. Before the National Pokédex, March plays Sunday, Monday, Wednesday and Friday. Lullaby plays Tuesday, Thursday and Saturday.'],
  ['Station 1 · March and Lullaby','After the National Pokédex, March plays Monday and Friday, and Lullaby plays Tuesday and Saturday. March increases wild encounter frequency, and Lullaby reduces it.'],
  ['Station 1 · Hoenn Sound','Wednesday after the National Pokédex. Keep the music playing to find Hoenn Pokémon in supported areas.'],
  ['Station 1 · Sinnoh Sound','Thursday after the National Pokédex. Keep the music playing to find Sinnoh Pokémon in supported areas.'],
  ['Station 1 · Pokémon Past Archive','Sunday after receiving GB Sounds. Plays Game Boy music. Before you have GB Sounds, Sunday continues to play Pokémon March.'],
  ['Station 2 · Prof. Oak’s Pokémon Talk','All day, top-right. Discusses where Pokémon appear. After the National Pokédex, it reports the daily swarm in Johto or Kanto.'],
  ['Station 3 · Town Channel','Bottom-left. That Town, These People and Trainer Profiles alternate each hour.'],
  ['Station 4 · Pokémon Search Party','Bottom-right. Daily at 00:00, 03:00, 06:00, 09:00, 12:00, 15:00, 18:00 and 21:00.'],
  ['Station 4 · Serial Radio Drama','Bottom-right. Daily at 01:00, 04:00, 07:00, 10:00, 13:00, 16:00, 19:00 and 22:00.'],
  ['Station 4 · Buena’s Password','Bottom-right. Daily at 02:00, 05:00, 08:00, 11:00, 14:00, 17:00, 20:00 and 23:00. Answer at Goldenrod Radio Tower 2F to earn a Blue Card point.'],
  ['Manual · Mysterious Transmission','Tune near the center in Ruins of Alph. The signal favors Unown forms you have yet to catch.'],
  ['Manual · Poké Flute','Tune near the top of the dial after getting the EXPN Card. Play it near Snorlax by Diglett’s Cave.'],
  ['Radio Transmission','Interferes with stations around Mahogany, Route 43 and the Lake of Rage until the Rocket Hideout is cleared.'],
  ['Team Rocket Announcement','Replaces regular programming during Team Rocket’s Goldenrod Radio Tower takeover.'],
 ],
};

const commonContacts=[
 ['Mom','New Bark Town','Registered when you receive the Pokégear. Handles savings and calls about purchases.'],
 ['Professor Elm','New Bark Town','Registered through the opening story. Calls about discoveries and story events.'],
];
const gen2Contacts=[
 ['Bill','Goldenrod City','Ask Bill’s younger sister at his family’s house. Call about space in the current PC Box.'],
 ['Bike Shop','Goldenrod City Bike Shop','Register through the story when you borrow the Bicycle. The owner eventually calls to let you keep it.'],
];
const remakeContacts=[
 ['Baoba','Route 39','Meet him on the way to Olivine City. Calls about Safari Zone expansions.'],
 ['Bill','Goldenrod City','Ask Bill’s sister at his house. Call Bill about PC storage space.'],
 ['Buena','Goldenrod Radio Tower 2F','Earn 30 Blue Card points to register her number.'],
 ['Day-Care Lady','Route 34 Day Care','Speak to her at the Day Care. Call to check level gains.'],
 ['Day-Care Man','Route 34 Day Care','Speak to him at the Day Care. Call about compatibility or Eggs.'],
 ['Ethan or Lyra','Route 34 Day Care','Your childhood friend exchanges numbers on the first visit.'],
 ['Kurt','Azalea Town','Talk to Kurt while arranging an Apricorn order. He calls when your Poké Balls are ready.'],
 ['Professor Oak','Mr. Pokémon’s house on Route 30','Registered when you meet him. Call for a Pokédex evaluation.'],
];
// Shared names, locations and documented HGSS ordinary-Trainer rematch windows.
const trainers=[
 ['Youngster Joey','Route 30','Monday daytime','','Fourth rematch can award HP Up.','Can give HP Up after a rematch.'],
 ['Bug Catcher Wade','Route 31','Tuesday night','Calls about the Bug-Catching Contest.','Can give Berries.','Calls about the Bug-Catching Contest and can give Berries.'],
 ['Picnicker Liz','Route 32','Thursday daytime'],
 ['Fisherman Ralph','Route 32','Wednesday morning','Calls during a Qwilfish swarm.'],
 ['Hiker Anthony','Route 33','Friday night','Calls during a Dunsparce swarm.'],
 ['Picnicker Gina','Route 34','Sunday daytime','','Can offer a Leaf Stone.','Can give Leaf Stones.'],
 ['Camper Todd','Route 34','Saturday morning','','Calls about the Goldenrod Department Store bargain sale.'],
 ['Bug Catcher Arnie','Route 35','Tuesday morning','Calls during a Yanma swarm.'],
 ['Juggler Irwin','Route 35','','Call to request a rematch in Gold or Silver.','Calls to chat.','Calls to chat.'],
 ['Pokéfan Beverly','National Park','','','Bring Marill in your party when you register her. Can give Nuggets.','Can give Nuggets.'],
 ['School Kid Jack','National Park','Monday morning'],
 ['School Kid Alan','Route 36','Wednesday daytime','','Can offer a Fire Stone.','Can give Fire Stones.'],
 ['Lass Dana','Route 38','Thursday night','','Can offer a Thunder Stone.','Can give Thunder Stones.'],
 ['School Kid Chad','Route 38','Friday morning','Calls during a Snubbull swarm in Gold and Silver.'],
 ['Pokéfan Derek','Route 39','','','Bring Pikachu in your party when you register him. Can give Nuggets.','Can give Nuggets.'],
 ['Sailor Huey','Olivine Lighthouse','Wednesday night','','Fourth rematch can award Protein.','Can give Protein after a rematch.'],
 ['Fisherman Chris / Tully','Route 42','Sunday daytime','','Can offer a Water Stone.','Can give Water Stones.'],
 ['Picnicker Tiffany','Route 43','Tuesday daytime','','Bring Clefairy in your party when you register her. Can give Pink Bows.','Can give Poké Dolls.'],
 ['Poké Maniac Brent','Route 43','Monday morning'],
 ['Bird Keeper Vance','Route 44','Wednesday night','','Second rematch can award Carbos.','Can give Carbos after a rematch.'],
 ['Fisherman Wilton','Route 44','Thursday morning','Calls during a Remoraid swarm in Gold and Silver.','Can offer Poké Balls.','Can give Poké Balls.'],
 ['Black Belt Kenji','Route 45','On an arranged day, 10:00–19:59','','Can offer PP Up on certain afternoons.','Call after he has arranged a date. Gives PP Up when defeated.'],
 ['Hiker Parry','Route 45','Friday daytime','Calls during a Marill swarm in Gold and Silver.','Second rematch can award Iron.','Can give Iron after a rematch.'],
 ['Picnicker Erin','Route 46','Saturday night','','Second rematch can award Calcium.','Can give Calcium after a rematch.'],
 ['Ace Trainer Beth / Jamie','Route 26','Friday daytime'],
 ['Ace Trainer Gaven','Route 26','Thursday morning'],
 ['Ace Trainer Reena','Route 27','Sunday morning'],
 ['Bird Keeper Jose','Route 27','Saturday night','','Can offer a Star Piece.','Can give Star Pieces.'],
];
const remakeTrainers=[
 ['Youngster Ian','Route 34','Saturday morning','Can give Berries.'],
 ['Firebreather Walt','Route 35','Monday daytime'],
 ['Lass Krise','National Park','Sunday morning'],
 ['Gentleman Alfred','Olivine Lighthouse','Tuesday daytime'],
 ['Bug Catcher Doug','Route 2','Wednesday morning','Can give Berries.'],
 ['Bug Catcher Rob','Route 2','Friday morning','Can give Berries.'],
 ['Fisherman Kyle','Route 12','Wednesday daytime'],
 ['Fisherman Kyler','Route 12','Thursday daytime'],
 ['Camper Tanner','Route 13','Monday night','Can give Sun Stones.'],
 ['Hiker Kenny','Route 13','Saturday daytime'],
 ['Young Couple Tim & Sue','Route 13','Friday daytime'],
 ['Bird Keeper Josh','Route 14','Tuesday night','Can give Shiny Stones.'],
 ['School Kid Torin','Route 14','Wednesday night'],
 ['School Kid Billy','Route 15','Friday night','Gives hints about obtaining Gym Leader numbers.'],
 ['Teacher Hillary','Route 15','Thursday night'],
 ['Twins Kay & Tia','Route 15','Saturday night','Can give Oval Stones.'],
 ['Biker Aiden','Route 17','Monday morning','Can give Dawn Stones.'],
 ['Biker Ernest','Route 17','Sunday daytime'],
 ['Biker Reese','Route 17','Sunday night','Can give Dusk Stones.'],
];

function contact([name,location,note]){
 return [name,location+' · '+note];
}

export function pokegearContacts(bundle,edition){
 const hgss=bundle==='hgss',crystal=edition==='crystal';
 const story=[...commonContacts,...(hgss?remakeContacts:gen2Contacts)].map(contact);
 if(crystal)story.push(contact(remakeContacts.find(([name])=>name==='Buena')));
 const regular=trainers.map(([name,location,call,gsNote,cNote,hgNote])=>{
  if(name.startsWith('Fisherman Chris'))name='Fisherman '+(hgss||crystal?'Tully':'Chris');
  if(name.startsWith('Ace Trainer Beth'))name=hgss?'Ace Trainer Jamie':'Cooltrainer Beth';
  if(!hgss)name=name.replace('Ace Trainer','Cooltrainer');
  const note=hgss?hgNote:[gsNote,cNote].filter((_,index)=>index===0||crystal).filter(Boolean).join(' ');
  return [name,location, hgss?call:null,note];
 });
 const roster=hgss?[...regular,...remakeTrainers]:regular;
 return [...story,...roster.map(([name,location,call,note])=>[
  name,[location+' · Talk after the first battle to register.',call?'Rematch call · '+call+'.':null,note].filter(Boolean).join('\n'),
 ])].sort(([a],[b])=>a.localeCompare(b,'en'));
}
