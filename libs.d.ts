import { STAssert, ExtAssert } from './src/main/st-assert.js';
import { STParse } from './src/main/st-parse.js';

import { parseAndAssertEnums } from './src/main/cmds/enum-providers.js';

declare global {
    var STPALib: {
        STAssert: typeof STAssert;
        ExtAssert: typeof ExtAssert;
        STParse: typeof STParse;
        EnumProviders: typeof parseAndAssertEnums;
    }
}

export {};
