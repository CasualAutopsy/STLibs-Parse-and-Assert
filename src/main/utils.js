/**
 * @typedef {'array'|'object'|'string'|'boolean'|'number'|'integer'|('array'|'object'|'string'|'boolean'|'number'|'integer')[]} SchemaType
 */

/**
 * @typedef {object} DocPropList
 *
 * @property {string} name - The name of the property.
 * @property {SchemaType} type - The type of the property.
 * @property {string} description - The description of the property.
 * @property {SchemaType} [array_type] - The type of the array.
 * @property {boolean} [required] - Whether the property is required.
 * @property {boolean} [allows_arbitrary] - Whether arbitrary properties are allowed.
 * @property {boolean} [uses_arbitrary] - Whether arbitrary properties are used in some way.
 * @property {DocPropList[]} [properties] - The properties of the object.
 */

/**
 * @typedef {object} InfoFormattingOpt
 *
 * @property {string} [description] - The description of the validator.
 * @property {DocPropList[]} [properties] - The properties of the object.
 */


/**
 * Convert a regex string to a RegExp class.
 *
 * @param {string} text - the regex string.
 *
 * @returns {RegExp} The RegExp.
 */
export function toRegExp(text) {
    // Credit to the man, the myth, the legend: Lenny
    // and his amazing extension LALib
    return new RegExp(
        text.replace(/^\/(.+)\/([a-z]*)$/, '$1'),
        text.replace(/^\/(.+)\/([a-z]*)$/, '$2'),
    );
}

export const assertDocUtils = (() => {
    /**
     * Formats a list of properties into an HTML unordered list.
     *
     * @param {DocPropList[]} props - The properties to format.
     *
     * @returns {string} The HTML formatted property list.
     */
    function formatPropList(props) {
        /** @type {string} */
        let formatted_props = '<ul>';

        for (const prop of props) {
            formatted_props += /* html */`<li><code>${prop.name}</code>`;
            formatted_props += /* html */`: <code>${prop.type}</code>`;
            formatted_props += /* html */`— ${prop.allows_arbitrary === true ? '<small>(Allows arbitrary)</small>' : ''}${prop.required !== true ? '<small>(optional)</small>' : ''}${prop.description}</li>`;

            if (prop.properties !== undefined) {
                formatted_props += formatPropList(prop.properties);
            }

        }

        formatted_props += '</ul>';


        return formatted_props;
    }

    return {
        /**
         * Formats a validator name into an HTML heading.
         *
         * @param {string} name - The name of the validator.
         *
         * @returns {string} The HTML formatted name.
         */
        formatName(name) {
            return /* html */`<h3>${name}</h3>`;
        },

        /**
         * Formats the info for a validator.
         *
         * @param {InfoFormattingOpt} info - The info to format.
         *
         * @returns {string} The HTML formatted info.
         */
        formatInfo(info) {
            /** @type {string} */
            let doc_info = '';

            if (info.description !== undefined)
                doc_info += /* html */`<p>${info.description}</p><br>`;

            if (info.properties !== undefined)
                doc_info += formatPropList(info.properties);

            return doc_info;
        },

        /**
         * Formats a JSON Schema into an HTML codeblock.
         *
         * @param {object} schema - The schema to format.
         *
         * @returns {string} The HTML formatted schema.
         */
        formatSchema(schema) {
            return /* html */`<pre><code class="language-json">${JSON.stringify(schema, null, 2)}</code></pre>`;
        },
    };
})();
