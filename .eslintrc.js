module.exports = {
  env: {
    browser: true,
    es2021: true,
    node: true,
  },
  extends: [
    'eslint:recommended',
    'plugin:react/recommended',
    'plugin:prettier/recommended', // Enables eslint-plugin-prettier and eslint-config-prettier
  ],
  parserOptions: {
    ecmaFeatures: {
      jsx: true,
    },
    ecmaVersion: 'latest',
    sourceType: 'module',
  },
  plugins: ['react', 'prettier'],
  rules: {
    'prettier/prettier': 'error',
    'react/prop-types': 'off', // Optional: if you're not using prop-types
    'react/react-in-jsx-scope': 'off', // Not needed for React 17+
  },
  settings: {
<<<<<<< HEAD
    react: {
      version: 'detect',
    },
=======
    'import/resolver': {
      alias: {
        map: [['src', './src']],
        extensions: ['.js', '.jsx', '.ts', '.tsx', '.scss'],
      },
    },
  }, 
  rules: {
    'react/prop-types': 'off',
    'react/react-in-jsx-scope': 'off', // if using React 17+
    'import/no-unresolved': 'off',
    'import/order': [
      'warn',
      {
        groups: [['builtin', 'external'], 'internal', ['parent', 'sibling', 'index']],
        pathGroups: [
          {
            pattern: 'src/**',
            group: 'internal',
          },
        ],
        pathGroupsExcludedImportTypes: ['builtin'],
        'newlines-between': 'always',
        alphabetize: {
          order: 'asc',
          caseInsensitive: true,
        },
      },
    ],
    'no-multiple-empty-lines': ['error', { max: 2, maxEOF: 0 }],
>>>>>>> c67b6fb3cc62c5719da1c9450b06a883a9dd5dae
  },
}
