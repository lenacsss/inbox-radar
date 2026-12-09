// Run with: node test/classify.test.js
const { classify } = require('../Classify.gs');
const now = new Date('2026-12-09T12:00');
const ago = n => new Date(+now - n * 864e5);
const cases = [
  [{ subject: 'Quick one', body: 'Could you send me the slides?', date: ago(0), toMe: true }, 'Reply', false],
  [{ subject: 'Budget', body: 'Need this today please', date: ago(0), toMe: true }, 'Reply', true],
  [{ subject: 'Vraag', body: 'Kun je dit bevestigen?', date: ago(3), toMe: true }, 'Reply', true],
  [{ subject: 'Hola', body: '¿Me avisas cuando puedas?', date: ago(1), toMe: true }, 'Reply', false],
  [{ subject: 'News', body: 'Can you believe it?', date: ago(0), toMe: true, isList: true }, 'FYI', false],
  [{ subject: 'Update', body: 'FYI the report is attached.', date: ago(0), toMe: false }, 'FYI', false],
  [{ subject: 'Proposal', body: 'Here it is.', date: ago(5), fromMe: true }, 'Waiting', false],
  [{ subject: 'Proposal', body: 'Here it is.', date: ago(1), fromMe: true }, 'Done', false],
  [{ subject: 'Thanks', body: 'Great, thank you!\n\nOn Mon, Ana wrote:\n> can you send it?', date: ago(0), toMe: true }, 'FYI', false]
];
let failed = 0;
cases.forEach(([m, bucket, urgent], i) => {
  const r = classify(m, now);
  if (r.bucket !== bucket || r.urgent !== urgent) { failed++; console.log('FAIL', i, r); }
});
console.log(failed ? failed + ' failed' : 'All ' + cases.length + ' tests pass');
process.exit(failed ? 1 : 0);
