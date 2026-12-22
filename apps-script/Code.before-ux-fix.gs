/**
 * FOT Engineering Theme - Download Request Approval System
 * Google Apps Script Web App backend.
 *
 * CONFIGURE via Script Properties (Project Settings > Script properties):
 * - ADMIN_EMAIL                 : developer/admin notification email
 * - SENDER_NAME                 : e.g. FOT Engineering Theme
 * - DRIVE_URL_1_0_1             : Google Drive URL for theme version 1.0.1 (manual)
 * - APP_BASE_URL                : deployed web app URL (ends with /exec)
 * - TOKEN_SECRET                : long random secret (for hashing tokens)
 * - SHEET_ID                    : (optional) spreadsheet ID; defaults to active spreadsheet
 *
 * Do NOT hardcode secrets or real Drive URLs in source.
 */

const CONFIG = {
  SHEET_NAME: 'Download Requests',
  AUTH_SHEET_NAME: '_Auth',
  TIMEZONE: 'Asia/Colombo',
  THEME_NAME: 'FOT Engineering WordPress Theme',
  DEFAULT_VERSION: '1.0.1',
  REQUEST_ID_PREFIX: 'FOT-DR-',
  TOKEN_TTL_HOURS: 72,
};

const HEADERS = [
  'Request ID',
  'Request Date',
  'Request Time',
  'Requester Full Name',
  'Requester Email',
  'Institution',
  'Country',
  'Intended Use',
  'Requested Theme Version',
  'Request Status',
  'Decision Date',
  'Decision Time',
  'Decision By',
];

const AUTH_HEADERS = ['Request ID', 'Approval Token Hash', 'Rejection Token Hash', 'Expires At', 'Used At'];

function doPost(e) {
  try {
    const params = parseParams_(e);
    const type = (params.type || 'submit').toString();

    if (type === 'decision') {
      return htmlOutput_(handleDecisionPost_(params));
    }

    return jsonOutput_(handleSubmission_(params));
  } catch (err) {
    logError_('doPost', err);
    if ((parseParams_(e).type || '') === 'decision') {
      return htmlOutput_(page_('Action failed', '<p class="err">The request could not be processed. Please try again later.</p>'));
    }
    return jsonOutput_({ ok: false, error: 'Server error. Your request could not be confirmed as submitted. Please try again later.' });
  }
}

function doGet(e) {
  try {
    const action = (e && e.parameter && e.parameter.action) || '';
    if (action === 'confirm') {
      return htmlOutput_(renderConfirmationPage_(e.parameter || {}));
    }
    return htmlOutput_(page_('FOT Engineering', '<p>This endpoint is used by the FOT Engineering theme download request system.</p>'));
  } catch (err) {
    logError_('doGet', err);
    return htmlOutput_(page_('Error', '<p class="err">An unexpected error occurred.</p>'));
  }
}

/* ---------------- Submission ---------------- */

