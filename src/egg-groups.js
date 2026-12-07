// English names paired with the stable PokéAPI identifiers and legacy aliases.
export const eggGroups=[
 ['monster','Monster'],
 ['water1','Water 1'],
 ['bug','Bug'],
 ['flying','Flying'],
 ['ground','Field'],
 ['fairy','Fairy'],
 ['plant','Grass'],
 ['humanshape','Human-Like','Humanoid'],
 ['water3','Water 3'],
 ['mineral','Mineral'],
 ['indeterminate','Amorphous'],
 ['water2','Water 2'],
 ['ditto','Ditto'],
 ['dragon','Dragon'],
 ['no-eggs','Undiscovered','No Eggs Discovered'],
].map(([key,name,...aliases],index)=>({key,name,id:index+1,aliases}));
