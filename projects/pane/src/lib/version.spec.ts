import { PANE_SPEC_VERSION } from './version';

describe('PANE_SPEC_VERSION', () => {
  it('names the Pane specification version the package implements', () => {
    expect(PANE_SPEC_VERSION).toBe('3.17.3');
  });

  it('is a semantic version', () => {
    expect(PANE_SPEC_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
  });
});