function handleSubmission_(params) {
  // Honeypot
  if ((params.botField || '').toString().trim() !== '') {
    return { ok: true, ignored: true };
  }

  const fullName = clean_(params.fullName, 120);
  const email = clean_(params.email, 254).toLowerCase();
  const institution = clean_(params.institution, 200);
  const country = clean_(params.country, 120);
  const intendedUse = clean_(params.intendedUse, 1000);
  const requestedVersion = clean_(params.requestedVersion, 20) || CONFIG.DEFAULT_VERSION;
  const requestedTheme = clean_(params.requestedTheme, 120) || CONFIG.THEME_NAME;
  const consent = (params.consent || '').toString().toLowerCase();

  if (!fullName) return { ok: false, error: 'Full name is required.' };
  if (!isValidEmail_(email)) return { ok: false, error: 'A valid email address is required.' };
  if (!isAllowedVersion_(requestedVersion)) return { ok: false, error: 'Invalid requested version.' };
  if (consent !== 'true' && consent !== 'yes' && consent !== 'on' && consent !== '1') {
    return { ok: false, error: 'Privacy consent is required.' };
  }

  const adminEmail = getProp_('ADMIN_EMAIL');
  if (!isValidEmail_(adminEmail)) {
    return { ok: false, error: 'System configuration error. Request was not saved.' };
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const ss = getSpreadsheet_();
    const sheet = ensureSheet_(ss, CONFIG.SHEET_NAME, HEADERS);
    const authSheet = ensureSheet_(ss, CONFIG.AUTH_SHEET_NAME, AUTH_HEADERS);

    // Safe duplicate handling: if same email+version is already Pending in last 30 minutes, return ok.
    const now = new Date();
    const dup = findRecentPendingDuplicate_(sheet, email, requestedVersion, now);
    if (dup) {
      return { ok: true, duplicate: true, requestId: dup };
    }

    const requestId = generateRequestId_();
    const date = Utilities.formatDate(now, CONFIG.TIMEZONE, 'yyyy-MM-dd');
    const time = Utilities.formatDate(now, CONFIG.TIMEZONE, 'HH:mm:ss');

    const approvalToken = generateToken_();
    const rejectionToken = generateToken_();
    const expiresAt = new Date(now.getTime() + CONFIG.TOKEN_TTL_HOURS * 60 * 60 * 1000);

    authSheet.appendRow([
      requestId,
      hashToken_(approvalToken),
      hashToken_(rejectionToken),
      expiresAt.toISOString(),
      '',
    ]);

    sheet.appendRow([
      requestId,
      date,
      time,
      fullName,
      email,
      institution,
      country,
      intendedUse,
      requestedVersion,
      'Pending',
      '',
      '',
      '',
    ]);

    try {
      sendAdminNotification_({
        requestId, date, time, fullName, email, institution, country, intendedUse,
        requestedVersion, requestedTheme, approvalToken, rejectionToken,
      });
    } catch (mailErr) {
      logError_('sendAdminNotification', mailErr);
      // Request is saved; surface honest error so admin can check sheet.
      return { ok: false, saved: true, requestId: requestId, error: 'Request was saved, but the admin notification email could not be sent. Please contact the administrator.' };
    }

    return { ok: true, requestId: requestId };
  } finally {
    lock.releaseLock();
  }
}

function findRecentPendingDuplicate_(sheet, email, version, now) {
  const values = sheet.getDataRange().getValues();
  for (let i = values.length - 1; i >= 1; i--) {
    const row = values[i];
    const rowEmail = (row[4] || '').toString().toLowerCase().trim();
    const rowVersion = (row[8] || '').toString().trim();
    const status = (row[9] || '').toString().trim();
    if (rowEmail === email && rowVersion === version && status === 'Pending') {
      const rowDate = (row[1] || '').toString();
      const rowTime = (row[2] || '').toString();
      const rowDt = parseSheetDateTime_(rowDate, rowTime);
      if (rowDt && (now.getTime() - rowDt.getTime()) < 30 * 60 * 1000) {
        return (row[0] || '').toString();
      }
    }
  }
  return '';
}

function parseSheetDateTime_(dateStr, timeStr) {
  try {
    if (!dateStr) return null;
    const d = new Date(dateStr + 'T' + (timeStr || '00:00:00') + '+05:30');
    if (isNaN(d.getTime())) return null;
    return d;
  } catch (e) { return null; }
}

/* ---------------- Confirmation / Decision ---------------- */

