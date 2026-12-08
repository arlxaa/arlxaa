// Hand-made pixel sprites for the deep-ocean theme. Every map is a list of rows; '.' is transparent.
import { C, sprite } from './pixel.mjs';

export const BUBBLE = ['.BBB.', 'BH..B', 'B...B', 'B...B', '.BBB.'];
export const BUBBLE_SM = ['.B.', 'B.B', '.B.'];
export const SPARK = ['.C.', 'CWC', '.C.'];
export const SPARK_LG = ['..C..', '..C..', 'CCWCC', '..C..', '..C..'];

// little fish, facing left (swims right → left)
export const FISH = ['..FFF.F', '.FFFFFF', 'FEFFFF.', '.FFFFFF', '..FFF.F'];

// seaweed sways between two frames
export const WEED_A = ['.GG.', 'GG..', 'GG..', '.GG.', '..GG', '..GG', '.GG.', 'GG..', 'GG..', '.GG.', '..GG', '.GG.'];
export const WEED_B = ['.GG.', '..GG', '..GG', '.GG.', 'GG..', 'GG..', '.GG.', '..GG', '..GG', '.GG.', 'GG..', '.GG.'];
export const CORAL = ['k...k..', 'K.k.K.k', 'KK.KK.K', '.KK.KKK', '..KKK..', '..KK...', '..KK...'];
export const STAR = ['..Y..', '..Y..', 'YYYYY', '.YYY.', 'Y...Y'];
export const MINI_HEART = ['.K.K.', 'KKKKK', '.KKK.', '..K..'];

export const DECO_PAL = {
  Y: C.yel2, W: C.white, K: C.pink3, k: C.pink1, G: C.aqua3, B: C.cyan2, H: C.white, C: C.cyan2, F: C.yel2, E: C.line,
};

// 7x7 icons for the stats card
export const ICONS = {
  star: ['...Y...', '..YYY..', 'YYYYYYY', '.YYYYY.', '..YYY..', '.YY.YY.', 'YY...YY'],
  heart: ['.KK.KK.', 'KKKKKKK', 'KKKKKKK', '.KKKKK.', '..KKK..', '...K...', '.......'],
  flame: ['...R...', '..RR...', '..RRR.R', '.RRYRRR', 'RRYYYRR', 'RRYYYRR', '.RRYRR.'],
  gem: ['.......', '.MMMMM.', 'MMWMMMM', '.MMMMM.', '..MMM..', '...M...', '.......'],
  cal: ['.O...O.', 'OOOOOOO', 'O.....O', 'O.M.M.O', 'O.....O', 'O.M.M.O', 'OOOOOOO'],
  pr: ['.L.....', 'LLL..L.', '.L...LL', '.L.LLLL', '.L...LL', 'LLL..L.', '.L.....'],
  bug: ['.O...O.', '..OOO..', '.OKKKO.', 'OKOKOKO', '.OKKKO.', 'OKOKOKO', '.OOOOO.'],
};
export const ICON_PAL = { Y: C.yel2, K: C.pink3, R: C.pink3, M: C.aqua2, W: C.white, O: C.textSoft, L: C.lav2 };

export const drawIcon = (name, opts) => sprite(ICONS[name], ICON_PAL, opts);
