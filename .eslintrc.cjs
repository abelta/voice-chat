module.exports = {
  root: true,
  env: {
    es2022: true,
    node: true,
  },
  parser: '@typescript-eslint/parser',
  parserOptions: {
    project: false,
    sourceType: 'module',
    ecmaVersion: 'latest',
  },
  plugins: ['@typescript-eslint', 'import', 'prettier'],
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:import/recommended',
    'plugin:import/typescript',
    'plugin:prettier/recommended',
  ],
  settings: {
    'import/resolver': {
      typescript: {
        project: './tsconfig.json',
      },
    },
  },
  ignorePatterns: ['dist', '.vite', 'out', 'node_modules'],
  overrides: [
    {
      files: ['*.cjs'],
      parser: 'espree',
      parserOptions: { sourceType: 'script' },
    },
    {
      files: ['src/main.ts', 'src/preload.ts'],
      env: { node: true },
    },
    {
      files: ['src/renderer.ts', 'src/renderer/**/*.{ts,tsx}'],
      env: { browser: true },
    },
    {
      files: ['forge.config.ts', 'vite.*.config.ts'],
      env: { node: true },
    },
  ],
  rules: {
    'prettier/prettier': 'warn',
    'import/order': [
      'warn',
      {
        groups: [['builtin', 'external'], 'internal', ['parent', 'sibling', 'index']],
        alphabetize: { order: 'asc', caseInsensitive: true },
        'newlines-between': 'always',
      },
    ],
  },
}
