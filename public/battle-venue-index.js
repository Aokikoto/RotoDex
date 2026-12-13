// Published Gym venue names and the games in which they are used for badges.
// The Kantonian Gym is a separate optional venue in Ultra Sun and Ultra Moon.
const groups = {
  kanto: ['Pewter Cerulean Vermilion Celadon Fuchsia Saffron Cinnabar Viridian', [1,2,3,4,7]],
  johto: ['Violet Azalea Goldenrod Ecruteak Cianwood Olivine Mahogany Blackthorn', [2,4]],
  hoenn: ['Rustboro Dewford Mauville Lavaridge Petalburg Fortree Mossdeep Sootopolis', [3,6]],
  sinnoh: ['Oreburgh Eterna Veilstone Pastoria Hearthome Canalave Snowpoint Sunyshore', [4,8]],
  unova: ['Striaton Nacrene Castelia Nimbasa Driftveil Mistralton Icirrus Opelucid Aspertia Virbank Humilau', [5]],
  kalos: ['Santalune Cyllage Shalour Coumarine Lumiose Laverre Anistar Snowbelle', [6]],
  alola: ['Kantonian', [7]],
  galar: ['Turffield Hulbury Motostoke Stow-on-Side Ballonlea Circhester Spikemuth Hammerlocke', [8]],
  paldea: ['Cortondo Artazon Levincia Cascarrafa Medali Montenevera Alfornada Glaseado', [9]],
};

const gymKey = name => name.toLowerCase() + '-gym';
export const gymVenuePlaces = Object.entries(groups).flatMap(([region,[names,generations]]) =>
  names.split(' ').map(name => {
    const suffix = region === 'galar' && name !== 'Spikemuth' ? 'Stadium' : 'Gym';
    const label = name + ' ' + suffix;
    return [gymKey(name),label,region,generations,label.replaceAll(' ','_')];
  })
);
const gymKeys = new Set(gymVenuePlaces.map(([key]) => key));

export function gymVenueForFile(file) {
  const match = /^(.+?)_(?:Gym|Stadium)(?:[_.]|$)/i.exec(file ?? '');
  if (!match) return undefined;
  const key = gymKey(match[1].replace(/_Ghost$/i,'').replaceAll('_','-'));
  return gymKeys.has(key) ? key : undefined;
}

const kanto = groups.kanto[0];
const johtoKanto = groups.johto[0] + ' ' + kanto;
const hoenn = groups.hoenn[0];
const sinnoh = groups.sinnoh[0];
const rosters = {
  rby:kanto, 'rbg-jp':kanto, gsc:johtoKanto, rs:hoenn, emerald:hoenn, frlg:kanto,
  dp:sinnoh, platinum:sinnoh, hgss:johtoKanto,
  bw:'Striaton Nacrene Castelia Nimbasa Driftveil Mistralton Icirrus Opelucid',
  b2w2:'Aspertia Virbank Castelia Nimbasa Driftveil Mistralton Opelucid Humilau',
  xy:groups.kalos[0], oras:hoenn, usum:groups.alola[0], lgpe:kanto, swsh:groups.galar[0],
  bdsp:sinnoh, sv:groups.paldea[0],
};
export const gymVenuesByBundle = Object.fromEntries(Object.entries(rosters).map(([bundle,names]) =>
  [bundle,names.split(' ').map(gymKey)]
));
