import { baseStats, DEF_BY_ID, formName } from "./data";
import type { Placed } from "./combat";
import { BOARD_COLS, cost } from "./rules";

/** A story fight. Star on a piece is the form: Devimon is line 56 at 1, Etemon is line 43 at 2 and returns as MetalEtemon at 3, Vamdemon is line 56 at 2 and returns as VenomMyotismon at 3. */
export type MissionId = "devimon" | "etemon" | "myotismon";
export type MissionStar = 1 | 2 | 3;

export interface Piece {
  defId: number;
  star: 1 | 2 | 3;
  boss?: boolean;
}

export interface MissionStage {
  title: string;
  text: string;
  units: Piece[];
}

export interface MissionDef {
  id: MissionId;
  title: string;
  boss: string;
  text: string;
  bossPiece: { defId: number; star: 1 | 2 | 3 };
  /** Added on higher stars, and only once the story has left the opening. */
  reinforcements: Piece[];
  stages: MissionStage[];
}

const unit = (defId: number, star: 1 | 2 | 3 = 1): Piece => ({ defId, star });
const boss = (defId: number, star: 1 | 2 | 3): Piece => ({ defId, star, boss: true });

const TSUNOMON = 2;
const MINOMON = 9;
const TOKOMON = 4;
const GUMYMON = 10;
const MOONMON = 12;
const CHOCOMON = 14;
const KUNEMON = 25;
const SHELL = 33;
const SEA = 19;
const VOLCANO = 36;
const ANDROMON = 30;
const UNIMON = 51;
const LEOMON = 47;
const OGREMON = 45;
const WHALE = 31;
const GOMAMON = 27;
const FRIGIMON = 38;
const NUMEMON = 39;
const KOKATORI = 26;
const BIYOMON = 15;
const BAKEMON = 60;
const DEVIDEVI = 34;
const ICEDEVI = 59;
const DEVIMON = 56;
const TYRANO = 54;
const ETEMON = 43;
const NANIMON = 44;
const VADEMON = 50;
const VEGGI = 21;
const GEKOMON = 37;
const SKULL = 57;
const CRAB = 35;
const GESOMON = 41;
const GOTSUMON = 22;
const MAMMOTH = 46;
const WIZARD = 63;
const TAILMON = 13;

/**
 * File Island, in the order the children meet them.
 * Devimon stays at 1 star so the sprite remains Devimon.
 */
