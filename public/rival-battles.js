import {sourcedRivalBattles} from './sourced-rival-battles.js';
import {alolaTrainerProfiles} from './alola-trainer-profiles.js';
import {rainbowRocketGrunts} from './alola-rocket-grunts.js';
import {galarTrainerProfiles} from './galar-trainer-profiles.js';

// Selected independently structured game facts. Each starter alternative is a separate battle record.
// Sources identify the specific game's battle tables; this is not a complete rival archive.
const bulb='https://bulbapedia.bulbagarden.net/wiki/';
const ids={Bulbasaur:1,Charmander:4,Squirtle:7,Wooloo:831,Grookey:810,Scorbunny:813,Sobble:816,Sprigatito:906,Fuecoco:909,Quaxly:912};
const m=(name,level,ability,moves)=>({name,id:ids[name],level,...(ability?{ability}:{}),...(moves?{moves:moves.split('|').map(name=>({name}))}:{})});
const records=[];
const add=(games,location,area,name,order,reward,source,team,starter=null,condition=null,extra={})=>{
 records.push({games:games.split(' '),location,area,name,order,reward,source:bulb+source,team,starter,condition:[starter?'Player chose '+starter:null,condition].filter(Boolean).join(' • ')||null,kind:'rival',...extra});
};
const strong=(starters)=>starters.map((s,i)=>[s,starters[(i+1)%3]]);
const weak=(starters)=>starters.map((s,i)=>[s,starters[(i+2)%3]]);
const abilities={Bulbasaur:'Overgrow',Charmander:'Blaze',Squirtle:'Torrent',Grookey:'Overgrow',Scorbunny:'Blaze',Sobble:'Torrent',Sprigatito:'Overgrow',Fuecoco:'Blaze',Quaxly:'Torrent'};
const starter=(name,level)=>m(name,level,abilities[name]);
const frlgLabMoves={Bulbasaur:'Tackle|Growl',Charmander:'Scratch|Growl',Squirtle:'Tackle|Tail Whip'};
for(const [player,opponent] of strong(['Bulbasaur','Charmander','Squirtle'])){
 add('firered leafgreen','pallet-town','Professor Oak’s Laboratory','Blue',1,80,'Blue_(game)/FireRed_and_LeafGreen#First_battle',
  [m(opponent,5,abilities[opponent],frlgLabMoves[opponent])],player,
  'After choosing your starter, Blue challenges you in the lab. The story continues whether you win or lose.',{role:'Pokémon Trainer'});
}
for(const [player,opponent] of weak(['Sprigatito','Fuecoco','Quaxly']))add('scarlet violet','cabo-poco','Beach battle court','Nemona',1,300,'Nemona',[starter(opponent,5)],player);
// Isle of Armor story and daily rematches. Parties scale at the Darkest Day.
const armorRivals = [
  ["Klara", "sword", [
    [[1440, 7200], [
      ["Venipede", [10, 58], "Poison Point", "Poison Tail"],
      ["Galarian Slowpoke", [12, 60], "Gluttony", "Confusion|Acid", 10164],
    ]],
    [[2280, 7560], [
      ["Galarian Slowpoke", [18, 62], "Gluttony", "Confusion|Acid", 10164],
      ["Koffing", [18, 62], "Levitate", "Clear Smog|Assurance"],
      ["Whirlipede", [19, 63], "Poison Point", "Poison Tail|Bug Bite"],
    ]],
    [[3000, 8040], [
      ["Skorupi", [23, 65], "Battle Armor", "Bite|Poison Fang"],
      ["Galarian Weezing", [24, 66], "Levitate", "Clear Smog|Assurance", 10167],
      ["Whirlipede", [24, 66], "Poison Point", "Poison Tail|Bug Bite"],
      ["Galarian Slowbro", [25, 67], "Quick Draw", "Water Pulse|Shell Side Arm|Confusion", 10165],
    ]],
    [[8040], [
      ["Drapion", [65], "Battle Armor", "X-Scissor|Poison Fang|Crunch|Ice Fang"],
      ["Galarian Weezing", [66], "Levitate", "Toxic|Heat Wave|Protect|Strange Steam", 10167],
      ["Scolipede", [66], "Poison Point", "Smart Strike|Poison Jab|Megahorn|Protect"],
      ["Galarian Slowbro", [67], "Quick Draw", "Scald|Shell Side Arm|Focus Blast|Psychic", 10165],
    ]],
    [[11200], [
      ["Galarian Slowking", [68], "Curious Medicine", "Scald|Eerie Spell|Power Gem|Blizzard", 10172],
      ["Galarian Weezing", [68], "Levitate", "Toxic|Heat Wave|Protect|Strange Steam", 10167],
      ["Drapion", [68], "Battle Armor", "X-Scissor|Poison Fang|Crunch|Ice Fang"],
      ["Scolipede", [69], "Poison Point", "Smart Strike|Poison Jab|Megahorn|Protect"],
      ["Galarian Slowbro", [70], "Quick Draw", "Scald|Shell Side Arm|Focus Blast|Psychic", 10165],
    ]],
  ]],
  ["Avery", "shield", [
    [[1440, 7200], [
      ["Abra", [10, 58], "Synchronize", "Confusion"],
      ["Galarian Slowpoke", [12, 60], "Gluttony", "Confusion|Acid", 10164],
    ]],
    [[2280, 7560], [
      ["Galarian Slowpoke", [18, 62], "Gluttony", "Acid|Confusion", 10164],
      ["Woobat", [18, 62], "Unaware", "Confusion|Air Cutter"],
      ["Kadabra", [19, 63], "Synchronize", "Psybeam|Swift"],
    ]],
    [[3000, 8040], [
      ["Galarian Ponyta", [23, 65], "Run Away", "Psybeam|Fairy Wind", 10162],
      ["Swoobat", [24, 66], "Unaware", "Confusion|Air Cutter"],
      ["Kadabra", [24, 66], "Synchronize", "Psybeam|Swift"],
      ["Galarian Slowbro", [25, 67], "Quick Draw", "Water Pulse|Shell Side Arm|Confusion", 10165],
    ]],
    [[8040], [
      ["Galarian Rapidash", [65], "Run Away", "Psychic|Mystical Fire|Quick Attack|Dazzling Gleam", 10163],
      ["Swoobat", [66], "Unaware", "Psychic|Air Slash|Energy Ball|Future Sight"],
      ["Alakazam", [66], "Synchronize", "Psychic|Shadow Ball|Tri Attack|Reflect"],
      ["Galarian Slowbro", [67], "Quick Draw", "Scald|Shell Side Arm|Focus Blast|Psychic", 10165],
    ]],
    [[11200], [
      ["Galarian Slowbro", [68], "Quick Draw", "Scald|Shell Side Arm|Focus Blast|Psychic", 10165],
      ["Galarian Rapidash", [68], "Run Away", "Psychic|Mystical Fire|Quick Attack|Dazzling Gleam", 10163],
      ["Swoobat", [68], "Unaware", "Psychic|Air Slash|Energy Ball|Future Sight"],
      ["Alakazam", [69], "Synchronize", "Psychic|Shadow Ball|Tri Attack|Reflect"],
      ["Galarian Slowking", [70], "Curious Medicine", "Scald|Eerie Spell|Power Gem|Blizzard", 10172],
    ]],
  ]],
];

