import { describe, it, expect } from 'vitest';
import { crossProject } from '../../src/games/cross-project';
describe('crossword input projection',()=>{
  it('case 1',()=>expect(crossProject("어휘력",["어","",""],"휘력").correct).toBe(true));
  it('case 2',()=>expect(crossProject("어휘력",["어","",""],"어휘력").correct).toBe(true));
  it('case 3',()=>expect(crossProject("어휘력",["","휘",""],"어력").correct).toBe(true));
  it('case 4',()=>expect(crossProject("어휘력",["어","",""],"휘국").correct).toBe(false));
  it('case 5',()=>expect(crossProject("학교",["",""],"학교").correct).toBe(true));
  it('case 6',()=>expect(crossProject("어휘력",["어","",""],"휘 력").correct).toBe(true));
  it('never overwrites crossing cells',()=>expect(crossProject('어휘력',['어','',''],'다른말').display[0]).toBe('어'));
});
