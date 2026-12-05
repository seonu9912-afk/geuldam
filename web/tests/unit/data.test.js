import {it,expect} from 'vitest';
import DATA from '../../src/data/game-data.json';
it('preserves prototype content',()=>{expect(DATA.words).toHaveLength(521);expect(DATA.context).toHaveLength(31);expect(DATA.words.every(w=>w.a&&w.q&&w.cat)).toBe(true);});
