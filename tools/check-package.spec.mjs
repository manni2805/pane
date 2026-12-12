import { describe, expect, it } from 'vitest';
import { bundleName, checkPackage, entryPointsOf } from './check-package.mjs';

const source = {
  name: '@manni2805/pane',
  exports: {
    '.': './src/public-api.ts',
    './core': './src/lib/core/index.ts',
    './internal/util': './src/lib/util/index.ts',
    './button': './src/lib/button/index.ts',
    './styles/*': './styles/*',
    './fonts/*': './fonts/*',
  },
};

const conditions = (bundle) => ({
  types: `./types/${bundle}.d.ts`,
  default: `./fesm2022/${bundle}.mjs`,
});

/** A built package that matches `source`; `change` adjusts it per test. */
function built(change = (pkg) => pkg) {
  const files = {
    'fesm2022/manni2805-pane.mjs': [
      'export * from "@manni2805/pane/core";',
      'export * from "@manni2805/pane/button";',
      '//# sourceMappingURL=manni2805-pane.mjs.map',
    ].join('\n'),
    'fesm2022/manni2805-pane.mjs.map': '{}',
    'fesm2022/manni2805-pane-core.mjs':
      'const PANE_SPEC_VERSION = "3.19.0";\nexport { PANE_SPEC_VERSION };',
    'fesm2022/manni2805-pane-internal-util.mjs': 'function glassClass() {}\nexport { glassClass };',
    'fesm2022/manni2805-pane-button.mjs': [
      'import { PnI18n } from "@manni2805/pane/core";',
      'import { glassClass } from "@manni2805/pane/internal/util";',
      'import * as i0 from "@angular/core";',
      'class PnButton {}',
      'export { PnButton };',
    ].join('\n'),
    'types/manni2805-pane.d.ts': 'export * from "@manni2805/pane/core";',
    'types/manni2805-pane-core.d.ts': 'export declare const PANE_SPEC_VERSION = "3.19.0";',
    'types/manni2805-pane-internal-util.d.ts': 'export declare function glassClass(): string;',
    'types/manni2805-pane-button.d.ts': 'export declare class PnButton {}',
  };
  const pkg = {
    name: '@manni2805/pane',
    exports: {
      '.': conditions('manni2805-pane'),
      './core': conditions('manni2805-pane-core'),
      './internal/util': conditions('manni2805-pane-internal-util'),
      './button': conditions('manni2805-pane-button'),
      './styles/*': './styles/*',
      './fonts/*': './fonts/*',
      './package.json': { default: './package.json' },
    },
  };
  return change({ pkg, files });
}

const check = (dist) => checkPackage({ source, built: dist.pkg, files: dist.files });

describe('entryPointsOf', () => {
  it('lists the exports with a TypeScript source, primary first', () => {
    expect(entryPointsOf(source)).toEqual([
      { subpath: '.', bundle: 'manni2805-pane', isPrimary: true, isInternal: false },
      { subpath: './core', bundle: 'manni2805-pane-core', isPrimary: false, isInternal: false },
      {
        subpath: './internal/util',
        bundle: 'manni2805-pane-internal-util',
        isPrimary: false,
        isInternal: true,
      },
      { subpath: './button', bundle: 'manni2805-pane-button', isPrimary: false, isInternal: false },
    ]);
  });

  it('names bundles like the library builder', () => {
    expect(bundleName('@manni2805/pane', '.')).toBe('manni2805-pane');
    expect(bundleName('@manni2805/pane', './internal/util')).toBe('manni2805-pane-internal-util');
  });
});