function renderConfirmationPage_(p) {
  const requestId = clean_(p.requestId, 80);
  const token = (p.token || '').toString();
  const decision = clean_(p.decision, 20).toLowerCase();

  if (!requestId || !token || (decision !== 'approve' && decision !== 'reject')) {
    return page_('Invalid link', '<p class="err">This action link is invalid.</p>');
  }

  const check = verifyAction_(requestId, token, decision, false);
  if (!check.ok) {
    return page_('Action unavailable', '<p class="err">' + esc_(check.error) + '</p>' + detailsBlock_(check.record));
  }

  const label = decision === 'approve' ? 'Give Download Access' : 'Mark as Not Authorised';
  const color = decision === 'approve' ? '#1a5f4a' : '#b45309';
  const warning = decision === 'approve'
    ? 'This will mark the request as <strong>Approved</strong> and email the Google Drive download link to the requester.'
    : 'This will mark the request as <strong>Rejected</strong> and send a polite rejection email to the requester.';

  const body = ''
    + '<p>Confirm this action for request <strong>' + esc_(requestId) + '</strong>.</p>'
    + detailsBlock_(check.record)
    + '<div class="notice">' + warning + '</div>'
    + '<form method="post" action="' + esc_(getProp_('APP_BASE_URL')) + '">'
    + '<input type="hidden" name="type" value="decision" />'
    + '<input type="hidden" name="requestId" value="' + escAttr_(requestId) + '" />'
    + '<input type="hidden" name="token" value="' + escAttr_(token) + '" />'
    + '<input type="hidden" name="decision" value="' + escAttr_(decision) + '" />'
    + '<button type="submit" style="background:' + color + ';color:#fff;border:0;padding:14px 22px;border-radius:10px;font-size:16px;font-weight:700;cursor:pointer;">Confirm: ' + esc_(label) + '</button>'
    + '</form>'
    + '<p class="muted">This action is single-use and only works while the request is Pending.</p>';

  return page_('Confirm action', body);
}

function handleDecisionPost_(params) {
  const requestId = clean_(params.requestId, 80);
  const token = (params.token || '').toString();
  const decision = clean_(params.decision, 20).toLowerCase();

  if (!requestId || !token || (decision !== 'approve' && decision !== 'reject')) {
    return page_('Invalid request', '<p class="err">Invalid decision request.</p>');
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const check = verifyAction_(requestId, token, decision, true);
    if (!check.ok) {
      return page_('Action unavailable', '<p class="err">' + esc_(check.error) + '</p>' + detailsBlock_(check.record));
    }

    if (decision === 'approve') {
      const driveUrl = getDriveUrlForVersion_(check.record.version);
      if (!isValidHttpUrl_(driveUrl)) {
        return page_('Configuration error', '<p class="err">No valid Google Drive URL is configured for version ' + esc_(check.record.version) + '. The request remains Pending. Configure the drive URL in Script Properties and try again.</p>' + detailsBlock_(check.record));
      }
      updateRequestStatus_(requestId, 'Approved');
      markTokenUsed_(requestId);
      sendApprovalEmail_(check.record, driveUrl);
      return page_('Request approved', '<p class="ok">Request <strong>' + esc_(requestId) + '</strong> was approved and the download email was sent to <strong>' + esc_(check.record.email) + '</strong>.</p>' + detailsBlock_(check.record));
    }

    updateRequestStatus_(requestId, 'Rejected');
    markTokenUsed_(requestId);
    sendRejectionEmail_(check.record);
    return page_('Request rejected', '<p class="ok">Request <strong>' + esc_(requestId) + '</strong> was marked as Not Authorised and the requester was notified.</p>' + detailsBlock_(check.record));
  } finally {
    lock.releaseLock();
  }
}

