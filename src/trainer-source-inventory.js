// Normalized factual encounter inventory. Source URLs are retained per row.
// This is the input to the generic reconciliation engine, not a ROM ID table.
const kalos=[
  [
    9,
    "orion",
    "Sky Battle",
    [
      [
        "Ledian",
        21
      ]
    ]
  ],
  [
    10,
    "robert",
    "First Battle",
    [
      [
        "Solosis",
        22
      ]
    ]
  ],
  [
    10,
    "fumiko",
    "First Battle",
    [
      [
        "Skiploom",
        19
      ],
      [
        "Dunsparce",
        19
      ],
      [
        "Azumarill",
        19
      ]
    ]
  ],
  [
    10,
    "sayid",
    "First Battle",
    [
      [
        "Meditite",
        19
      ],
      [
        "Kirlia",
        21
      ]
    ]
  ],
  [
    10,
    "tomoko",
    "First Battle",
    [
      [
        "Drifloon",
        19
      ],
      [
        "Pachirisu",
        19
      ],
      [
        "Hippopotas",
        19
      ]
    ]
  ],
  [
    10,
    "grunt",
    "First Battle",
    [
      [
        "Houndour",
        21
      ],
      [
        "Golbat",
        23
      ]
    ],
    "After earning the Cliff Badge"
  ],
  [
    10,
    "grunt",
    "First Battle",
    [
      [
        "Electrike",
        23
      ],
      [
        "Croagunk",
        21
      ]
    ],
    "After earning the Cliff Badge; Pokéarth lists Croagunk at Lv. 23, Bulbapedia and ROM agree on Lv. 21"
  ],
  [
    10,
    "grunt",
    "First Battle",
    [
      [
        "Gulpin",
        24
      ]
    ],
    "After earning the Cliff Badge"
  ],
  [
    11,
    "emanuel",
    "First Battle",
    [
      [
        "Solosis",
        24
      ],
      [
        "Sigilyph",
        24
      ]
    ]
  ],
  [
    11,
    "gerardine",
    "First Battle",
    [
      [
        "Mienfoo",
        28
      ]
    ]
  ],
  [
    11,
    "frank-sly",
    "Double Battle",
    [
      [
        "Mr. Mime",
        26
      ],
      [
        "Machoke",
        28
      ]
    ],
    "Pokéarth reverses the two levels; Bulbapedia and ROM agree"
  ],
  [
    11,
    "yvette",
    "Sky Battle",
    [
      [
        "Emolga",
        23
      ],
      [
        "Staravia",
        24
      ],
      [
        "Wingull",
        23
      ]
    ]
  ],
  [
    12,
    "alessandro",
    "First Battle",
    [
      [
        "Qwilfish",
        29
      ],
      [
        "Binacle",
        27
      ]
    ],
    "Requires Surf; Pokéarth lists Binacle at Lv. 29, Bulbapedia and ROM agree on Lv. 27"
  ],
  [
    12,
    "joren",
    "First Battle",
    [
      [
        "Linoone",
        28
      ]
    ]
  ],
  [
    12,
    "amala",
    "First Battle",
    [
      [
        "Seviper",
        27
      ],
      [
        "Miltank",
        29
      ]
    ]
  ],
  [
    12,
    "aidan",
    "First Battle",
    [
      [
        "Yanma",
        27
      ],
      [
        "Whirlipede",
        27
      ],
      [
        "Mothim",
        27
      ]
    ]
  ],
  [
    12,
    "foster",
    "First Battle",
    [
      [
        "Zangoose",
        27
      ],
      [
        "Tauros",
        29
      ]
    ]
  ],
  [
    12,
    "murray",
    "First Battle",
    [
      [
        "Magikarp",
        24
      ],
      [
        "Magikarp",
        24
      ],
      [
        "Magikarp",
        24
      ],
      [
        "Magikarp",
        24
      ],
      [
        "Magikarp",
        24
      ],
      [
        "Magikarp",
        24
      ]
    ]
  ]
];
export const sourceInventory=kalos.flatMap(([route,trainer,kind,party,condition])=>['x','y'].map(game=>({
 game,trainer,kind,party,location:'Route '+route,condition:condition||null,
 sources:['https://www.serebii.net/pokearth/kalos/route'+route+'.shtml','https://bulbapedia.bulbagarden.net/wiki/Kalos_Route_'+route]
})));
