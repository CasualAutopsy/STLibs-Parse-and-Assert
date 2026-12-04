import { STAssert, ExtAssert } from './main/st-assert.js';
import { STParse } from './main/st-parse.js';
import { assertDocUtils } from './main/utils.js';

import assertCMDs from './main/cmds/assert-cmds.js';

globalThis.STPALib = {
    STAssert,
    ExtAssert,
    STParse,
    assertDocUtils,
};

assertCMDs();
