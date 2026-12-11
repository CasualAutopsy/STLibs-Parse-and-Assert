/** @import {} from '../../../global.js' */

const [
    {
        enumTypes,
    },
    {
        enumIcons,
    }
] = await Promise.all([
    getUnstableContext.module('@slash-commands/SlashCommandEnumValue'),
    getUnstableContext.module('@slash-commands/SlashCommandCommonEnumsProvider'),
]);

const {
    chatMetadata,
    extensionSettings,
    SlashCommandEnumValue,
} = SillyTavern.getContext();


/**
 * @typedef {import('../../../../../../slash-commands/SlashCommandExecutor.js').SlashCommandExecutor} SlashCommandExecutor
 * @typedef {import('../../../../../../slash-commands/SlashCommandScope.js').SlashCommandScope} SlashCommandScope
 * @typedef {import('../../../../../../slash-commands/SlashCommandEnumValue.js').SlashCommandEnumValue} SlashCommandEnumValue
 */


export class parseAndAssertEnums {
    static #assert_types = [
        'bool_fn',
        'string',
        'number',
        'boolean',
        'list',
        'string_list',
        'number_list',
        'boolean_list',
        'dict',
        'regex_match',
    ];

    /**
     * All possible assert types.
     *
     * @returns {(executor: SlashCommandExecutor, scope: SlashCommandScope) => SlashCommandEnumValue[]} An array of `SlashCommandEnumValue` objects.
     */
    static assertTypes = () => (_, __) => {
        return [
            ...this.#assert_types.map(
                (type) => new SlashCommandEnumValue(type),
            ),
        ].filter((item, idx, list) => idx === list.findIndex(it => it.value == item.value));
    };

    /**
     *
     * @param {'all'|'no-scope'} types
     *
     * @returns {(executor: SlashCommandExecutor, scope: SlashCommandScope) => SlashCommandEnumValue[]}
     */
    static shorthandEnum = (types) => (_, scope) => {
        return [
            ...types.includes('all')
                ? /** @type {readonly string[]} */(scope.allVariableNames).map(
                    name => new SlashCommandEnumValue('@' + name, null, enumTypes.variable, enumIcons.scopeVariable)
                ) : [],

            ...Object.keys(chatMetadata.variables ?? []).map(
                name => new SlashCommandEnumValue('.' + name, null, enumTypes.variable, enumIcons.localVariable)
            ),

            ...Object.keys(extensionSettings.variables.global ?? []).map(
                name => new SlashCommandEnumValue('$' + name, null, enumTypes.variable, enumIcons.globalVariable)
            ),
        ].filter((item, idx, list) => idx === list.findIndex(it => it.value == item.value));
    };

    /**
     *
     * @param {...('string'|'number'|'boolean'|'list'|'dictionary'|'all')} type
     *
     * @returns {(executor: SlashCommandExecutor, scope: SlashCommandScope) => SlashCommandEnumValue[]}
     */
    static typeEnum = (...type) => (_, __) => {
        const types = type.flat( );
        const is_all = types.includes('all');

        return [
            ...is_all || types.includes('string')
                ? [new SlashCommandEnumValue(
                    'string',
                    'Any valid string input.',
                    enumTypes.enum,
                    enumIcons.string,
                    (_) => true,
                )] : [],

            ...is_all || types.includes('number')
                ? [new SlashCommandEnumValue(
                    'number',
                    'Any valid number input.',
                    enumTypes.enum,
                    enumIcons.number,
                    (input) => input == '' || !Number.isNaN(Number(input)),
                )] : [],

            ...is_all || types.includes('boolean')
                ? [new SlashCommandEnumValue(
                    'boolean',
                    'Any valid boolean input.',
                    enumTypes.enum,
                    enumIcons.boolean,
                    (input) => {
                        if (
                            input == '' ||

                            'true'.indexOf(input) !== -1 ||
                            'false'.indexOf(input) !== -1 ||
                            'on'.indexOf(input) !== -1 ||
                            'off'.indexOf(input) !== -1
                        ) {
                            return true;
                        } else {
                            return false;
                        }
                    }
                )] : [],

            ...is_all || types.includes('list')
                ? [new SlashCommandEnumValue(
                    'list',
                    'Any valid list input.',
                    enumTypes.enum,
                    enumIcons.array,
                    (input) => !!input.match(/^\[/),
                )] : [],

            ...is_all || types.includes('dictionary')
                ? [new SlashCommandEnumValue(
                    'dict',
                    'Any valid dictionary input.',
                    enumTypes.enum,
                    enumIcons.dictionary,
                    (input) => !!input.match(/^\{/),
                )] : [],
        ].filter((item, idx, list) => idx === list.findIndex(it => it.value == item.value));
    };


    /**
     *
     * @param {'all'|'no-scope'} shorthand
     * @param {...('string'|'number'|'boolean'|'list'|'dictionary'|'all')} type
     *
     * @returns {(executor: SlashCommandExecutor, scope: SlashCommandScope) => SlashCommandEnumValue[]}
     */
    static shorthandAndTypeEnum = (shorthand, ...type) => (executor, scope) => {
        return [
            ...this.typeEnum(...type)(executor, scope),
            ...this.shorthandEnum(shorthand)(executor, scope),
        ].filter((item, idx, list) => idx == list.findIndex(it => it.value == item.value));
    }
}
