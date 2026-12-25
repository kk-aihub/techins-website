/**
 * TECHINS contact backend — Google Apps Script (owner: techins.form.backend@gmail.com)
 * Flow: validate -> save attachment to Drive -> append row to Sheet -> email notification -> JSON reply.
 * The IDs below live ONLY here; never put them in the React app.
 */
var CONFIG = {
  SPREADSHEET_ID: '1Sa5T6GiNgcrmzX3AgcOxicHFnI44zxiMMWgNqSycBt8',
  SHEET_NAME: 'Submissions',
  DRIVE_FOLDER_ID: '1TByHunidev56AIqssfo6QqIi95R5_jdh',
  NOTIFY_EMAIL: 'techins.helpdesk@gmail.com',
  MAX_FILE_BYTES: 5 * 1024 * 1024,
  ALLOWED_EXT: ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'csv', 'txt', 'png', 'jpg', 'jpeg'],
  LIMITS: { name: 120, email: 200, phone: 40, organisation: 200, enquiryType: 100, subject: 200, message: 5000 }
};

function doPost(e) {
  var lock = LockService.getScriptLock();
  var att = { name: '', url: '', file: null };
  var stored = false;
  try {
    var data = parseSubmission_(e);
    if (data.company_fax) throw userError_('Unable to submit this enquiry.');
    validate_(data);
    if (!lock.tryLock(20000)) throw userError_('The service is busy. Please retry the same enquiry shortly.');

    var sheet = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID).getSheetByName(CONFIG.SHEET_NAME);
    if (!sheet) throw new Error('Submissions sheet not found.');
    // Old forms still work; new forms supply a receipt key and consent. The existing A:K schema stays intact.
    var marker = data.request_id ? 'Submission ID: ' + data.request_id : '';
    if (marker && sheet.getLastRow() > 1) {
      var matches = sheet.getRange(2, 8, sheet.getLastRow() - 1, 1)
        .createTextFinder(marker).matchCase(true).findAll();
      for (var i = 0; i < matches.length; i++) {
        var cell = matches[i];
        if (String(cell.getValue()).indexOf(marker + '\n') === 0 &&
            String(sheet.getRange(cell.getRow(), 3).getValue()).toLowerCase() === data.email.toLowerCase()) {
          return json_({ ok: true, duplicate: true });
        }
      }
    }
    checkRate_(data.email);
    if (data.attachment) att = saveAttachment_(data.attachment, data);

    var body = (marker ? marker + '\n' : '') + (data.consent ? 'Consent to be contacted: Yes\n' : '') + data.message;
    sheet.appendRow([
      new Date(), safe_(data.name), safe_(data.email), safe_(data.phone), safe_(data.organisation),
      safe_(data.enquiryType), safe_(data.subject), safe_(body), safe_(att.name), att.url, 'New'
    ]);
    stored = true;
    var row = sheet.getLastRow();
    data.message = body;
    try {
      notify_(data, att);
    } catch (mailErr) {
      console.error('TECHINS notification failed; enquiry stored.');
      try { sheet.getRange(row, 11).setNote('Notification email failed; enquiry is saved. Review manually.'); } catch (noteErr) {}
      return json_({ ok: true, notification: 'failed' });
    }
    return json_({ ok: true, notification: 'sent' });
  } catch (err) {
    if (!stored && att.file) { try { att.file.setTrashed(true); } catch (cleanupErr) {} }
    console.error('TECHINS enquiry could not be recorded.');
    var userFacing = err && err.userFacing ? err.message : 'The enquiry could not be saved.';
    return json_({ ok: false, error: userFacing });
  } finally {
    try { if (lock.hasLock()) lock.releaseLock(); } catch (x) {}
  }
}

// Visiting the /exec URL in a browser: simple health check.
function doGet() { return json_({ ok: true, service: 'TECHINS contact backend' }); }