const armorStages = [
  ['fields-of-honor', 'Fields of Honor', 'First_battle', 'First Battle'],
  ['warm-up-tunnel', 'Warm-Up Tunnel', 'Second_battle', 'Second Trial'],
  ['master-dojo', 'Battle Court, Master Dojo', 'Third_battle', 'Final Trial'],
  ['master-dojo', 'Battle Court, Master Dojo', 'Rematches', 'Daily Rematch (Rare League Card)'],
  ['master-dojo', 'Battle Court, Master Dojo', 'After_completing_the_Galarian_Star_Tournament', 'Daily Rematch (After Galarian Star Tournament)'],
];
const armorRivalPortraits={
  Klara:'https://archives.bulbagarden.net/media/upload/thumb/1/14/VSKlara.png/150px-VSKlara.png',
  Avery:'https://archives.bulbagarden.net/media/upload/thumb/9/94/VSAvery.png/150px-VSAvery.png',
};
for (const [trainer, game, battles] of armorRivals) {
  for (const [i, [rewards, party]] of battles.entries()) {
    const [location, area, anchor, label] = armorStages[i];
    for (const [variant, reward] of rewards.entries()) {
      const team = party.map(([name, levels, ability, moves, id]) => ({
        ...m(name, levels[variant], ability, moves),
        ...(id ? {id} : {}),
      }));
      const conditions = rewards.length === 2
        ? [variant === 0 ? 'Before the Darkest Day' : 'After the Darkest Day']
        : [i === 3 ? 'Daily rematch after obtaining the rare League Card' : 'Daily rematch after completing the Galarian Star Tournament'];
      if (i === 2) conditions.push(game === 'sword' ? 'Two layers of Toxic Spikes on the player’s side' : 'Psychic Terrain at battle start');
      if (i === 2 || i === 3) conditions.push('Dynamax: Galarian Slowbro');
      if (i === 4) conditions.push(game === 'shield' ? 'Dynamax: Galarian Slowking' : 'Dynamax: Galarian Slowbro');
      const order=i<3?2*i+variant+1:i+4;
      const battleKind=i<3?label+(variant===0?' (Before Darkest Day)':' (After Darkest Day)'):label;
      add('the-isle-of-armor-' + game, location, area, trainer, order, reward, trainer + '#' + anchor,
        team, null, conditions.join(' • '), {
          role: i === 4 ? 'Gym Leader' : 'Pokémon Trainer',
          battleKind,encounterLocation:area,portrait:armorRivalPortraits[trainer],sourcedRival:true,
          extraSources: ['https://www.serebii.net/swordshield/klaraavery.shtml'],
        });
    }
  }
}

export const rivalBattles=Object.freeze([...records,...sourcedRivalBattles,...alolaTrainerProfiles,...rainbowRocketGrunts,...galarTrainerProfiles]);
export const rivalsAt=(location,game)=>rivalBattles.filter(r=>(r.location===location||r.alternateLocations?.includes(location))&&r.games.includes(game));
export const rivalGamesAt=location=>[...new Set(rivalBattles.filter(r=>r.location===location||r.alternateLocations?.includes(location)).flatMap(r=>r.games))];
