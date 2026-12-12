// ESLint flat config for the Pane workspace.
import eslint from '@eslint/js';
import angular from 'angular-eslint';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: [
      'dist/',
      'coverage/',
      'out-tsc/',
      'storybook-static/',
      '.angular/',
      '.tools/',
      'node_modules/',
    ],
  },
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      ...tseslint.configs.strict,
      ...tseslint.configs.stylistic,
      ...angular.configs.tsRecommended,
    ],
    processor: angular.processInlineTemplates,
    rules: {
      // Component selectors are kebab-case with the pn prefix (pn-icon). The attribute component
      // button[pnButton] keeps the camelCase selector of the specification through an inline,
      // justified eslint-disable; every other component stays checked.
      '@angular-eslint/component-selector': [
        'error',
        { type: ['element', 'attribute'], prefix: 'pn', style: 'kebab-case' },
      ],
      '@angular-eslint/directive-selector': [
        'error',
        { type: 'attribute', prefix: 'pn', style: 'camelCase' },
      ],
      '@angular-eslint/prefer-on-push-component-change-detection': 'error',
      '@angular-eslint/prefer-signals': 'error',
      '@typescript-eslint/explicit-member-accessibility': ['error', { accessibility: 'no-public' }],
      // ControlValueAccessor callbacks start as no-op arrow functions until Angular registers them.
      '@typescript-eslint/no-empty-function': ['error', { allow: ['arrowFunctions'] }],
    },
  },
  {
    // Every folder below projects/pane/src/lib is an entry point (ADR-0014). Library sources import
    // other entry points by package specifier: a relative path into another folder would make the
    // build move the shared module into an extra chunk file. Specs and stories are not packaged.
    files: ['projects/pane/src/**/*.ts'],
    ignores: ['**/*.spec.ts', '**/*.stories.ts', 'projects/pane/src/lib/core/index.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '(^|/)\\.\\./',
              message:
                'Import another entry point by its package specifier, e.g. @manni2805/pane/icon (ADR-0014).',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['**/*.spec.ts', '**/*.stories.ts'],
    rules: {
      '@typescript-eslint/no-non-null-assertion': 'off',
    },
  },
  {
    files: ['**/*.html'],
    extends: [...angular.configs.templateRecommended, ...angular.configs.templateAccessibility],
    rules: {
      // <button pnIconButton label="…"> has no content of its own; `label` is required and becomes its name.
      '@angular-eslint/template/elements-content': ['error', { allowList: ['pnIconButton'] }],
    },
  },
  {
    files: ['**/*.mjs', '**/*.js'],
    extends: [eslint.configs.recommended],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        process: 'readonly',
        console: 'readonly',
        Buffer: 'readonly',
        URL: 'readonly',
        fetch: 'readonly',
      },
    },
  },
);
