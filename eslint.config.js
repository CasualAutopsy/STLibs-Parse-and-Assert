import { defineConfig } from 'eslint/config';
import globals from 'globals';

import js from '@eslint/js';
import ts from 'typescript-eslint';

import jsdoc from 'eslint-plugin-jsdoc';

import markdown from '@eslint/markdown';
import md from 'eslint-markdown';


import manifest from './manifest.json' with { type: 'json' };



export default defineConfig([
    { files: ['**/*.{js,mjs,cjs,jsx,ts,tsx,md}'] },
    { files: ['**/*.{js,mjs,cjs,jsx,ts,tsx,md}'], languageOptions: { globals: globals.browser } },
    { files: ['**/*.test.js'], languageOptions: { globals: { ...globals.jest } } },
    {
        files: ['**/*.{js,mjs,cjs,jsx}'],
        plugins: { js },
        extends: ['js/recommended'],
        rules: {
            // Async Rules
            'no-await-in-loop': 'warn',
            'no-promise-executor-return': 'error',
            'require-atomic-updates': 'error',

            // Array Rules
            'array-callback-return': ['error', { checkForEach: true }],

            // Object Rules
            'object-curly-spacing': ['error', 'always'],

            // Variable Rules
            'no-unused-vars': [
                'error',
                {
                    'varsIgnorePattern': '^_+$',
                    'argsIgnorePattern': '^_+$',
                },
            ],
            'prefer-const': 'error',
            'no-var': 'error',

            // Formatting Rules
            'indent': ['error', 4, { SwitchCase: 1, FunctionDeclaration: { parameters: 'first' } }],
            'no-irregular-whitespace': ['error', { skipStrings: true, skipTemplates: true }],
            'quotes': ['error', 'single'],


            'no-control-regex': 'off',
            'no-constant-condition': ['error', { checkLoops: false }],
            'require-yield': 'off',
            'no-unused-expressions': ['error', { allowShortCircuit: true, allowTernary: true }],
            'no-cond-assign': 'error',
            'no-unneeded-ternary': 'error',
            'no-self-compare': 'error',
            'no-template-curly-in-string': 'error',
        },
    },
    {
        files: ['**/*.d.ts'],
        plugins: { ts },
        extends: ['ts/recommendedTypeChecked'],
        rules: {},
        languageOptions: {
            parserOptions: {
                projectService: true,
            },
        },
    },
    {
        files: ['**/*.{js,mjs,cjs,jsx,ts,tsx}'],
        plugins: { jsdoc },
        extends: ['jsdoc/flat/recommended-mixed'],
        rules: {
            'jsdoc/require-description': ['warn', { descriptionStyle: 'body' }],
            'jsdoc/tag-lines': ['warn', 'any', { 'startLines': 1 }],
            'jsdoc/sort-tags': [
                'warn',
                {
                    'linesBetween': 1,
                    'tagSequence': [
                        // Type Defs
                        { 'tags': ['typedef'] },
                        { 'tags': ['prop'] },

                        // Functions
                        { 'tags': ['async','function','method','callback'] },
                        { 'tags': ['template'] },
                        { 'tags': ['param'] },
                        { 'tags': ['returns'] },
                        { 'tags': ['throws'] },
                    ],
                },
            ],
        },
    },
    {
        files: ['**/*.md'],
        plugins: {
            markdown,
            md,
        },
        extends: [
            'markdown/recommended',
            'md/recommended',
        ],
        language: 'markdown/gfm',
        rules: {
            'md/allow-heading': [
                'error',
                {
                    h1: { allow: [`^# ${manifest.display_name}$`] },
                    h2: { allow: ['^## (?:Setup|Usage)$'] },
                    h3: { allow: ['^### (?:Installation|Prerequisites|Developers|Users)$'] },
                },
            ],
            'md/no-trailing-heading-punctuation': 'error',
            'md/require-capitalization': 'error',
        },
    },
    {
        ignores: ['**/dist/**', '**/node_modules/**'],
    },
    {
        languageOptions: {
            globals: {
                SillyTavern: 'readonly',
                jQuery: 'readonly',
                $: 'readonly',
                toastr: 'readonly',
                STPALib: 'readonly',
                getUnstableContext: 'readonly',
            },
        },
    },
]);