function parseSubmission_(e) {
  if (!e || !e.postData || !e.postData.contents) throw userError_('Empty submission.');
  if (e.postData.contents.length > 7500000) throw userError_('Submission is too large.');
  var raw;
  try { raw = JSON.parse(e.postData.contents); } catch (x) { throw userError_('Invalid submission.'); }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw userError_('Invalid submission.');
  var out = {};
  ['name', 'email', 'phone', 'organisation', 'enquiryType', 'subject', 'message'].forEach(function (k) {
    out[k] = String(raw[k] == null ? '' : raw[k]).trim();
  });
  out.company_fax = String(raw.company_fax == null ? '' : raw.company_fax).trim();
  out.request_id = String(raw.request_id || '');
  out.consent = raw.consent === true;
  out.attachment = raw.attachment && raw.attachment.data ? raw.attachment : null;
  return out;
}

function validate_(d) {
  if (d.request_id && (!/^[a-f0-9]{32}$/.test(d.request_id) || !d.consent)) throw userError_('Confirm consent and try again.');
  ['name', 'email', 'enquiryType', 'subject', 'message'].forEach(function (k) {
    if (!d[k]) throw userError_('Please complete all required fields.');
  });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) throw userError_('Please enter a valid email address.');
  Object.keys(CONFIG.LIMITS).forEach(function (k) {
    if (d[k].length > CONFIG.LIMITS[k]) throw userError_('One of the fields is too long.');
  });
}

// Basic per-email throttling, not a replacement for production bot/rate protection.
function checkRate_(email) {
  var cache = CacheService.getScriptCache();
  var digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, email.toLowerCase());
  var key = 'enquiry:' + Utilities.base64EncodeWebSafe(digest);
  var count = Number(cache.get(key) || '0');
  if (count >= 5) throw userError_('Too many recent submissions. Please try again later or contact TECHINS by email.');
  cache.put(key, String(count + 1), 600);
}

function saveAttachment_(a, d) {
  var name = String(a.name || 'attachment').replace(/[^\w.\- ]+/g, '_').slice(0, 120);
  var ext = (name.split('.').pop() || '').toLowerCase();
  if (CONFIG.ALLOWED_EXT.indexOf(ext) === -1) throw userError_('This file type is not accepted.');
  var bytes;
  try { bytes = Utilities.base64Decode(String(a.data)); } catch (x) { throw userError_('The attachment could not be read.'); }
  if (!bytes.length) throw userError_('The attachment is empty.');
  if (bytes.length > CONFIG.MAX_FILE_BYTES) throw userError_('The attachment is larger than 5 MB.');
  var stamp = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyyMMdd-HHmmss');
  var stored = stamp + '_' + Utilities.getUuid() + '_' + name; // avoid personal email addresses in Drive filenames
  var blob = Utilities.newBlob(bytes, a.type || 'application/octet-stream', stored);
  var file = DriveApp.getFolderById(CONFIG.DRIVE_FOLDER_ID).createFile(blob); // stays private to the owner
  return { name: name, url: file.getUrl(), file: file };
}

function notify_(d, att) {
  var body = 'New TECHINS enquiry\n\n' +
    'Name: ' + d.name + '\nEmail: ' + d.email + '\nPhone: ' + (d.phone || '-') + '\n' +
    'Organisation: ' + (d.organisation || '-') + '\nEnquiry type: ' + d.enquiryType + '\n' +
    'Subject: ' + d.subject + '\n\nMessage:\n' + d.message + '\n\n' +
    'Attachment: ' + (att.url ? att.name + '\n' + att.url : 'None') + '\n\n' +
    'Sheet: https://docs.google.com/spreadsheets/d/' + CONFIG.SPREADSHEET_ID + '\n';
  MailApp.sendEmail({
    to: CONFIG.NOTIFY_EMAIL,
    replyTo: d.email,
    subject: '[TECHINS Enquiry] ' + d.enquiryType + ' — ' + d.subject,
    body: body
  });
}

// Prevents spreadsheet formula injection from visitor text.
function safe_(v) { v = String(v || ''); return /^[\s\u0000-\u001f]*[=+\-@]/.test(v) ? "'" + v : v; }
function userError_(msg) { var e = new Error(msg); e.userFacing = true; return e; }
function json_(obj) { return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }

// Run once from the editor to trigger the permission prompts (Sheets, Drive, Mail).
function authorize_() {
  SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID).getName();
  DriveApp.getFolderById(CONFIG.DRIVE_FOLDER_ID).getName();
  MailApp.getRemainingDailyQuota();
}
