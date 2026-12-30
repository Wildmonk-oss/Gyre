// Finds names that do not exist and code that can never run. It says nothing about style: that is prettier's job.
import globals from 'globals';

const rules = {
  'no-undef': 'error',
  'no-dupe-keys': 'error',
  'no-unreachable': 'error',
  'no-import-assign': 'error',
  'no-const-assign': 'error',
  'no-unused-vars': ['warn', { args: 'none', caughtErrors: 'none' }],
};

export default [
  { ignores: ['rogue/vendor/**', 'node_modules/**'] },
  { files: ['**/*.js'], languageOptions: { globals: { ...globals.browser, ...globals.worker } }, rules },
  { files: ['**/*.mjs'], languageOptions: { globals: { ...globals.node, ...globals.browser, __gb: 'readonly' } }, rules },
];
