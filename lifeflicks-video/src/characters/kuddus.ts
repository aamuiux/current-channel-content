import {Spec, CUST3, CHACHA_OLD, NURU} from './specs';

// Kuddus is new to the kit: same proportions and palette rules as the stall regulars.
// Dry winter clothes (striped sweater, lungi, socks); only his head is wet.
export const KUDDUS: Spec = {
  id: 'KD', H: 800, headR: 124, shoulderW: 214, hipW: 196, belly: 6,
  skin: '#c08355', skinShade: '#9e663d',
  hair: 'slick', hairColor: '#141010',
  top: 'tshirt', topColor: '#a8423b', topShade: '#86322d', topAccent: '#d99a35', sleeve: 'long',
  bottom: 'lungi', bottomColor: '#2f6b4f', bottomAccent: '#6fae8a',
  shoe: 'sneaker', shoeColor: '#ece3cf',
  mustache: 'none', browColor: '#141010', eyeScale: 1.06,
};

export const FAZLU: Spec = {...CUST3, shawl: '#7b5f86'};
export const HABIB: Spec = {...CHACHA_OLD, id: 'HB', shawl: '#8a8f7a'};
export {NURU};
