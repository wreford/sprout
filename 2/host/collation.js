// Construct ICU numeric collators once, not on every comparison. Preserve
// existing locale, numeric ordering and sensitivity at all call sites.
export const compareCanadianNumber=new Intl.Collator('en-CA',{numeric:true}).compare;
export const compareLocalNumber=new Intl.Collator(undefined,{numeric:true}).compare;
export const compareLocalNumberBase=new Intl.Collator(undefined,{numeric:true,sensitivity:'base'}).compare;