const DEVIMON_STAGES: MissionStage[] = [
  {
    title: "The Forest",
    text: "A little horned Digimon is rooting through the trees.",
    units: [unit(TSUNOMON)],
  },
  {
    title: "The Shore",
    text: "Two fresh Digimon creep out of the brush above the beach.",
    units: [unit(TSUNOMON), unit(TOKOMON)],
  },
  {
    title: "The Undergrowth",
    text: "More of the island's youngest Digimon wake up.",
    units: [unit(TSUNOMON), unit(TOKOMON), unit(TSUNOMON)],
  },
  {
    title: "Kunemon",
    text: "A beetle finds you, with the island's youngest still underfoot.",
    units: [unit(KUNEMON), unit(TSUNOMON), unit(TOKOMON), unit(MINOMON)],
  },
  {
    title: "The Beetles",
    text: "Kunemon keep coming, with the little ones still underfoot.",
    units: [unit(KUNEMON), unit(KUNEMON), unit(TSUNOMON), unit(TOKOMON), unit(MINOMON)],
  },
  {
    title: "Kuwagamon",
    text: "The beetle that chased you off the cliff comes back with his brood.",
    units: [
      unit(KUNEMON, 2),
      unit(KUNEMON),
      unit(TSUNOMON),
      unit(TOKOMON),
      unit(MINOMON),
      unit(TSUNOMON),
    ],
  },
  {
    title: "The Beach",
    text: "A shell crawls up out of the surf with the island's youngest.",
    units: [
      unit(KUNEMON),
      unit(BIYOMON),
      unit(TSUNOMON),
      unit(TOKOMON),
      unit(MINOMON),
      unit(TSUNOMON),
    ],
  },
  {
    title: "Shakomon",
    text: "Shakomon leads a beach full of smaller Digimon.",
    units: [
      unit(SHELL),
      unit(KUNEMON),
      unit(TSUNOMON),
      unit(TOKOMON),
      unit(MINOMON),
      unit(TSUNOMON),
    ],
  },
  {
    title: "Dragon Lake",
    text: "Betamon swarm the lake where Seadramon sleeps.",
    units: [unit(SEA), unit(GOMAMON), unit(TSUNOMON), unit(TOKOMON), unit(MINOMON), unit(TSUNOMON)],
  },
  {
    title: "Seadramon",
    text: "The lake dragon rises under a black gear, and the school follows.",
    units: [unit(SEA, 2), unit(SEA), unit(GOMAMON), unit(TSUNOMON), unit(TOKOMON), unit(MINOMON)],
  },
  {
    title: "The Foothills",
    text: "A candle Digimon lights the path, and the island comes with it.",
    units: [
      unit(VOLCANO),
      unit(KUNEMON),
      unit(BIYOMON),
      unit(TSUNOMON),
      unit(TOKOMON),
      unit(MINOMON),
    ],
  },
  {
    title: "The Volcano",
    text: "A flare lizard climbs out of the crater with a crowd behind it.",
    units: [
      unit(VOLCANO, 2),
      unit(KUNEMON),
      unit(BIYOMON),
      unit(TSUNOMON),
      unit(TOKOMON),
      unit(MINOMON),
      unit(TSUNOMON),
    ],
  },
  {
    title: "Shellmon",
    text: "The giant shell blocks the road, and the smaller shells crawl after it.",
    units: [
      unit(SHELL, 2),
      unit(SHELL),
      unit(TOKOMON),
      unit(TSUNOMON),
      unit(MINOMON),
      unit(TOKOMON),
      unit(TSUNOMON),
    ],
  },
  {
    title: "Guadromon",
    text: "A geared guard holds the factory door, with one Hagurumon still booting up.",
    units: [
      unit(ANDROMON, 2),
      unit(ANDROMON),
      unit(KUNEMON),
      unit(TSUNOMON),
      unit(TOKOMON),
      unit(MINOMON),
      unit(TSUNOMON),
    ],
  },
  {
    title: "Unimon's Gate",
    text: "A horned guardian circles above a flock of smaller birds.",
    units: [
      unit(UNIMON),
      unit(KOKATORI),
      unit(KOKATORI),
      unit(BIYOMON),
      unit(GUMYMON),
      unit(TOKOMON),
      unit(TSUNOMON),
    ],
  },
  {
    title: "Black Gear",
    text: "Leomon fights like the gear is driving his arm, and the bats keep him pointed at you.",
    units: [
      unit(LEOMON),
      unit(DEVIDEVI),
      unit(KUNEMON),
      unit(KUNEMON),
      unit(TSUNOMON),
      unit(TOKOMON),
      unit(MINOMON),
    ],
  },
  {
    title: "Ogremon",
    text: "Devimon's brute comes looking for a fight, and he brought a warband.",
    units: [
      unit(OGREMON),
      unit(KUNEMON, 2),
      unit(DEVIDEVI),
      unit(KUNEMON),
      unit(TSUNOMON),
      unit(TOKOMON),
      unit(MINOMON),
    ],
  },
  {
    title: "Andromon",
    text: "Andromon turns on you. Guadromon and the Hagurumon pour out of the factory behind him.",
    units: [
      unit(ANDROMON, 3),
      unit(ANDROMON, 2),
      unit(ANDROMON, 2),
      unit(ANDROMON),
      unit(ANDROMON),
      unit(ANDROMON),
      unit(ANDROMON),
      unit(TSUNOMON),
    ],
  },
  {
    title: "The Open Sea",
    text: "Whamon surfaces, and Dolphmon brings the smaller swimmers up with him.",
    units: [
      unit(WHALE, 3),
      unit(WHALE, 2),
      unit(WHALE),
      unit(SEA),
      unit(GOMAMON),
      unit(TSUNOMON),
      unit(TOKOMON),
      unit(MINOMON),
    ],
  },
  {
    title: "Frozen Plain",
    text: "Frigimon holds the snowfield, with SnowGoblimon filling the gaps.",
    units: [
      unit(FRIGIMON, 2),
      unit(FRIGIMON),
      unit(GOTSUMON),
      unit(GOTSUMON),
      unit(TSUNOMON),
      unit(TOKOMON),
      unit(MINOMON),
      unit(TSUNOMON),
    ],
  },
  {
    title: "Numemon Cave",
    text: "Garbagemon rules the trash heap, with Raremon and the Numemon under him.",
    units: [
      unit(NUMEMON, 3),
      unit(NUMEMON, 2),
      unit(NUMEMON),
      unit(GOTSUMON),
      unit(KUNEMON),
      unit(TSUNOMON),
      unit(TOKOMON),
      unit(MINOMON),
    ],
  },
  {
    title: "Kokatorimon",
    text: "The giant birds pen up anyone who wanders too far.",
    units: [
      unit(KOKATORI, 2),
      unit(KOKATORI, 2),
      unit(KOKATORI),
      unit(BIYOMON, 2),
      unit(BIYOMON),
      unit(GUMYMON),
      unit(GUMYMON),
      unit(TOKOMON),
    ],
  },
  {
    title: "Bakemon Temple",
    text: "A sheet drifts out of the shrine, and Devidramon leads the bats.",
    units: [
      unit(BAKEMON),
      unit(DEVIDEVI, 2),
      unit(DEVIDEVI),
      unit(KUNEMON),
      unit(MOONMON),
      unit(MOONMON),
      unit(TSUNOMON),
      unit(TOKOMON),
    ],
  },
  {
    title: "DemiDevimon",
    text: "Devidramon leads Devimon's bats.",
    units: [
      unit(DEVIDEVI, 2),
      unit(DEVIDEVI),
      unit(DEVIDEVI),
      unit(MOONMON),
      unit(MOONMON),
      unit(CHOCOMON),
      unit(TSUNOMON),
      unit(TOKOMON),
    ],
  },
  {
    title: "The Gate",
    text: "Ogremon and Leomon hold the road, with Guadromon and Kuwagamon still under the gears.",
    units: [
      unit(OGREMON),
      unit(LEOMON),
      unit(ANDROMON, 2),
      unit(KUNEMON, 2),
      unit(DEVIDEVI),
      unit(KUNEMON),
      unit(TSUNOMON),
      unit(MINOMON),
    ],
  },
  {
    title: "IceDevimon",
    text: "A colder Devimon holds the pass with the snow pack.",
    units: [
      unit(ICEDEVI),
      unit(FRIGIMON, 2),
      unit(FRIGIMON, 2),
      unit(FRIGIMON),
      unit(GOTSUMON),
      unit(DEVIDEVI),
      unit(TSUNOMON),
      unit(TOKOMON),
    ],
  },
  {
    title: "Devimon",
    text: "Devimon waits at the summit with Ogremon, Leomon, and the rest of his court.",
    units: [
      boss(DEVIMON, 1),
      unit(OGREMON),
      unit(LEOMON),
      unit(DEVIDEVI, 2),
      unit(KUNEMON, 2),
      unit(DEVIDEVI),
      unit(BAKEMON),
      unit(KUNEMON),
    ],
  },
];