function verifyAction_(requestId, token, decision, forUse) {
  const ss = getSpreadsheet_();
  const sheet = ensureSheet_(ss, CONFIG.SHEET_NAME, HEADERS);
  const authSheet = ensureSheet_(ss, CONFIG.AUTH_SHEET_NAME, AUTH_HEADERS);
  const record = findRequest_(sheet, requestId);
  if (!record) return { ok: false, error: 'Request not found.' };

  if (record.status !== 'Pending') {
    return { ok: false, error: 'This request is already ' + record.status.toLowerCase() + '. No further action was taken.', record: record };
  }

  const auth = findAuth_(authSheet, requestId);
  if (!auth) return { ok: false, error: 'Security token record not found. Please contact the administrator.', record: record };

  if (auth.usedAt) return { ok: false, error: 'This action link has already been used.', record: record };
  if (auth.expiresAt && new Date(auth.expiresAt).getTime() < Date.now()) {
    return { ok: false, error: 'This action link has expired.', record: record };
  }

  const expectedHash = decision === 'approve' ? auth.approvalHash : auth.rejectionHash;
  if (!expectedHash || hashToken_(token) !== expectedHash) {
    return { ok: false, error: 'Invalid or tampered action link.', record: record };
  }

  return { ok: true, record: record, auth: auth };
}

/* ---------------- Data helpers ---------------- */

function getSpreadsheet_() {
  const id = getProp_('SHEET_ID');
  if (id) return SpreadsheetApp.openById(id);
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('No spreadsheet configured. Set SHEET_ID or bind the script to a spreadsheet.');
  return ss;
}

function ensureSheet_(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  } else if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  if (name === CONFIG.AUTH_SHEET_NAME) {
    try { sheet.hideSheet(); } catch (e) {}
  }
  return sheet;
}

function findRequest_(sheet, requestId) {
  const values = sheet.getDataRange().getValues();
  for (let i = 1; i < values.length; i++) {
    if ((values[i][0] || '').toString() === requestId) {
      return {
        row: i + 1,
        requestId: (values[i][0] || '').toString(),
        date: (values[i][1] || '').toString(),
        time: (values[i][2] || '').toString(),
        fullName: (values[i][3] || '').toString(),
        email: (values[i][4] || '').toString(),
        institution: (values[i][5] || '').toString(),
        country: (values[i][6] || '').toString(),
        intendedUse: (values[i][7] || '').toString(),
        version: (values[i][8] || '').toString(),
        status: (values[i][9] || '').toString(),
      };
    }
  }
  return null;
}

function findAuth_(sheet, requestId) {
  const values = sheet.getDataRange().getValues();
  for (let i = 1; i < values.length; i++) {
    if ((values[i][0] || '').toString() === requestId) {
      return {
        row: i + 1,
        requestId: (values[i][0] || '').toString(),
        approvalHash: (values[i][1] || '').toString(),
        rejectionHash: (values[i][2] || '').toString(),
        expiresAt: (values[i][3] || '').toString(),
        usedAt: (values[i][4] || '').toString(),
      };
    }
  }
  return null;
}

function updateRequestStatus_(requestId, status) {
  const ss = getSpreadsheet_();
  const sheet = ensureSheet_(ss, CONFIG.SHEET_NAME, HEADERS);
  const record = findRequest_(sheet, requestId);
  if (!record) throw new Error('Request not found for status update.');
  const now = new Date();
  const date = Utilities.formatDate(now, CONFIG.TIMEZONE, 'yyyy-MM-dd');
  const time = Utilities.formatDate(now, CONFIG.TIMEZONE, 'HH:mm:ss');
  sheet.getRange(record.row, 10).setValue(status);
  sheet.getRange(record.row, 11).setValue(date);
  sheet.getRange(record.row, 12).setValue(time);
  sheet.getRange(record.row, 13).setValue(getProp_('ADMIN_EMAIL') || 'Admin');
}

function markTokenUsed_(requestId) {
  const ss = getSpreadsheet_();
  const authSheet = ensureSheet_(ss, CONFIG.AUTH_SHEET_NAME, AUTH_HEADERS);
  const auth = findAuth_(authSheet, requestId);
  if (!auth) return;
  authSheet.getRange(auth.row, 5).setValue(new Date().toISOString());
}

/* ---------------- Emails ---------------- */

