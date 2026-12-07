import { countText } from './count-text';
import { glassClass } from './glass';

describe('glassClass', () => {
  it('returns the glass classes of components.css', () => {
    expect(glassClass()).toBe('pn-glass');
    expect(glassClass('regular')).toBe('pn-glass');
    expect(glassClass('thin')).toBe('pn-glass pn-glass-thin');
    expect(glassClass('thick')).toBe('pn-glass pn-glass-thick');
  });
});

describe('countText', () => {
  it('shows 9+ from ten and nothing for empty counters', () => {
    expect([undefined, null, 0, ''].map((v) => countText(v))).toEqual([null, null, null, null]);
    expect(countText(9)).toBe('9');
    expect(countText(10)).toBe('9+');
    expect(countText('new')).toBe('new');
  });
});
