import tsPlugin from '@typescript-eslint/eslint-plugin'
import tsParser from '@typescript-eslint/parser'

export default [
  {
    files: ['**/*.ts'],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
        project: './tsconfig.json'
      }
    },
    plugins: {
      '@typescript-eslint': tsPlugin
    },
    rules: {
      ...tsPlugin.configs.recommended.rules,
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_'
        }
      ]
      // '@typescript-eslint/no-explicit-any': 'warn',
      // '@typescript-eslint/explicit-function-return-type': 'off',
      // 'require-await': 'error',
      // 'no-unreachable': 'error',
      // 'no-fallthrough': 'error',
      // 'consistent-return': 'error',
      // '@typescript-eslint/consistent-type-imports': 'error',
      // 'object-shorthand': ['error', 'always'],
      // 'no-control-regex': 'off',
      // '@typescript-eslint/no-non-null-assertion': 'error'
    }
  },
  {
    ignores: ['node_modules/**', 'dist/**', 'generated/**', '*.js', '*.mjs']
  }
]
