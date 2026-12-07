/**
 * A risk's likelihood (1 to 5, as CORE's risks give it) as its chance in a run: the middle of each fifth (1.0's forecast).
 * @example riskChance(3) // 0.5
 */
const riskChance = likelihood => ({ 1: 0.1, 2: 0.3, 3: 0.5, 4: 0.7, 5: 0.9 })[likelihood] ?? 0;

console.log(riskChance(4));
