/** @import {} from '../../global' */

import { STAssert } from './st-assert.js';

const { variables } = SillyTavern.getContext();

/**
 * @typedef {import('scripts/slash-commands/SlashCommand.js').NamedArguments} NamedArguments
 * @typedef {import('scripts/slash-commands/SlashCommandScope.js').SlashCommandScope} SlashCommandScope
 */

export const STParse = (() => {
    /**
     * Resolves a shorthand scope string into a scope and variable name.
     *
     * @param {string} arg - the shorthand scope string.
     *
     * @returns {[string, string]|null} the scope and variable name, or null if the shorthand var isn't found.
     */
    function varScope(arg) {
        const [, prefix, varName] = arg.match(/^([@.$])?([-_a-zA-Z]+)$/) || [null, null, null];

        if (!prefix || !varName) return null;

        return prefix === '@'
            ? ['scope', varName]
            : prefix === '.'
                ? ['local', varName]
                : ['global', varName];
    }

    /**
     * Resolves a shorthand variable to its value.
     *
     * @param {string} arg - the shorthand string.
     * @param {SlashCommandScope} scope - slash command scope.
     *
     * @returns {string} the resolved value.
     */
    function resolve(arg, scope) {
        const shorthand = varScope(arg);

        if (!shorthand) return arg;

        return shorthand[0] === 'scope'
            ? scope.getVariable(shorthand[1])
            : shorthand[0] === 'local'
                ? variables.local.get(shorthand[1])
                : variables.global.get(shorthand[1]);
    }

    return {
        /**
         * Converts an arg value to a number.
         *
         * @param {string} arg - The argument value.
         *
         * @returns {number} the parsed number.
         */
        toNumber(arg) {
            STAssert.matchRegEx(arg, /^-?(?:Infinity|[0-9]+(?:\.[0-9]+)?(?:e-?[0-9]+)?)$/, 'The value must be a valid number.');

            return Number(arg);
        },

        /**
         * Converts a shorthand variable or an arg value to a number.
         *
         * @param {string} arg - The argument value.
         * @param {SlashCommandScope} scope - slash command scope.
         *
         * @returns {number} the parsed number.
         */
        varToNumber(arg, scope) {
            const resolved = resolve(arg, scope);
            STAssert.matchRegEx(resolved, /^-?(?:Infinity|[0-9]+(?:\.[0-9]+)?(?:e-?[0-9]+)?)$/, 'The value must be a valid number.');

            return Number(resolved);
        },

        /**
         * Converts an arg value to an integer.
         *
         * @param {string} arg - The argument value.
         *
         * @returns {number} the parsed integer.
         */
        toInteger(arg) {
            STAssert.matchRegEx(arg, /^-?[0-9]+$/, 'The value must be a valid integer.');

            return parseInt(arg);
        },

        /**
         * Converts a shorthand variable or an arg value to an integer.
         *
         * @param {string} arg - The argument value.
         * @param {SlashCommandScope} scope - slash command scope.
         *
         * @returns {number} the parsed integer.
         */
        varToInteger(arg, scope) {
            const resolved = resolve(arg, scope);
            STAssert.matchRegEx(resolved, /^-?[0-9]+$/, 'The value must be a valid integer.');

            return parseInt(resolved);
        },

        /**
         * Converts an arg value to a float.
         *
         * @param {string} arg - The argument value.
         *
         * @returns {number} the parsed float.
         */
        toFloat(arg) {
            STAssert.matchRegEx(arg, /^-?(?:Infinity|[0-9]+(?:\.[0-9]+|(?:\.[0-9]+)?e-?[0-9]+))$/, 'The value must be a valid float.');

            return Number(arg);
        },

        /**
         * Converts a shorthand variable or an arg value to a float.
         *
         * @param {string} arg - The argument value.
         * @param {SlashCommandScope} scope - slash command scope.
         *
         * @returns {number} the parsed float.
         */
        varToFloat(arg, scope) {
            const resolved = resolve(arg, scope);
            STAssert.matchRegEx(resolved, /^-?(?:Infinity|[0-9]+(?:\.[0-9]+|(?:\.[0-9]+)?e-?[0-9]+))$/, 'The value must be a valid float.');

            return Number(resolved);
        },

        /**
         * Converts an arg value to a boolean.
         *
         * @param {string} arg - The argument value.
         *
         * @returns {boolean} the parsed boolean.
         */
        toBoolean(arg) {
            STAssert.matchRegEx(arg, /^true|false|on|off$/, 'The value must be a valid boolean.');

            return !['false', 'off'].includes(arg);
        },

        /**
         * Converts a shorthand variable or an arg value to a boolean.
         *
         * @param {string} arg - The argument value.
         * @param {SlashCommandScope} scope - slash command scope.
         *
         * @returns {boolean} the parsed boolean.
         */
        varToBoolean(arg, scope) {
            const resolved = resolve(arg, scope);
            STAssert.matchRegEx(resolved, /^true|false|on|off$/, 'The value must be a valid boolean.');

            return !['false', 'off'].includes(resolved);
        },

        /**
         * Converts an arg value to a DOM compatible value.
         *
         * @param {string} arg - The argument value.
         *
         * @returns {string|number|string[]} The parsed DOM compatible value.
         */
        toDOMValue(arg) {
            try {
                const obj = JSON.parse(arg);

                STAssert.isStringArray(obj, '');
                return obj;
            } catch {
                const num = Number(arg);
                if (!isNaN(num)) return num;

                return arg;
            }
        },

        /**
         * Converts an arg value to a value of any type.
         *
         * @param {string} arg - The argument value.
         *
         * @returns {unknown} the parsed value.
         */
        parse(arg) {
            try {
                return JSON.parse(arg);
            } catch {
                if (arg === 'on') return true;
                if (arg === 'off') return false;

                return arg;
            }
        },

        /**
         * Converts a shorthand variable or an arg value to a value of any type.
         *
         * @param {string} arg - The argument value.
         * @param {SlashCommandScope} scope - slash command scope.
         *
         * @returns {unknown} the parsed value.
         */
        varParse(arg, scope) {
            const resolved = resolve(arg, scope);

            try {
                return JSON.parse(resolved);
            } catch {
                if (resolved === 'on') return true;
                if (resolved === 'off') return false;

                return resolved;
            }
        },

        /**
         * Converts a shorthand variable or an arg value to a value of any type.
         * Gives shorthand variables mutability.
         *
         * @param {string} arg - The argument value.
         * @param {SlashCommandScope} slashScope - slash command scope.
         *
         * @returns {{get: () => unknown, set: (value: unknown) => void}} the mutable variable functions.
         */
        mutParse(arg, slashScope) {
            const [var_scope, var_name] = varScope(arg) || [null, null];

            switch (var_scope) {
                case 'scope':
                    if (slashScope.existsVariable(var_name)) {
                        const
                            getter = ( ) => this.parse(slashScope.getVariable(var_name)),
                            setter = (
                                /** @type {unknown} */
                                value
                            ) => slashScope.setVariable(
                                var_name,
                                typeof value === 'object'
                                    ? JSON.stringify(value)
                                    : typeof value === 'string'
                                        ? value
                                        : String(value),
                            );

                        return {
                            get: getter,
                            set: setter,
                        };
                    } else {

                        throw new Error('No such variable: ' + var_name + '(Scope)');
                    }
                case 'local':
                    if (variables.local.has(var_name)) {
                        const
                            getter = ( ) => this.parse(variables.local.get(var_name)),
                            setter = (
                                /** @type {unknown} */
                                value
                            ) => variables.local.set(
                                var_name,
                                typeof value === 'object'
                                    ? JSON.stringify(value)
                                    : typeof value === 'string'
                                        ? value
                                        : String(value),
                            );

                        return {
                            get: getter,
                            set: setter,
                        };
                    } else {

                        throw new Error('No such variable: ' + var_name + '(Local)');
                    }
                case 'global':
                    if (variables.global.has(var_name)) {
                        const
                            getter = ( ) => this.parse(variables.global.get(var_name)),
                            setter = (
                                /** @type {unknown} */
                                value
                            ) => variables.global.set(
                                var_name,
                                typeof value === 'object'
                                    ? JSON.stringify(value)
                                    : typeof value === 'string'
                                        ? value
                                        : String(value),
                            );

                        return {
                            get: getter,
                            set: setter,
                        };
                    } else {

                        throw new Error('No such variable: ' + var_name + '(Global)');
                    }
                default: {
                    const
                        getter = ( ) => this.parse(arg),
                        setter = (/** @type {unknown} */_) => {};

                    return {
                        get: getter,
                        set: setter,
                    };
                }
            }
        }
    };
})();