function sendAdminNotification_(r) {
  const adminEmail = getProp_('ADMIN_EMAIL');
  const baseUrl = getProp_('APP_BASE_URL');
  if (!isValidEmail_(adminEmail)) throw new Error('ADMIN_EMAIL is not configured.');
  if (!isValidHttpUrl_(baseUrl)) throw new Error('APP_BASE_URL is not configured.');

  const approveUrl = baseUrl + '?action=confirm&decision=approve&requestId=' + encodeURIComponent(r.requestId) + '&token=' + encodeURIComponent(r.approvalToken);
  const rejectUrl  = baseUrl + '?action=confirm&decision=reject&requestId=' + encodeURIComponent(r.requestId) + '&token=' + encodeURIComponent(r.rejectionToken);

  const subject = 'New FOT Engineering Theme Download Request – ' + r.requestId;
  const html = emailLayout_(
    'New Theme Download Request',
    '<p>A new FOT Engineering Theme download request was submitted and is awaiting your review.</p>'
    + infoTable_([
      ['Request ID', r.requestId],
      ['Status', 'Pending'],
      ['Requester name', r.fullName],
      ['Requester email', r.email],
      ['Institution', r.institution || '-'],
      ['Country', r.country || '-'],
      ['Intended use', r.intendedUse || '-'],
      ['Requested theme', r.requestedTheme],
      ['Requested version', r.requestedVersion],
      ['Request date/time (Asia/Colombo)', r.date + ' ' + r.time],
    ])
    + '<p style="margin:22px 0 10px;font-weight:700;color:#0f172a;">Review action</p>'
    + '<p style="margin:0 0 18px;color:#475569;line-height:1.7;">Use the buttons below to review this request. You will be asked to confirm the action on a secure page before any email is sent to the requester.</p>'
    + actionButton_(approveUrl, 'Give Download Access', '#1a5f4a')
    + '<span style="display:inline-block;width:12px;"></span>'
    + actionButton_(rejectUrl, 'Not Authorised Person', '#b45309')
    + '<p style="margin:18px 0 0;color:#64748b;font-size:13px;line-height:1.7;">If the buttons do not work, use these links:<br>'
    + 'Approve: <a href="' + escAttr_(approveUrl) + '">' + esc_(approveUrl) + '</a><br>'
    + 'Reject: <a href="' + escAttr_(rejectUrl) + '">' + esc_(rejectUrl) + '</a></p>'
  );

  MailApp.sendEmail({
    to: adminEmail,
    subject: subject,
    htmlBody: html,
    replyTo: r.email,
    name: getProp_('SENDER_NAME') || CONFIG.THEME_NAME,
  });
}

function sendApprovalEmail_(record, driveUrl) {
  const subject = 'FOT Engineering Theme – Download Access Approved';
  const html = emailLayout_(
    'Download Access Approved',
    '<p>Dear ' + esc_(record.fullName) + ',</p>'
    + '<p>Your request to download the <strong>' + esc_(CONFIG.THEME_NAME) + '</strong> has been approved.</p>'
    + '<p>You can access the requested theme version (v' + esc_(record.version) + ') using the Google Drive link below:</p>'
    + '<p style="margin:24px 0;">' + actionButton_(driveUrl, 'Download Theme', '#1a5f4a') + '</p>'
    + '<p style="color:#475569;font-size:14px;line-height:1.7;">If the button does not work, copy and paste this link into your browser:<br><a href="' + escAttr_(driveUrl) + '">' + esc_(driveUrl) + '</a></p>'
    + '<p>Thank you for your interest in FOT Engineering.</p>'
    + signature_()
  );
  MailApp.sendEmail({
    to: record.email,
    subject: subject,
    htmlBody: html,
    name: getProp_('SENDER_NAME') || CONFIG.THEME_NAME,
  });
}

