const assert = require('node:assert/strict')
const {scenario, schedule, hh} = require('../assets/shift-plan.js')
for (const [choice, finish, critical] of [
  ['base', '08:20', ['materials','prep','handoff']],
  ['walk', '08:20', ['materials','walk','prep','handoff']],
  ['prep', '08:35', ['materials','prep','handoff']]
]) {
  const plan = schedule(scenario(choice))
  assert.equal(hh(plan.end), finish)
  assert.equal(hh(plan.starts.prep), '06:50')
  assert.deepEqual(plan.critical,new Set(critical))
}
const longer = scenario('walk')
longer.d.walk += 5
assert.equal(hh(schedule(longer).starts.prep), '06:55')
assert.equal(hh(schedule(longer).end), '08:25')
assert.deepEqual(scenario('invalid'),scenario('base'))
assert.equal(scenario('walk').d.walk,50)
console.log('Handoff times, parallel float, critical paths and independent resets passed.')