/** Server continent. Etemon is the second form of his line, so he stays at 2 stars. */
const ETEMON_STAGES: MissionStage[] = [
  {
    title: "Desert Wind",
    text: "A little wind Digimon is the only thing moving in the dunes.",
    units: [unit(GUMYMON)],
  },
  {
    title: "The Dunes",
    text: "Two more strays pick up the desert wind.",
    units: [unit(GUMYMON), unit(TOKOMON)],
  },
  {
    title: "Canyon Trail",
    text: "A Muchomon scouts the canyon.",
    units: [unit(KOKATORI), unit(GUMYMON), unit(TOKOMON)],
  },
  {
    title: "Muchomon",
    text: "The scout comes back with the dune strays.",
    units: [unit(KOKATORI), unit(GUMYMON), unit(GUMYMON), unit(TOKOMON)],
  },
  {
    title: "The Wind",
    text: "Birds ride the gusts ahead of the giant.",
    units: [unit(KOKATORI), unit(BIYOMON), unit(GUMYMON), unit(GUMYMON), unit(TOKOMON)],
  },
  {
    title: "Kokatorimon",
    text: "The giant cockatoo owns this canyon, and one scout stays with him.",
    units: [unit(KOKATORI, 2), unit(KOKATORI), unit(GUMYMON), unit(GUMYMON), unit(TOKOMON)],
  },
  {
    title: "Vegiemon's Patch",
    text: "The diner's garden is guarded by seedlings and a scout.",
    units: [
      unit(VEGGI),
      unit(KOKATORI),
      unit(GUMYMON),
      unit(GUMYMON),
      unit(TOKOMON),
      unit(GUMYMON),
    ],
  },
  {
    title: "Vegiemon",
    text: "The gardener himself comes out, and the patch comes with him.",
    units: [
      unit(VEGGI, 2),
      unit(VEGGI),
      unit(KOKATORI),
      unit(GUMYMON),
      unit(GUMYMON),
      unit(TOKOMON),
    ],
  },
  {
    title: "The Pond",
    text: "The frogs start tuning, and the garden listens.",
    units: [
      unit(GEKOMON),
      unit(VEGGI),
      unit(KOKATORI),
      unit(GUMYMON),
      unit(TOKOMON),
      unit(GUMYMON),
    ],
  },
  {
    title: "Gekomon",
    text: "A champion frog takes the lead, and the chorus stays small.",
    units: [
      unit(GEKOMON, 2),
      unit(GEKOMON),
      unit(VEGGI),
      unit(GUMYMON),
      unit(TOKOMON),
      unit(GUMYMON),
    ],
  },
  {
    title: "Circus Road",
    text: "Sukamon has already gathered a crowd under Etemon's posters.",
    units: [
      unit(ETEMON),
      unit(KOKATORI),
      unit(GUMYMON),
      unit(GUMYMON),
      unit(VEGGI),
      unit(TOKOMON),
      unit(GUMYMON),
    ],
  },
  {
    title: "The Fans",
    text: "The crowd now includes a grown cockatoo.",
    units: [
      unit(ETEMON),
      unit(KOKATORI, 2),
      unit(KOKATORI),
      unit(GUMYMON),
      unit(GUMYMON),
      unit(VEGGI),
      unit(TOKOMON),
    ],
  },
  {
    title: "Nanimon",
    text: "The little alien works for the king of Server, with the fans still in tow.",
    units: [
      unit(NANIMON),
      unit(KOKATORI, 2),
      unit(KOKATORI),
      unit(GUMYMON),
      unit(GUMYMON),
      unit(VEGGI),
      unit(TOKOMON),
    ],
  },
  {
    title: "Pyramid Dust",
    text: "Geremon spills out of a half-buried door, and Vegiemon follows.",
    units: [
      unit(VADEMON),
      unit(VEGGI, 2),
      unit(VEGGI),
      unit(KOKATORI),
      unit(GUMYMON),
      unit(TOKOMON),
      unit(GUMYMON),
    ],
  },
  {
    title: "Tyrannomon",
    text: "A dinosaur blocks the road, with Kokatorimon overhead.",
    units: [
      unit(TYRANO),
      unit(KOKATORI, 2),
      unit(KOKATORI),
      unit(KOKATORI),
      unit(BIYOMON),
      unit(GUMYMON),
      unit(TOKOMON),
    ],
  },
  {
    title: "The Dig",
    text: "Geremon and the garden guard the pyramid's foot.",
    units: [
      unit(VADEMON),
      unit(VEGGI, 2),
      unit(VEGGI),
      unit(GEKOMON),
      unit(GUMYMON),
      unit(TOKOMON),
      unit(GUMYMON),
    ],
  },
  {
    title: "Vademon",
    text: "The alien in the pyramid wants your crest, and the garden comes down with him.",
    units: [
      unit(VADEMON, 2),
      unit(VEGGI, 2),
      unit(VEGGI),
      unit(KOKATORI),
      unit(GUMYMON),
      unit(TOKOMON),
      unit(GUMYMON),
    ],
  },
  {
    title: "Digitamamon's Diner",
    text: "The bill comes with the cook and the garden.",
    units: [
      unit(OGREMON, 2),
      unit(VEGGI, 2),
      unit(VEGGI),
      unit(KOKATORI),
      unit(GUMYMON),
      unit(TOKOMON),
      unit(GUMYMON),
      unit(GEKOMON),
    ],
  },
  {
    title: "Piximon's Trial",
    text: "Piximon says you are not ready, and he brought a flock to prove it.",
    units: [
      unit(UNIMON, 2),
      unit(KOKATORI),
      unit(KOKATORI),
      unit(BIYOMON),
      unit(GUMYMON),
      unit(GUMYMON),
      unit(TOKOMON),
      unit(VEGGI),
    ],
  },
  {
    title: "Datamon's Lab",
    text: "Andromon wakes the factory. Guadromon and the Hagurumon follow him out.",
    units: [
      unit(ANDROMON, 3),
      unit(ANDROMON, 2),
      unit(ANDROMON, 2),
      unit(ANDROMON),
      unit(ANDROMON),
      unit(ETEMON),
      unit(KOKATORI),
      unit(GUMYMON),
    ],
  },
  {
    title: "The Network",
    text: "Parrotmon takes Etemon's broadcast, with Kokatorimon and the flock behind him.",
    units: [
      unit(KOKATORI, 3),
      unit(KOKATORI, 2),
      unit(KOKATORI),
      unit(KOKATORI),
      unit(BIYOMON, 2),
      unit(BIYOMON),
      unit(GUMYMON),
      unit(TOKOMON),
    ],
  },
  {
    title: "ShogunGekomon",
    text: "The general wants a concert, and the band is on stage with him.",
    units: [
      unit(GEKOMON, 3),
      unit(GEKOMON, 2),
      unit(GEKOMON, 2),
      unit(GEKOMON),
      unit(VEGGI, 2),
      unit(VEGGI),
      unit(GUMYMON),
      unit(KOKATORI),
    ],
  },
  {
    title: "Dark Evolution",
    text: "DarkTyrannomon does not know which side it is on. The canyon follows anyway.",
    units: [
      unit(SKULL),
      unit(TYRANO),
      unit(KOKATORI, 2),
      unit(KOKATORI),
      unit(BIYOMON),
      unit(GUMYMON),
      unit(TOKOMON),
      unit(GUMYMON),
    ],
  },
  {
    title: "The Pyramid",
    text: "Vademon comes back down the steps with the garden and the birds.",
    units: [
      unit(VADEMON, 2),
      unit(VEGGI, 2),
      unit(VEGGI),
      unit(KOKATORI, 2),
      unit(ETEMON),
      unit(GUMYMON),
      unit(TOKOMON),
      unit(KOKATORI),
    ],
  },
  {
    title: "Colosseum",
    text: "GrappLeomon, Tyranomon, and the birds fill the arena.",
    units: [
      unit(LEOMON, 2),
      unit(TYRANO),
      unit(KOKATORI, 2),
      unit(KOKATORI),
      unit(KOKATORI),
      unit(GUMYMON),
      unit(TOKOMON),
      unit(VEGGI),
    ],
  },
  {
    title: "The Concert",
    text: "The opening act is Sukamon, the grown birds, and the garden.",
    units: [
      unit(ETEMON),
      unit(KOKATORI, 2),
      unit(KOKATORI, 2),
      unit(VEGGI, 2),
      unit(GEKOMON),
      unit(GUMYMON),
      unit(TOKOMON),
      unit(KOKATORI),
    ],
  },
  {
    title: "Etemon",
    text: "The king of Server takes the stage with Tyranomon, Vademon, and the rest of the show.",
    units: [
      boss(ETEMON, 2),
      unit(TYRANO),
      unit(KOKATORI, 2),
      unit(VEGGI, 2),
      unit(VADEMON),
      unit(NANIMON),
      unit(KOKATORI),
      unit(GUMYMON),
    ],
  },
  {
    title: "MetalEtemon",
    text: "Etemon falls, and MetalEtemon climbs back on stage. The fans are still there.",
    units: [
      boss(ETEMON, 3),
      unit(KOKATORI),
      unit(TOKOMON),
      unit(TOKOMON),
      unit(TOKOMON),
      unit(TOKOMON),
      unit(TOKOMON),
      unit(TOKOMON),
    ],
  },
];