function sendRejectionEmail_(record) {
  const subject = 'FOT Engineering Theme – Download Request Not Approved';
  const html = emailLayout_(
    'Download Request Update',
    '<p>Dear ' + esc_(record.fullName) + ',</p>'
    + '<p>Thank you for your interest in the <strong>' + esc_(CONFIG.THEME_NAME) + '</strong>.</p>'
    + '<p>After reviewing your request, we are unable to authorise your download request at this time.</p>'
    + '<p>Therefore, download access cannot be provided for this request.</p>'
    + '<p>Thank you for your understanding.</p>'
    + signature_()
  );
  MailApp.sendEmail({
    to: record.email,
    subject: subject,
    htmlBody: html,
    name: getProp_('SENDER_NAME') || CONFIG.THEME_NAME,
  });
}

function signature_() {
  return '<p style="margin-top:24px;">Regards,<br><strong>FOT Engineering Theme Development Team</strong></p>';
}

function actionButton_(url, label, color) {
  return '<a href="' + escAttr_(url) + '" style="display:inline-block;background:' + color + ';color:#ffffff;text-decoration:none;padding:14px 22px;border-radius:10px;font-weight:700;font-size:15px;">' + esc_(label) + '</a>';
}

function infoTable_(rows) {
  var html = '<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;margin:16px 0;font-size:14px;">';
  rows.forEach(function(row) {
    html += '<tr>'
      + '<td style="padding:10px 12px;border:1px solid #e5e7eb;background:#f8fafc;font-weight:700;color:#0f172a;width:220px;vertical-align:top;">' + esc_(row[0]) + '</td>'
      + '<td style="padding:10px 12px;border:1px solid #e5e7eb;color:#334155;vertical-align:top;">' + esc_(row[1]) + '</td>'
      + '</tr>';
  });
  html += '</table>';
  return html;
}

function emailLayout_(title, innerHtml) {
  return '<!doctype html><html><body style="margin:0;padding:0;background:#f3f6f9;font-family:Arial,Helvetica,sans-serif;">'
    + '<div style="max-width:680px;margin:24px auto;background:#ffffff;border:1px solid #e5e7eb;border-radius:16px;overflow:hidden;">'
    + '<div style="background:#0b2230;padding:24px 28px;">'
    + '<div style="color:#f2a900;font-size:12px;font-weight:700;letter-spacing:1px;text-transform:uppercase;">FOT Engineering</div>'
    + '<div style="color:#ffffff;font-size:24px;font-weight:700;margin-top:6px;">' + esc_(title) + '</div>'
    + '</div>'
    + '<div style="padding:28px;color:#1f2937;line-height:1.7;font-size:15px;">' + innerHtml + '</div>'
    + '<div style="padding:16px 28px;border-top:1px solid #e5e7eb;color:#64748b;font-size:12px;line-height:1.7;">This is an automated message from the FOT Engineering Theme download request system.</div>'
    + '</div></body></html>';
}

/* ---------------- Security / utils ---------------- */

function generateRequestId_() {
  var now = new Date();
  var stamp = Utilities.formatDate(now, CONFIG.TIMEZONE, 'yyyyMMdd-HHmmss');
  var rand = Utilities.getUuid().split('-')[0].toUpperCase();
  return CONFIG.REQUEST_ID_PREFIX + stamp + '-' + rand;
}

function generateToken_() {
  return Utilities.getUuid() + '-' + Utilities.getUuid();
}

function hashToken_(token) {
  var secret = getProp_('TOKEN_SECRET') || '';
  var raw = secret + '::' + token;
  var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, raw, Utilities.Charset.UTF_8);
  return bytes.map(function(b) {
    var v = (b < 0) ? b + 256 : b;
    return ('0' + v.toString(16)).slice(-2);
  }).join('');
}

function getProp_(key) {
  return (PropertiesService.getScriptProperties().getProperty(key) || '').toString().trim();
}

function isAllowedVersion_(version) {
  var allowed = getProp_('ALLOWED_VERSIONS');
  var list = allowed ? allowed.split(',').map(function(s){ return s.trim(); }).filter(Boolean) : [CONFIG.DEFAULT_VERSION];
  return list.indexOf(version) !== -1;
}

