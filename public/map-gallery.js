// Keep Sinnoh's room names and progression consistent across DS and Switch.
const sinnohRooms = [
  [/^Sinnoh_Pok[eé]mon_League_/, 'Exterior'],
  [/^Pok[eé]mon_League_Vista_view_/i, 'Approach view'],
  [/^Pok[eé]mon_League_lobby_/i, 'Lobby'],
  [/^Elite_Four_Entrance_/, 'Elite Four entrance'],
  [/^Aaron_room_/i, 'Aaron’s chamber'],
  [/^Elite_Four_Connecting_Room_/, 'Connecting hallway'],
  [/^Bertha_room_/i, 'Bertha’s chamber'],
  [/^Flint_room_/i, 'Flint’s chamber'],
  [/^Lucian_room_/i, 'Lucian’s chamber'],
  [/^Cynthia_Room_Entrance_/, 'Champion’s entrance'],
  [/^Cynthia_room_/i, 'Cynthia’s chamber'],
  [/^Hall_of_Fame_/, 'Hall of Fame'],
];
export const sinnohMapEditions = new Set(['diamond','pearl','platinum','brilliant-diamond','shining-pearl']);
export function sinnohLeagueAsset(asset) {
  return asset.location === 'sinnoh-pokemon-league' ||
    asset.location === 'pokemon-league' && asset.versions?.some(game => sinnohMapEditions.has(game));
}
const roomIndex = asset => sinnohRooms.findIndex(([file]) => file.test(asset.file ?? ''));
function leagueLabel(asset) {
  if (!sinnohLeagueAsset(asset)) return;
  const label = sinnohRooms[roomIndex(asset)]?.[1];
  return label === 'Exterior' && asset.kind !== 'view' ? 'Exterior map' : label;
}

export function mapDisplayTitle(asset) {
  if (asset.kind === 'locator') return asset.title;
  const room = leagueLabel(asset);
  return room ? 'Sinnoh Pokémon League · ' + room : asset.title;
}

export function mapPickerTitle(asset) {
  if (asset.kind === 'locator') {
    const name = asset.title.replace(/\s+[—·]\s+(?:Location on the region map|locator)$/i, '').replace(/\s+locator$/i, '');
    return 'Where on the map · ' + name;
  }
  return leagueLabel(asset) ?? asset.title.replace(/ with Expansion Pass$/i,' — expanded region');
}

function areaKey(key) {
  if (/^paldea-(?:north|south|east|west)-province-area-/.test(key)) return key.slice(7);
  if (/^(?:sinnoh|kanto)-sea-route-\d+$/.test(key)) return key.replace('-sea-route-', '-route-');
  if (key==='kanto-victory-road-2') return 'kanto-victory-road-1';
  if (key==='victory-road') return 'sinnoh-victory-road';
  return key;
}

export function isAreaScreenshot(asset,location) {
  if (!asset.areaView) return false;
  return areaKey(asset.location) === areaKey(location) ||
    sinnohLeagueAsset(asset) && (location === 'sinnoh-pokemon-league' || location === 'pokemon-league');
}

export function mapImageKind(asset,location) {
  if (isAreaScreenshot(asset,location)) return 'In-game screenshot';
  if (asset.kind === 'locator') return 'In-game map location';
  if (asset.kind === 'view') return 'Reference view';
  return '';
}

export function mapImageCredit(asset) {
  return asset.archive ?? 'Bulbagarden Archives / ' + asset.contributor;
}

export function orderMapGallery(assets,location) {
  // Index stable IDs in display order, so rebuilding a picker keeps its selection.
  const rank = asset => {
    if (isAreaScreenshot(asset,location)) return 0;
    if (asset.kind === 'locator') return sinnohRooms.length + 2;
    if (sinnohLeagueAsset(asset)) {
      const room = roomIndex(asset);
      return room < 0 ? sinnohRooms.length + 1 : room + 1;
    }
    const direct = areaKey(asset.location) === areaKey(location);
    if (direct) return asset.kind === 'view' ? 2 : 1;
    return 3;
  };
  return assets.sort((a,b) => rank(a) - rank(b));
}
