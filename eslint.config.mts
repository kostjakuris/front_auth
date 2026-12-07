import eslintReact from '@eslint-react/eslint-plugin'
import js from '@eslint/js'
import prettierConfig from 'eslint-config-prettier'
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript'
import boundaries from 'eslint-plugin-boundaries'
import { importX } from 'eslint-plugin-import-x'
import perfectionist from 'eslint-plugin-perfectionist'
import prettierPlugin from 'eslint-plugin-prettier'
import unusedImportsPlugin from 'eslint-plugin-unused-imports'
import { defineConfig, globalIgnores } from 'eslint/config'
import globals from 'globals'
import tseslint from 'typescript-eslint'

const rootDir = import.meta.dirname

export default defineConfig([
   globalIgnores(['.next/**', 'graphify-out/**', 'public/**', 'next-env.d.ts']),

   // Base: JS + TypeScript + React
   {
      files: ['**/*.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
      extends: [js.configs.recommended, tseslint.configs.recommended, eslintReact.configs['recommended-typescript']],
      languageOptions: {
         parser: tseslint.parser,
         globals: globals.browser,
      },
      rules: {
         '@typescript-eslint/no-explicit-any': ['warn'],
      },
   },

   // Root config files run in Node
   {
      files: ['*.config.{js,mjs,cjs,ts,mts}'],
      languageOptions: { globals: globals.node },
   },

   // Architecture: app → modules → shared, imports only through index.ts
   {
      files: ['{app,modules,shared}/**/*.{ts,tsx}'],
      plugins: { boundaries },
      settings: {
         // boundaries resolves imports through the legacy `import/resolver` chain;
         // without the TS resolver `@/…` imports look external and are skipped silently.
         'import/resolver': {
            typescript: { alwaysTryTypes: true, project: `${rootDir}/tsconfig.json` },
         },
         'boundaries/elements': [
            { type: 'app', pattern: 'app', partialMatch: false },
            { type: 'module', pattern: 'modules/*', capture: ['moduleName'], partialMatch: false },
            { type: 'shared', pattern: 'shared/*', capture: ['segment'], partialMatch: false },
         ],
      },
      rules: {
         // Imports inside one element (a module, a shared segment, app) are not checked.
         'boundaries/dependencies': [
            'error',
            {
               default: 'disallow',
               message: '',
               policies: [
                  {
                     from: { element: { type: 'app' } },
                     allow: { to: { element: { type: ['module', 'shared'], fileInternalPath: 'index.ts' } } },
                  },
                  {
                     // Modules never import each other — only shared, through its public API.
                     from: { element: { type: 'module' } },
                     allow: { to: { element: { type: 'shared', fileInternalPath: 'index.ts' } } },
                  },
                  {
                     from: { element: { type: 'shared' } },
                     allow: { to: { element: { type: 'shared', fileInternalPath: 'index.ts' } } },
                  },
                  {
                     // Documented exception: shared/lib/store/hooks.ts takes RootState/AppDispatch from app type-only.
                     from: { element: { type: 'shared' } },
                     allow: { to: { element: { type: 'app' } }, dependency: { kind: 'type' } },
                  },
               ],
            },
         ],
      },
   },

   {
      plugins: {
         prettier: prettierPlugin,
         'unused-imports': unusedImportsPlugin,
      },
      // remove unused imports
      rules: {
         'unused-imports/no-unused-imports': 'warn',
         'unused-imports/no-unused-vars': [
            'warn',
            {
               vars: 'all',
               varsIgnorePattern: '^_',
               args: 'after-used',
               argsIgnorePattern: '^_',
            },
         ],
      },
   },

   // Import cycles
   {
      files: ['**/*.{ts,tsx}'],
      plugins: { 'import-x': importX },
      settings: {
         'import-x/resolver-next': [createTypeScriptImportResolver({ alwaysTryTypes: true, project: `${rootDir}/tsconfig.json` })],
      },
      rules: {
         'import-x/no-cycle': 'error',
      },
   },

   // Import order
   {
      files: ['**/*.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
      plugins: { perfectionist },
      rules: {
         'perfectionist/sort-imports': [
            'error',
            {
               type: 'natural',
               tsconfig: { rootDir },
               newlinesBetween: 1,
               customGroups: [
                  { groupName: 'framework', elementNamePattern: ['^react$', '^react-dom($|/)', '^next($|/)'] },
                  { groupName: 'layer-app', elementNamePattern: '^@/app(/|$)' },
                  { groupName: 'layer-modules', elementNamePattern: '^@/modules(/|$)' },
                  { groupName: 'layer-shared', elementNamePattern: '^@/shared(/|$)' },
               ],
               groups: [
                  'framework',
                  ['builtin', 'external'],
                  'layer-app',
                  'layer-modules',
                  'layer-shared',
                  'internal',
                  ['parent', 'sibling', 'index'],
                  'style',
                  'unknown',
               ],
            },
         ],
      },
   },
   prettierConfig,
])