/** Odaiba under Myotismon's fog. Vamdemon is the form on the board. */
const MYOTISMON_STAGES: MissionStage[] = [
  {
    title: "The Alley",
    text: "Something small watches from the end of the street.",
    units: [unit(MOONMON)],
  },
  {
    title: "Laundry Night",
    text: "Two little shadows slip between the lines.",
    units: [unit(MOONMON), unit(CHOCOMON)],
  },
  {
    title: "The Block",
    text: "The neighborhood's smallest Digimon have chosen a side.",
    units: [unit(MOONMON), unit(CHOCOMON), unit(MOONMON)],
  },
  {
    title: "Gotsumon",
    text: "The graveyard's little rocks pick a fight.",
    units: [unit(GOTSUMON), unit(MOONMON), unit(CHOCOMON), unit(MOONMON)],
  },
  {
    title: "The Stones",
    text: "More Gotsumon roll out of the graves.",
    units: [unit(GOTSUMON), unit(GOTSUMON), unit(MOONMON), unit(CHOCOMON), unit(MOONMON)],
  },
  {
    title: "DemiDevimon",
    text: "The bat Myotismon sent shows himself, with the alley still behind him.",
    units: [unit(DEVIDEVI), unit(MOONMON), unit(MOONMON), unit(CHOCOMON), unit(CHOCOMON)],
  },
  {
    title: "The Bat",
    text: "DemiDevimon comes back with the graveyard rocks.",
    units: [
      unit(DEVIDEVI),
      unit(GOTSUMON),
      unit(MOONMON),
      unit(MOONMON),
      unit(CHOCOMON),
      unit(CHOCOMON),
    ],
  },
  {
    title: "The Bay",
    text: "Gizamon climb the harbor wall with the graveyard rocks.",
    units: [
      unit(GESOMON),
      unit(GOTSUMON),
      unit(GOTSUMON),
      unit(MOONMON),
      unit(MOONMON),
      unit(CHOCOMON),
    ],
  },
  {
    title: "Numemon",
    text: "The sewer overflows onto the street.",
    units: [
      unit(NUMEMON),
      unit(GOTSUMON),
      unit(GOTSUMON),
      unit(MOONMON),
      unit(CHOCOMON),
      unit(MOONMON),
    ],
  },
  {
    title: "Raremon",
    text: "Raremon climbs out, and one Numemon follows.",
    units: [
      unit(NUMEMON, 2),
      unit(NUMEMON),
      unit(GOTSUMON),
      unit(MOONMON),
      unit(CHOCOMON),
      unit(MOONMON),
    ],
  },
  {
    title: "Gesomon",
    text: "The harbor grows a champion's tentacles, and the smaller ones stay.",
    units: [
      unit(GESOMON, 2),
      unit(GESOMON),
      unit(GOTSUMON),
      unit(GOTSUMON),
      unit(MOONMON),
      unit(CHOCOMON),
    ],
  },
  {
    title: "Bakemon",
    text: "One sheet rises off the line, and the street fills in behind it.",
    units: [
      unit(BAKEMON),
      unit(DEVIDEVI),
      unit(MOONMON),
      unit(MOONMON),
      unit(CHOCOMON),
      unit(CHOCOMON),
      unit(GOTSUMON),
    ],
  },
  {
    title: "The Sheets",
    text: "Bakemon brings another bat, and the alley comes with them.",
    units: [
      unit(BAKEMON),
      unit(DEVIDEVI),
      unit(DEVIDEVI),
      unit(MOONMON),
      unit(MOONMON),
      unit(CHOCOMON),
      unit(GOTSUMON),
    ],
  },
  {
    title: "Mammothmon",
    text: "A mammoth stampedes down the closed expressway, rocks rolling after it.",
    units: [
      unit(MAMMOTH, 2),
      unit(GOTSUMON),
      unit(GOTSUMON),
      unit(GOTSUMON),
      unit(MOONMON),
      unit(MOONMON),
      unit(CHOCOMON),
    ],
  },
  {
    title: "DarkTyrannomon",
    text: "Myotismon's dinosaur walks through the shopping district with a crowd.",
    units: [
      unit(SKULL),
      unit(DEVIDEVI),
      unit(GOTSUMON),
      unit(GOTSUMON),
      unit(MOONMON),
      unit(MOONMON),
      unit(CHOCOMON),
    ],
  },
  {
    title: "The Harbor",
    text: "Gesomon and a crab drag the fight back to the water.",
    units: [
      unit(GESOMON, 2),
      unit(CRAB),
      unit(GOTSUMON),
      unit(GOTSUMON),
      unit(MOONMON),
      unit(CHOCOMON),
      unit(MOONMON),
      unit(GESOMON),
    ],
  },
  {
    title: "Wizardmon",
    text: "The wizard blocks the road, and Devidramon fills the street behind him.",
    units: [
      unit(WIZARD),
      unit(DEVIDEVI, 2),
      unit(DEVIDEVI),
      unit(MOONMON),
      unit(MOONMON),
      unit(CHOCOMON),
      unit(GOTSUMON),
      unit(GOTSUMON),
    ],
  },
  {
    title: "Tailmon",
    text: "Tailmon still wears the ring. Plotmon and the bats come with her.",
    units: [
      unit(TAILMON, 3),
      unit(TAILMON, 2),
      unit(DEVIDEVI),
      unit(MOONMON),
      unit(MOONMON),
      unit(CHOCOMON),
      unit(CHOCOMON),
      unit(GOTSUMON),
    ],
  },
  {
    title: "The Avenue",
    text: "Phantomon leads the sheets, with Devidramon and the bats between them.",
    units: [
      unit(BAKEMON, 2),
      unit(DEVIDEVI, 2),
      unit(DEVIDEVI),
      unit(DEVIDEVI),
      unit(MOONMON),
      unit(CHOCOMON),
      unit(GOTSUMON),
      unit(GOTSUMON),
    ],
  },
  {
    title: "The Fog",
    text: "Devidramon leads a flock, and one sheet hangs in the fog.",
    units: [
      unit(DEVIDEVI, 2),
      unit(DEVIDEVI),
      unit(DEVIDEVI),
      unit(BAKEMON),
      unit(MOONMON),
      unit(MOONMON),
      unit(CHOCOMON),
      unit(GOTSUMON),
    ],
  },
  {
    title: "MegaSeadramon",
    text: "The bay dragon surfaces beside the Rainbow Bridge, and Seadramon and Gesomon follow.",
    units: [
      unit(SEA, 3),
      unit(SEA, 2),
      unit(GESOMON, 2),
      unit(GESOMON),
      unit(GOTSUMON),
      unit(MOONMON),
      unit(CHOCOMON),
      unit(GOTSUMON),
    ],
  },
  {
    title: "LadyDevimon",
    text: "Myotismon's lieutenant comes looking for the eighth child, with Devidramon and the bats.",
    units: [
      unit(ICEDEVI, 2),
      unit(DEVIDEVI, 2),
      unit(DEVIDEVI),
      unit(DEVIDEVI),
      unit(MOONMON),
      unit(CHOCOMON),
      unit(GOTSUMON),
      unit(GOTSUMON),
    ],
  },
  {
    title: "Shibuya",
    text: "LadyDevimon takes the crossing with Devidramon and the flock.",
    units: [
      unit(ICEDEVI, 2),
      unit(DEVIDEVI, 2),
      unit(DEVIDEVI),
      unit(GOTSUMON),
      unit(MOONMON),
      unit(CHOCOMON),
      unit(MOONMON),
      unit(GOTSUMON),
    ],
  },
  {
    title: "The Graveyard",
    text: "Wizardmon and Plotmon hold the gate, and the night does not thin out.",
    units: [
      unit(WIZARD),
      unit(TAILMON, 2),
      unit(DEVIDEVI, 2),
      unit(MOONMON),
      unit(MOONMON),
      unit(CHOCOMON),
      unit(GOTSUMON),
      unit(GOTSUMON),
    ],
  },
  {
    title: "Castle Gate",
    text: "Bakemon and Devidramon keep the fog castle's door.",
    units: [
      unit(BAKEMON),
      unit(DEVIDEVI, 2),
      unit(DEVIDEVI),
      unit(DEVIDEVI),
      unit(GOTSUMON),
      unit(GOTSUMON),
      unit(MOONMON),
      unit(CHOCOMON),
    ],
  },
  {
    title: "The Mansion",
    text: "Phantomon keeps the hall, with Devidramon on the stair.",
    units: [
      unit(BAKEMON, 2),
      unit(DEVIDEVI, 2),
      unit(DEVIDEVI),
      unit(MOONMON),
      unit(MOONMON),
      unit(CHOCOMON),
      unit(GOTSUMON),
      unit(GOTSUMON),
    ],
  },
  {
    title: "Myotismon",
    text: "Vamdemon steps through the fog with LadyDevimon, Bakemon, and the flock.",
    units: [
      boss(DEVIMON, 2),
      unit(ICEDEVI, 2),
      unit(DEVIDEVI, 2),
      unit(BAKEMON),
      unit(DEVIDEVI),
      unit(GOTSUMON),
      unit(MOONMON),
      unit(CHOCOMON),
    ],
  },
  {
    title: "VenomMyotismon",
    text: "Vamdemon falls, and VenomMyotismon rises in his place. The court is still standing.",
    units: [
      boss(DEVIMON, 3),
      unit(ICEDEVI, 2),
      unit(DEVIDEVI, 2),
      unit(BAKEMON),
      unit(DEVIDEVI),
      unit(GOTSUMON),
      unit(MOONMON),
      unit(CHOCOMON),
    ],
  },
];

