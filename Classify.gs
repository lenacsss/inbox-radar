/**
 * Inbox Radar: the sorting rules.
 * Pure functions, no Gmail calls, so they can be tested anywhere.
 * Words are in English, Spanish and Dutch. Add your own languages here.
 */
var RADAR_RULES = {
  waitDays: 3,      // your sent mail with no answer after this many days goes to "Waiting"
  lateDays: 2,      // a question to you older than this becomes urgent
  urgent: /\b(urgent|asap|as soon as possible|today|tonight|eod|end of day|deadline|urgente|hoy|cuanto antes|plazo|dringend|vandaag|vanavond|z\.s\.m\.|deadline)\b/i,
  ask: /\?|\b(could you|can you|would you|please|let me know|your thoughts|feedback|approve|confirm|send me|puedes|podr[ií]as|por favor|me avisas|confirma|env[ií]ame|kun je|kunt u|zou je|graag|laat .{0,20}weten|bevestig|stuur)\b/i
};

/** Remove quoted earlier messages so only the newest text counts. */
function stripQuotes(text) {
  var out = [];
  var lines = String(text || '').split(/\r?\n/);
  for (var i = 0; i < lines.length; i++) {
    var l = lines[i];
    if (/^\s*>/.test(l)) continue;
    if (/^(On .+wrote:|El .+escribi[oó]:|Op .+schreef .+:|-{2,}\s*Original Message|From: )/i.test(l.trim())) break;
    out.push(l);
  }
  return out.join('\n');
}

/**
 * Sort one email thread into a bucket.
 * m: { subject, body, date (Date), fromMe, toMe, isList, starred }
 * Returns { bucket: 'Reply' | 'Waiting' | 'FYI' | 'Done', urgent: boolean, reason: string }
 */
function classify(m, now) {
  now = now || new Date();
  var age = Math.floor((now - m.date) / 864e5);
  var text = stripQuotes((m.subject || '') + '\n' + (m.body || ''));
  var urgentWord = RADAR_RULES.urgent.test(text);

  if (m.fromMe) {
    if (age >= RADAR_RULES.waitDays) {
      return { bucket: 'Waiting', urgent: age >= 7, reason: 'No answer for ' + age + ' days' };
    }
    return { bucket: 'Done', urgent: false, reason: 'You replied last' };
  }
  if (m.isList) return { bucket: 'FYI', urgent: false, reason: 'Newsletter or mailing list' };
  if (!m.toMe) return { bucket: 'FYI', urgent: false, reason: 'You are in cc' };
  if (m.starred || RADAR_RULES.ask.test(text)) {
    var late = age >= RADAR_RULES.lateDays;
    var reason = urgentWord ? 'Asks you something and says it is urgent'
      : late ? 'Waiting for your answer for ' + age + ' days'
      : m.starred ? 'You starred it' : 'Asks you something';
    return { bucket: 'Reply', urgent: urgentWord || late, reason: reason };
  }
  return { bucket: 'FYI', urgent: false, reason: 'Sent to you, no question in it' };
}

if (typeof module !== 'undefined') module.exports = { classify: classify, stripQuotes: stripQuotes };