function getDriveUrlForVersion_(version) {
  var key = 'DRIVE_URL_' + version.replace(/[^0-9A-Za-z]/g, '_');
  return getProp_(key);
}

function clean_(value, maxLen) {
  var s = (value === undefined || value === null) ? '' : value.toString();
  s = s.replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim();
  if (maxLen && s.length > maxLen) s = s.substring(0, maxLen);
  return s;
}

function isValidEmail_(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((email || '').toString());
}

function isValidHttpUrl_(url) {
  return /^https:\/\/.+/i.test((url || '').toString().trim());
}

function parseParams_(e) {
  var params = {};
  if (e && e.parameter) {
    Object.keys(e.parameter).forEach(function(k) { params[k] = e.parameter[k]; });
  }
  if (e && e.postData && e.postData.contents) {
    var ct = (e.postData.type || '').toLowerCase();
    if (ct.indexOf('application/json') !== -1) {
      try {
        var body = JSON.parse(e.postData.contents);
        Object.keys(body || {}).forEach(function(k) { if (params[k] === undefined) params[k] = body[k]; });
      } catch (err) {}
    }
  }
  return params;
}

function jsonOutput_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function htmlOutput_(html) {
  return HtmlService.createHtmlOutput(html)
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DENY);
}

function esc_(s) {
  return (s === undefined || s === null ? '' : s.toString())
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
function escAttr_(s) { return esc_(s); }

function detailsBlock_(record) {
  if (!record) return '';
  return '<div style="margin:16px 0;padding:14px 16px;background:#f8fafc;border:1px solid #e5e7eb;border-radius:10px;color:#334155;font-size:14px;line-height:1.7;">'
    + '<strong>Request ID:</strong> ' + esc_(record.requestId) + '<br>'
    + '<strong>Name:</strong> ' + esc_(record.fullName) + '<br>'
    + '<strong>Email:</strong> ' + esc_(record.email) + '<br>'
    + '<strong>Version:</strong> ' + esc_(record.version) + '<br>'
    + '<strong>Status:</strong> ' + esc_(record.status) + '</div>';
}

function page_(title, bodyHtml) {
  return '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
    + '<title>' + esc_(title) + '</title>'
    + '<style>body{margin:0;padding:24px;background:#f3f6f9;font-family:Arial,Helvetica,sans-serif;color:#1f2937;}'
    + '.card{max-width:760px;margin:0 auto;background:#fff;border:1px solid #e5e7eb;border-radius:16px;overflow:hidden;}'
    + '.head{background:#0b2230;padding:24px 28px;color:#fff;}.ey{color:#f2a900;font-size:12px;font-weight:700;letter-spacing:1px;text-transform:uppercase;}'
    + '.head h1{margin:6px 0 0;font-size:28px;}.body{padding:28px;line-height:1.7;font-size:15px;}'
    + '.err{color:#b91c1c;font-weight:600;}.ok{color:#166534;font-weight:600;}.muted{color:#64748b;font-size:13px;margin-top:16px;}'
    + '.notice{margin:16px 0;padding:14px 16px;background:#fff8e6;border:1px solid #f2d489;border-radius:10px;color:#6b4f00;}'
    + '</style></head><body><div class="card"><div class="head"><div class="ey">FOT Engineering</div><h1>' + esc_(title) + '</h1></div>'
    + '<div class="body">' + bodyHtml + '</div></div></body></html>';
}

function logError_(context, err) {
  console.error(context + ': ' + (err && err.stack ? err.stack : err));
}

function setupSpreadsheet() {
  const ss = getSpreadsheet_();
  ensureSheet_(ss, CONFIG.SHEET_NAME, HEADERS);
  ensureSheet_(ss, CONFIG.AUTH_SHEET_NAME, AUTH_HEADERS);
}