export const MISSIONS: MissionDef[] = [
  {
    id: "devimon",
    title: "File Island",
    boss: "Devimon",
    text: "Black gears turn the island's Digimon against you. Devimon waits on Infinity Mountain.",
    bossPiece: { defId: DEVIMON, star: 1 },
    reinforcements: [unit(MINOMON), unit(KUNEMON, 2), unit(DEVIDEVI, 2)],
    stages: DEVIMON_STAGES,
  },
  {
    id: "etemon",
    title: "Server Continent",
    boss: "Etemon",
    text: "Cross the desert to the colosseum. Etemon is already singing about his victory.",
    bossPiece: { defId: ETEMON, star: 2 },
    reinforcements: [unit(GUMYMON), unit(KOKATORI, 2), unit(NANIMON)],
    stages: ETEMON_STAGES,
  },
  {
    id: "myotismon",
    title: "Odaiba",
    boss: "Myotismon",
    text: "Fog covers the city. DemiDevimon is hunting, and Vamdemon is already here.",
    bossPiece: { defId: DEVIMON, star: 2 },
    reinforcements: [unit(MOONMON), unit(DEVIDEVI, 2), unit(BAKEMON)],
    stages: MYOTISMON_STAGES,
  },
];

export const MISSION_BY_ID = Object.fromEntries(
  MISSIONS.map((mission) => [mission.id, mission]),
) as Record<MissionId, MissionDef>;

