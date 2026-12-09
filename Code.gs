/**
 * Inbox Radar for Gmail.
 * Runs inside your own Google account. Nothing is sent to anyone else.
 */
var RADAR = { days: 14, maxThreads: 200, sheet: 'Radar' };

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Inbox Radar')
    .addItem('Scan my inbox now', 'scan')
    .addItem('Open dashboard', 'openDashboard')
    .addSeparator()
    .addItem('Scan automatically every hour', 'turnOnHourly')
    .addItem('Stop automatic scans', 'turnOffHourly')
    .addToUi();
}

function scan() {
  var me = Session.getActiveUser().getEmail().toLowerCase();
  var mine = GmailApp.getAliases().map(function (a) { return a.toLowerCase(); }).concat([me]);
  var has = function (s) { s = String(s || '').toLowerCase(); return mine.some(function (a) { return a && s.indexOf(a) > -1; }); };
  var threads = GmailApp.search('in:inbox newer_than:' + RADAR.days + 'd', 0, RADAR.maxThreads);
  var now = new Date();
  var rows = [];
  threads.forEach(function (th) {
    var msgs = th.getMessages();
    var last = msgs[msgs.length - 1];
    var item = {
      subject: th.getFirstMessageSubject() || '(no subject)',
      body: last.getPlainBody().slice(0, 4000),
      date: last.getDate(),
      fromMe: has(last.getFrom()),
      toMe: has(last.getTo()),
      isList: !!last.getHeader('List-Unsubscribe'),
      starred: th.hasStarredMessages()
    };
    var r = classify(item, now);
    if (r.bucket === 'Done') return;
    rows.push([r.bucket, r.urgent ? 'yes' : '', item.subject, item.fromMe ? 'You to ' + cleanName(last.getTo()) : cleanName(last.getFrom()), item.date, r.reason, th.getPermalink()]);
  });
  var ss = SpreadsheetApp.getActive();
  var sh = ss.getSheetByName(RADAR.sheet) || ss.insertSheet(RADAR.sheet);
  sh.clearContents();
  sh.getRange(1, 1, 1, 7).setValues([['Bucket', 'Urgent', 'Subject', 'From', 'Date', 'Why', 'Link']]).setFontWeight('bold');
  if (rows.length) sh.getRange(2, 1, rows.length, 7).setValues(rows);
  sh.getRange('H1').setValue('Last scan: ' + Utilities.formatDate(now, Session.getScriptTimeZone(), 'd MMM HH:mm'));
  return rows.length;
}

function cleanName(from) {
  var m = String(from).match(/^"?([^"<]+)"?\s*</);
  return m ? m[1].trim() : String(from);
}

/** Data for the dashboard. */
function getData() {
  var sh = SpreadsheetApp.getActive().getSheetByName(RADAR.sheet);
  if (!sh || sh.getLastRow() < 2) return { items: [], scanned: '' };
  var v = sh.getRange(2, 1, sh.getLastRow() - 1, 7).getValues();
  return {
    scanned: String(sh.getRange('H1').getValue()).replace('Last scan: ', ''),
    items: v.map(function (r) {
      return { bucket: r[0], urgent: r[1] === 'yes', subject: r[2], from: r[3], date: new Date(r[4]).toISOString(), why: r[5], link: r[6] };
    })
  };
}

function scanAndGet() { scan(); return getData(); }

function openDashboard() {
  var html = HtmlService.createHtmlOutputFromFile('Dashboard').setWidth(1100).setHeight(720);
  SpreadsheetApp.getUi().showModelessDialog(html, 'Inbox Radar');
}

/** Optional: open it as its own page (Deploy, New deployment, Web app, "Only myself"). */
function doGet() {
  return HtmlService.createHtmlOutputFromFile('Dashboard').setTitle('Inbox Radar');
}

function turnOnHourly() {
  turnOffHourly();
  ScriptApp.newTrigger('scan').timeBased().everyHours(1).create();
  scan();
}
function turnOffHourly() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'scan') ScriptApp.deleteTrigger(t);
  });
}