describe('checkPackage', () => {
  it('accepts one module file per entry point, listed in exports', () => {
    expect(check(built())).toEqual([]);
  });

  it('requires every entry point in exports, with its types and module file', () => {
    const dist = built((d) => {
      delete d.pkg.exports['./button'];
      d.pkg.exports['./core'] = { default: './fesm2022/manni2805-pane-core.mjs' };
      return d;
    });
    expect(check(dist)).toEqual([
      'exports["./core"].types must be "./types/manni2805-pane-core.d.ts"',
      'exports has no entry point "./button"',
    ]);
  });

  it('requires the module and type files of every entry point', () => {
    const dist = built((d) => {
      delete d.files['fesm2022/manni2805-pane-button.mjs'];
      delete d.files['types/manni2805-pane-button.d.ts'];
      return d;
    });
    expect(check(dist)).toEqual([
      'missing fesm2022/manni2805-pane-button.mjs of entry point "./button"',
      'missing types/manni2805-pane-button.d.ts of entry point "./button"',
    ]);
  });

  it('keeps the stylesheets and fonts in exports', () => {
    const dist = built((d) => {
      delete d.pkg.exports['./styles/*'];
      return d;
    });
    expect(check(dist)).toEqual(['exports must keep "./styles/*"']);
  });

  it('rejects extra chunk files that entry points share', () => {
    const dist = built((d) => {
      d.files['fesm2022/pn-i18n-Dc4dYqV5.mjs'] = 'class PnI18n {}\nexport { PnI18n as t };';
      d.files['types/glass-B2x.d.ts'] = 'export type PnMaterial = "thin";';
      return d;
    });
    expect(check(dist)).toEqual([
      'fesm2022/pn-i18n-Dc4dYqV5.mjs belongs to no entry point: a module is shared through a relative import',
      'types/glass-B2x.d.ts belongs to no entry point: a module is shared through a relative import',
    ]);
  });

  it('rejects relative imports between module files', () => {
    const dist = built((d) => {
      d.files['fesm2022/manni2805-pane-button.mjs'] =
        'import { PnI18n } from "./manni2805-pane-core.mjs";\nclass PnButton {}\nexport { PnButton };';
      d.files['types/manni2805-pane-button.d.ts'] =
        "import { PnI18n } from './manni2805-pane-core.js';\nexport declare class PnButton {}";
      return d;
    });
    expect(check(dist)).toEqual([
      'fesm2022/manni2805-pane-button.mjs imports "./manni2805-pane-core.mjs"; use the package specifier',
      'types/manni2805-pane-button.d.ts imports "./manni2805-pane-core.js"; use the package specifier',
    ]);
  });

  it('rejects imports of entry points the package does not export', () => {
    const dist = built((d) => {
      d.files['fesm2022/manni2805-pane-button.mjs'] =
        'import { PnIcon } from "@manni2805/pane/icon";\nclass PnButton {}\nexport { PnButton };';
      return d;
    });
    expect(check(dist)).toEqual([
      'fesm2022/manni2805-pane-button.mjs imports "@manni2805/pane/icon", which is not an entry point',
    ]);
  });

  it('requires the primary entry to re-export every public entry point and nothing else', () => {
    const dist = built((d) => {
      d.files['fesm2022/manni2805-pane.mjs'] = [
        'export * from "@manni2805/pane/core";',
        'class PnLeftover {}',
        'export { PnLeftover };',
      ].join('\n');
      return d;
    });
    expect(check(dist)).toEqual([
      'fesm2022/manni2805-pane.mjs has code of its own (line 2); it may only re-export entry points',
      'fesm2022/manni2805-pane.mjs does not re-export "@manni2805/pane/button"',
    ]);
  });

  it('allows the primary entry to import single names and to span statements over lines', () => {
    const dist = built((d) => {
      d.files['fesm2022/manni2805-pane.mjs'] = [
        '// a comment',
        'import { glassClass as ɵglassClass } from "@manni2805/pane/internal/util";',
        'export * from "@manni2805/pane/core";',
        'export {',
        '  PnButton',
        '} from "@manni2805/pane/button";',
        'export { ɵglassClass };',
        '',
      ].join('\n');
      return d;
    });
    expect(check(dist)).toEqual([]);
  });

  it('rejects imports of an entry point the package does not export from the primary entry', () => {
    const dist = built((d) => {
      d.files['fesm2022/manni2805-pane.mjs'] += '\nexport * from "@manni2805/pane/internal/slide";';
      return d;
    });
    expect(check(dist)).toEqual([
      'fesm2022/manni2805-pane.mjs imports "@manni2805/pane/internal/slide", which is not an entry point',
    ]);
  });

  it('rejects imports of the primary entry by the other entry points: a cycle', () => {
    const dist = built((d) => {
      d.files['fesm2022/manni2805-pane-button.mjs'] =
        'import { PnI18n } from "@manni2805/pane";\nclass PnButton {}\nexport { PnButton };';
      d.files['types/manni2805-pane-button.d.ts'] =
        "import { PnI18n } from '@manni2805/pane';\nexport declare class PnButton {}";
      return d;
    });
    expect(check(dist)).toEqual([
      'fesm2022/manni2805-pane-button.mjs imports the primary entry "@manni2805/pane", which re-exports it',
      'types/manni2805-pane-button.d.ts imports the primary entry "@manni2805/pane", which re-exports it',
    ]);
  });
});