const CLEAR_KEY = "digi-tactics-mission-clears";

export function missionHp(star: MissionStar) {
  if (star === 1) return 100;
  if (star === 2) return 70;
  return 50;
}

export function starUnlocked(cleared: number, star: MissionStar) {
  return star === 1 || cleared >= star - 1;
}

export function readClears(): Record<MissionId, number> {
  const empty = { devimon: 0, etemon: 0, myotismon: 0 };
  if (typeof localStorage === "undefined") return empty;
  try {
    const raw = JSON.parse(localStorage.getItem(CLEAR_KEY) ?? "{}") as Partial<
      Record<MissionId, number>
    >;
    return {
      devimon: clampClear(raw.devimon),
      etemon: clampClear(raw.etemon),
      myotismon: clampClear(raw.myotismon),
    };
  } catch {
    return empty;
  }
}

export function recordClear(id: MissionId, star: MissionStar) {
  const clears = readClears();
  if (star <= clears[id] || typeof localStorage === "undefined") return clears;
  const next = { ...clears, [id]: star };
  writeClears(next);
  return next;
}

export function writeClears(clears: Record<MissionId, number>) {
  if (typeof localStorage !== "undefined") localStorage.setItem(CLEAR_KEY, JSON.stringify(clears));
}

/** Keep the best star per mission from two records. */
export function mergeClears(
  a: Record<MissionId, number>,
  b: Partial<Record<MissionId, number>>,
): Record<MissionId, number> {
  return {
    devimon: Math.max(a.devimon, clampClear(b.devimon)),
    etemon: Math.max(a.etemon, clampClear(b.etemon)),
    myotismon: Math.max(a.myotismon, clampClear(b.myotismon)),
  };
}

