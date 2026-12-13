import {writeFileSync} from 'node:fs';
import {buildTrainerDirectoryRows} from '../src/discord-autocomplete.js';
import {trainerDirectoryAsset} from '../src/discord-trainer-directory.js';

const rows=buildTrainerDirectoryRows({includeBundles:true});
writeFileSync(new URL('../public/'+trainerDirectoryAsset,import.meta.url),JSON.stringify(rows));
console.log(`Built Discord autocomplete for ${rows.length} trainer lookups.`);
