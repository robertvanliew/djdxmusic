import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    rules: {
      // `_name` marks a value pulled out only to leave it behind (rest omit)
      '@typescript-eslint/no-unused-vars': ['error', { varsIgnorePattern: '^_', argsIgnorePattern: '^_', ignoreRestSiblings: true }],
      // Providers export their hook beside the component; that is the pattern
      'react-refresh/only-export-components': ['error', { allowConstantExport: true, allowExportNames: ['useCart', 'usePlayer', 'useToast', 'openBooking', 'typeForPath', 'tagColor', 'onTilt', 'offTilt'] }],
    },
  },
  {
    // The entry file wires routes; it is not a component module Fast Refresh swaps
    files: ['src/main.tsx'],
    rules: { 'react-refresh/only-export-components': 'off' },
  },
])