function clampClear(value: unknown) {
  return value === 1 || value === 2 || value === 3 ? value : 0;
}

export function missionBoard(id: MissionId, stageIndex: number, star: MissionStar): Placed[] {
  const mission = MISSION_BY_ID[id];
  const index = Math.max(0, Math.min(stageIndex, mission.stages.length - 1));
  const stage = mission.stages[index];
  return arrange(tune(stage.units, mission, index, star), `${id}-${index}`);
}

function tune(units: Piece[], mission: MissionDef, index: number, star: MissionStar): Piece[] {
  const next = units.map((piece) => ({ ...piece }));
  const bossLine = mission.bossPiece.defId;
  // 1 star is the story as written. Higher stars keep those squads and evolve the rookies,
  // then add a follower. Bosses stay the same form.
  if (star === 2) {
    if (index >= 6) promoteMinions(next, bossLine, 2);
    if (index >= 14) promoteMinions(next, bossLine, 2);
    if (index >= 8) next.push({ ...mission.reinforcements[0] });
    if (index >= 16) next.push({ ...mission.reinforcements[1] });
    if (index >= 22) copyStrongestAlly(next, bossLine);
  } else if (star === 3) {
    if (index >= 4) promoteMinions(next, bossLine, 3);
    if (index >= 12) promoteMinions(next, bossLine, 2);
    if (index >= 16) promoteChampion(next, bossLine);
    if (index >= 4) next.push({ ...mission.reinforcements[0] });
    if (index >= 10) next.push({ ...mission.reinforcements[1] });
    if (index >= 18) next.push({ ...mission.reinforcements[2] });
    if (index >= 20) copyStrongestAlly(next, bossLine);
  }
  return next;
}

function copyStrongestAlly(units: Piece[], bossLine: number) {
  const pick = units
    .filter((piece) => !piece.boss && piece.defId !== bossLine)
    .sort((a, b) => cost(b.defId) - cost(a.defId) || b.star - a.star)[0];
  if (!pick) return;
  units.push({ defId: pick.defId, star: pick.star });
}

function promoteMinions(units: Piece[], bossLine: number, count: number) {
  const picks = units
    .map((piece, index) => ({ piece, index }))
    .filter(
      ({ piece }) =>
        !piece.boss && piece.defId !== bossLine && piece.star === 1 && cost(piece.defId) <= 3,
    )
    .sort((a, b) => cost(a.piece.defId) - cost(b.piece.defId));
  for (const pick of picks.slice(0, count)) pick.piece.star = 2;
}

/** One existing champion becomes its ultimate. Cost 4 and 5 lines stay put so the boss form is not the only name that changes. */
function promoteChampion(units: Piece[], bossLine: number) {
  const pick = units
    .map((piece, index) => ({ piece, index }))
    .filter(
      ({ piece }) =>
        !piece.boss && piece.defId !== bossLine && piece.star === 2 && cost(piece.defId) <= 3,
    )
    .sort((a, b) => cost(b.piece.defId) - cost(a.piece.defId))[0];
  if (!pick) return;
  pick.piece.star = 3;
}

function arrange(pieces: Piece[], prefix: string): Placed[] {
  const rows: Piece[][] = [[], [], [], []];
  for (const piece of pieces) {
    const def = DEF_BY_ID.get(piece.defId);
    const range = def ? baseStats(def, piece.star).range : 1;
    const row = range >= 3 ? 3 : range === 2 ? 2 : 0;
    rows[row].push(piece);
  }
  for (let row = 0; row < rows.length; row++) {
    while (rows[row].length > BOARD_COLS) {
      const spill = row < 3 ? row + 1 : row - 1;
      const moved = rows[row].pop();
      if (moved) rows[spill].push(moved);
    }
  }
  const placed: Placed[] = [];
  const taken = new Set<string>();
  rows.forEach((group, row) => {
    const cols = spreadCols(group.length);
    const bossIndex = group.findIndex((piece) => piece.boss);
    if (bossIndex >= 0) {
      const center = cols.indexOf(3);
      const swap = center >= 0 ? center : Math.floor(group.length / 2);
      const hold = cols[bossIndex];
      cols[bossIndex] = cols[swap] ?? 3;
      cols[swap] = hold ?? 3;
    }
    group.forEach((piece, index) => {
      let col = cols[index] ?? 3;
      for (let guard = 0; taken.has(`${row},${col}`) && guard < BOARD_COLS; guard++)
        col = (col + 1) % BOARD_COLS;
      taken.add(`${row},${col}`);
      placed.push({
        uid: `${prefix}-${placed.length}`,
        defId: piece.defId,
        star: piece.star,
        row,
        col,
      });
    });
  });
  return placed;
}

function spreadCols(count: number) {
  if (count <= 0) return [];
  if (count === 1) return [3];
  return Array.from({ length: count }, (_, index) =>
    Math.round((index * (BOARD_COLS - 1)) / (count - 1)),
  );
}

export function stageLabel(id: MissionId, stageIndex: number) {
  const mission = MISSION_BY_ID[id];
  const stage = mission.stages[Math.max(0, Math.min(stageIndex, mission.stages.length - 1))];
  return stage;
}

export function bossName(id: MissionId) {
  const piece = MISSION_BY_ID[id].bossPiece;
  const def = DEF_BY_ID.get(piece.defId);
  return def ? formName(def, piece.star) : MISSION_BY_ID[id].boss;
}
