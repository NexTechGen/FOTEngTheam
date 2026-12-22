/************************************************************
 * FOT ENGINEERING - DOWNLOAD REQUEST APPROVAL SYSTEM
 * Google Sheets + Google Apps Script
 * Timezone: Asia/Colombo
 *
 * NOTE: If this file is changed, deploy a NEW Apps Script Web App version
 * for production changes to take effect.
 ************************************************************/

const CONFIG = {
  TIMEZONE: "Asia/Colombo",
  SHEET_NAME: "Download Requests",

  // Preserve existing 15 columns (order/meaning unchanged). New columns are appended only.
  HEADERS: [
    "Request ID",
    "Request Date",
    "Request Time",
    "Full Name",
    "Email",
    "Institution",
    "Country",
    "Intended Use",
    "Theme Version",
    "Request Status",
    "Decision Date",
    "Decision Time",
    "Decision By",
    "Approval Token Hash",
    "Rejection Token Hash",
    "Requester Access Token Hash",
    "Rejection Page Token Hash",
    "Acknowledgement Email Status",
    "Decision Email Status"
  ]
};

/* ---------- CONFIGURATION ---------- */

function getSettings() {
  const p = PropertiesService.getScriptProperties();

  return {
    spreadsheetId: p.getProperty("SPREADSHEET_ID"),
    adminEmail: p.getProperty("ADMIN_EMAIL"),
    appUrl: p.getProperty("APP_URL"),
    siteUrl: (p.getProperty("SITE_URL") || "").replace(/\/+$/, "")
  };
}

/*
  Run setupSheet() once after configuring
  SPREADSHEET_ID in Script Properties.
*/

function setupSheet() {
  const settings = getSettings();

  if (!settings.spreadsheetId) {
    throw new Error("Set SPREADSHEET_ID in Script Properties.");
  }

  const ss = SpreadsheetApp.openById(settings.spreadsheetId);
  ss.setSpreadsheetTimeZone(CONFIG.TIMEZONE);

  let sheet = ss.getSheetByName(CONFIG.SHEET_NAME);

  if (!sheet) {
    sheet = ss.insertSheet(CONFIG.SHEET_NAME);
  }

  // Ensure header row exists; preserve/validate existing 15 columns and append only new columns.
  const lastCol = Math.max(sheet.getLastColumn(), 1);
  const existing = sheet.getRange(1, 1, 1, Math.max(lastCol, 15)).getDisplayValues()[0];
  const hasExistingHeaders = existing.some(v => String(v || "").trim() !== "");

  if (hasExistingHeaders) {
    const expectedExisting = CONFIG.HEADERS.slice(0, 15);
    for (let i = 0; i < 15; i++) {
      const actual = String(existing[i] || "").trim();
      if (actual && actual !== expectedExisting[i]) {
        throw new Error(
          "Existing header mismatch at column " + (i + 1) +
          ". Please check the Download Requests sheet."
        );
      }
    }
    // Fill missing original headers (if any) and append only new headers.
    const merged = existing.slice(0, Math.max(lastCol, CONFIG.HEADERS.length));
    for (let i = 0; i < CONFIG.HEADERS.length; i++) {
      if (!String(merged[i] || "").trim()) merged[i] = CONFIG.HEADERS[i];
    }
    sheet.getRange(1, 1, 1, merged.length).setValues([merged]);
  } else {
    sheet.getRange(1, 1, 1, CONFIG.HEADERS.length).setValues([CONFIG.HEADERS]);
  }

  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, CONFIG.HEADERS.length).setFontWeight("bold");
  sheet.autoResizeColumns(1, CONFIG.HEADERS.length);

  // Display date/time columns consistently.
  sheet.getRange("B:B").setNumberFormat("yyyy-mm-dd");
  sheet.getRange("C:C").setNumberFormat("hh:mm:ss");
  sheet.getRange("K:K").setNumberFormat("yyyy-mm-dd");
  sheet.getRange("L:L").setNumberFormat("hh:mm:ss");

  Logger.log("FOT Download Requests sheet is ready.");
}

/* ---------- WEB APP ENTRY POINTS ---------- */

function doGet(e) {
  const p = (e && e.parameter) || {};
  const action = String(p.action || "");
  const id = String(p.id || "");
  const token = String(p.token || "");

  // Requester page status lookup (used by React /download-access* pages)
  if (action === "status") {
    return jsonResponse_(getRequesterStatus_(id, token, String(p.kind || "")));
  }

  // Secure download redirect (server-side validation only; never expose Drive URL in frontend source)
  if (action === "download") {
    return handleDownloadRedirect_(id, token);
  }

  if (!["approve", "reject"].includes(action) || !id || !token) {
    return htmlPage("FOT Engineering", "Invalid or incomplete request link.");
  }

  // Immediate action (no confirmation page): the admin email click is the decision.
  return processDecision({ id: id, action: action, token: token });
}

function doPost(e) {
  var p = (e && e.parameter) || {};
  try {
    if (p.mode === "decision") {
      return processDecision(p);
    }

    if (p.mode === "submit") {
      return processNewRequest(p);
    }

    return submitResponse_(p, false, "invalid_request", "Invalid request.", "FOT Engineering");

  } catch (error) {
    console.error(error);
    return submitResponse_(p, false, "server_error", "An error occurred. Please try again or contact the administrator.", "FOT Engineering");
  }
}

/* ---------- NEW DOWNLOAD REQUEST ---------- */

function processNewRequest(p) {
  const nonce = String(p.nonce || "");

  // Honeypot field: legitimate users should leave this empty.
  if (p.website && String(p.website).trim() !== "") {
    return submitResponse_(p, false, "spam", "Request received.", "FOT Engineering");
  }

  const name = cleanText(p.name, 120);
  const email = cleanEmail(p.email);
  const institution = cleanText(p.institution, 180);
  const country = cleanText(p.country, 100);
  const intendedUse = cleanText(p.intendedUse, 1000);
  const version = cleanText(p.version, 50);

  if (!name || !email || !version) {
    return submitResponse_(p, false, "invalid", "Please provide your name, valid email address and theme version.", "FOT Engineering");
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return submitResponse_(p, false, "invalid_email", "Please enter a valid email address.", "FOT Engineering");
  }

  const settings = getSettings();

  if (!settings.spreadsheetId || !settings.adminEmail || !settings.appUrl) {
    throw new Error("Required Script Properties are missing.");
  }

  // Basic duplicate/rate protection per email.
  const cache = CacheService.getScriptCache();
  const rateKey = "request_" + sha256(email.toLowerCase());

  if (cache.get(rateKey)) {
    return submitResponse_(p, false, "rate_limited", "A recent request has already been submitted using this email. Please wait before trying again.", "FOT Engineering");
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);

  let requestId;
  let approvalToken;
  let rejectionToken;
  let rowNumber;

  let requestDate = "";
  let requestTime = "";
  try {
    const sheet = getRequestSheet();

    const now = new Date();
    requestId = Utilities.getUuid();
    requestDate = Utilities.formatDate(now, CONFIG.TIMEZONE, "yyyy-MM-dd");
    requestTime = Utilities.formatDate(now, CONFIG.TIMEZONE, "HH:mm:ss");

    approvalToken = newToken();
    rejectionToken = newToken();

    const row = [
      requestId,
      requestDate,
      requestTime,
      name,
      email,
      institution,
      country,
      intendedUse,
      version,
      "Pending",
      "",
      "",
      "",
      sha256(approvalToken),
      sha256(rejectionToken),
      "", // Requester Access Token Hash
      "", // Rejection Page Token Hash
      "", // Acknowledgement Email Status
      ""  // Decision Email Status
    ];

    sheet.appendRow(row);
    rowNumber = sheet.getLastRow();

  } finally {
    lock.releaseLock();
  }

  // Avoid repeated submissions even if notification delivery fails.
  cache.put(rateKey, "1", 60);

  // Send requester acknowledgement (best-effort; do not lose saved request).
  let acknowledgementStatus = "Not sent";
  try {
    sendAcknowledgementEmail({
      id: requestId,
      name,
      email,
      version,
      requestDate,
      requestTime
    });
    acknowledgementStatus = "Sent";
  } catch (ackError) {
    console.error("Acknowledgement email failed: " + ackError);
    acknowledgementStatus = "Failed";
  }
  try {
    const sheet = getRequestSheet();
    if (rowNumber) {
      ensureSheetWidth_(sheet, CONFIG.HEADERS.length);
      sheet.getRange(rowNumber, 18).setValue(acknowledgementStatus);
    }
  } catch (statusError) {
    console.error("Could not update acknowledgement status: " + statusError);
  }

  try {
    sendAdminNotification({
      id: requestId,
      name,
      email,
      institution,
      country,
      intendedUse,
      version,
      requestDate,
      requestTime,
      approvalToken,
      rejectionToken
    });

    return submitResponse_(p, true, "submitted", "Your FOT Engineering theme download request has been submitted successfully. Your request is now Pending review.", "Request Submitted");

  } catch (error) {
    console.error("Admin notification failed: " + error);

    // The request is already saved. Do not tell the user it was lost.
    return submitResponse_(p, false, "saved_notification_failed", "Your request has been saved, but the administrator notification could not be sent. Please contact the website administrator.", "Request Saved");
  }
}

/* ---------- EMAIL TEMPLATE HELPERS ---------- */

function escapeHtmlEmail_(value) {
  return escapeHtml(value);
}

function getEmailBrand_() {
  return {
    name: "FOT Engineering",
    team: "FOT Engineering Team",
    accent: "#4c7dff",
    accentDark: "#2f63ea",
    ink: "#141d2f",
    muted: "#5a6780",
    bg: "#f5f7fb",
    card: "#ffffff",
    border: "#e2e8f2",
    success: "#16834a",
    danger: "#b42318",
    neutral: "#475569"
  };
}

function getEmailHeaderHtml_(subtitle) {
  const b = getEmailBrand_();
  return `
    <tr>
      <td style="padding:28px 32px 18px 32px;background:#0b1220;">
        <div style="font-family:Arial,Helvetica,sans-serif;font-size:22px;line-height:1.2;font-weight:700;color:#ffffff;letter-spacing:0.2px;">${escapeHtmlEmail_(b.name)}</div>
        <div style="font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.6;color:#a7b4cc;margin-top:6px;">${escapeHtmlEmail_(subtitle || "WordPress Theme Download Request System")}</div>
      </td>
    </tr>`;
}

function getEmailFooterHtml_() {
  const b = getEmailBrand_();
  const year = Utilities.formatDate(new Date(), CONFIG.TIMEZONE, "yyyy");
  return `
    <tr>
      <td style="padding:22px 32px 28px 32px;background:#fbfcfe;border-top:1px solid ${b.border};">
        <p style="margin:0 0 6px 0;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.7;color:${b.muted};">Thank you for your interest in ${escapeHtmlEmail_(b.name)}.</p>
        <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.7;color:${b.muted};">Best regards,<br><strong style="color:${b.ink};">${escapeHtmlEmail_(b.team)}</strong></p>
        <p style="margin:14px 0 0 0;font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:1.6;color:#7b879a;">© ${escapeHtmlEmail_(year)} ${escapeHtmlEmail_(b.name)}. This is an automated message related to your theme download request.</p>
      </td>
    </tr>`;
}

function getEmailButtonHtml_(label, url, style) {
  const b = getEmailBrand_();
  const bg = style === "danger" ? b.danger : (style === "secondary" ? "#ffffff" : b.accent);
  const color = style === "secondary" ? b.ink : "#ffffff";
  const border = style === "secondary" ? `border:1px solid ${b.border};` : "border:1px solid transparent;";
  return `<a href="${escapeHtmlEmail_(url)}" target="_blank" style="display:inline-block;background:${bg};color:${color};${border}padding:13px 20px;border-radius:8px;text-decoration:none;font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:700;line-height:1.2;">${escapeHtmlEmail_(label)}</a>`;
}

function getStatusBadgeHtml_(label, tone) {
  const map = {
    pending: { bg: "#fff8e6", fg: "#8a5a00", border: "#f3df9a" },
    approved: { bg: "#ecfdf3", fg: "#166534", border: "#b7e4c7" },
    rejected: { bg: "#f8fafc", fg: "#475569", border: "#dbe3ee" }
  };
  const c = map[tone] || map.pending;
  return `<span style="display:inline-block;padding:7px 12px;border-radius:999px;background:${c.bg};color:${c.fg};border:1px solid ${c.border};font-family:Arial,Helvetica,sans-serif;font-size:12px;font-weight:700;letter-spacing:0.4px;">${escapeHtmlEmail_(label)}</span>`;
}

function getDetailRowHtml_(label, value) {
  const b = getEmailBrand_();
  return `
    <tr>
      <td style="padding:10px 0;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.6;color:${b.muted};width:160px;vertical-align:top;">${escapeHtmlEmail_(label)}</td>
      <td style="padding:10px 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.6;color:${b.ink};vertical-align:top;font-weight:600;">${escapeHtmlEmail_(value || "-")}</td>
    </tr>`;
}

function getRequestDetailsCardHtml_(title, rows) {
  const b = getEmailBrand_();
  const body = rows.map(r => getDetailRowHtml_(r.label, r.value)).join("");
  return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:separate;border-spacing:0;background:${b.card};border:1px solid ${b.border};border-radius:12px;">
      <tr>
        <td style="padding:18px 20px 6px 20px;">
          <div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.4;font-weight:700;color:${b.ink};margin-bottom:8px;">${escapeHtmlEmail_(title)}</div>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">${body}</table>
        </td>
      </tr>
    </table>`;
}

function wrapEmailHtml_(preheader, subtitle, title, introHtml, contentHtml) {
  const b = getEmailBrand_();
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="x-ua-compatible" content="ie=edge">
  <title>${escapeHtmlEmail_(title)}</title>
</head>
<body style="margin:0;padding:0;background:${b.bg};-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${escapeHtmlEmail_(preheader || "")}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;background:${b.bg};margin:0;padding:0;">
    <tr>
      <td align="center" style="padding:24px 12px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:separate;border-spacing:0;max-width:640px;background:${b.card};border:1px solid ${b.border};border-radius:16px;overflow:hidden;">
          ${getEmailHeaderHtml_(subtitle)}
          <tr>
            <td style="padding:30px 32px 10px 32px;">
              <h1 style="margin:0 0 12px 0;font-family:Arial,Helvetica,sans-serif;font-size:26px;line-height:1.3;font-weight:700;color:${b.ink};">${escapeHtmlEmail_(title)}</h1>
              <div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.75;color:${b.muted};">${introHtml}</div>
            </td>
          </tr>
          <tr>
            <td style="padding:10px 32px 30px 32px;">${contentHtml}</td>
          </tr>
          ${getEmailFooterHtml_()}
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function plainTextFooter_() {
  return "\n\nThank you for your interest in FOT Engineering.\n\nBest regards,\nFOT Engineering Team";
}

/* ---------- USER ACKNOWLEDGEMENT EMAIL ---------- */

function sendAcknowledgementEmail(r) {
  const b = getEmailBrand_();
  const details = getRequestDetailsCardHtml_("Request details", [
    { label: "Request ID", value: r.id },
    { label: "Theme Version", value: r.version },
    { label: "Request Date", value: r.requestDate || "-" },
    { label: "Request Time", value: r.requestTime || "-" }
  ]);

  const content = `
    <div style="margin-bottom:18px;">${getStatusBadgeHtml_("PENDING REVIEW", "pending")}</div>
    <p style="margin:0 0 18px 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.75;color:${b.muted};">Your request is currently being reviewed by our team.</p>
    ${details}
    <div style="margin-top:22px;padding:16px 18px;background:#f7faff;border:1px solid #dbe7ff;border-radius:10px;">
      <p style="margin:0 0 6px 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.7;color:${b.ink};font-weight:700;">Response time</p>
      <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.75;color:${b.muted};">Our team will review your request and send you an update by email within 24 hours.</p>
    </div>
    <p style="margin:16px 0 0 0;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.75;color:${b.muted};">Please wait for our response. You do not need to submit another request.</p>
  `;

  const htmlBody = wrapEmailHtml_(
    "Your FOT Engineering theme download request was received.",
    "Theme Download Request",
    "Thank You! Your Request Has Been Received.",
    `<p style="margin:0;">We have successfully received your request to download the ${escapeHtmlEmail_(b.name)} WordPress Theme.</p>`,
    content
  );

  const plainBody =
    "FOT Engineering - Request Received Successfully\n\n" +
    "Dear " + (r.name || "Requester") + ",\n\n" +
    "We have successfully received your request to download the FOT Engineering WordPress Theme.\n\n" +
    "Status: PENDING REVIEW\n" +
    "Your request is currently being reviewed by our team.\n\n" +
    "Request ID: " + r.id + "\n" +
    "Theme Version: " + r.version + "\n" +
    "Request Date: " + (r.requestDate || "-") + "\n" +
    "Request Time: " + (r.requestTime || "-") + "\n\n" +
    "Our team will review your request and send you an update by email within 24 hours.\n" +
    "Please wait for our response. You do not need to submit another request." +
    plainTextFooter_();

  MailApp.sendEmail({
    to: r.email,
    subject: "FOT Engineering Theme – Request Received Successfully",
    htmlBody: htmlBody,
    body: plainBody
  });
}

/* ---------- ADMIN NOTIFICATION EMAIL ---------- */

function sendAdminNotification(r) {
  const settings = getSettings();

  const approveUrl =
    settings.appUrl +
    "?action=approve&id=" + encodeURIComponent(r.id) +
    "&token=" + encodeURIComponent(r.approvalToken);

  const rejectUrl =
    settings.appUrl +
    "?action=reject&id=" + encodeURIComponent(r.id) +
    "&token=" + encodeURIComponent(r.rejectionToken);

  const b = getEmailBrand_();
  const details = getRequestDetailsCardHtml_("Request details", [
    { label: "Request ID", value: r.id },
    { label: "Full Name", value: r.name },
    { label: "Email Address", value: r.email },
    { label: "Institution", value: r.institution || "-" },
    { label: "Country", value: r.country || "-" },
    { label: "Intended Use", value: r.intendedUse || "-" },
    { label: "Theme Version", value: r.version },
    { label: "Request Date", value: r.requestDate || "-" },
    { label: "Request Time", value: r.requestTime || "-" },
    { label: "Current Status", value: "Pending Review" }
  ]);

  const content = `
    <div style="margin-bottom:18px;">${getStatusBadgeHtml_("PENDING REVIEW", "pending")}</div>
    ${details}
    <table role="presentation" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin-top:22px;">
      <tr>
        <td style="padding:0 12px 12px 0;">${getEmailButtonHtml_("Give Download Access", approveUrl, "primary")}</td>
        <td style="padding:0 0 12px 0;">${getEmailButtonHtml_("Not Authorised Person", rejectUrl, "danger")}</td>
      </tr>
    </table>
    <p style="margin:14px 0 0 0;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.7;color:${b.muted};">Please review this request carefully before making a decision. Each action link is valid for one-time use.</p>
  `;

  const htmlBody = wrapEmailHtml_(
    "New FOT Engineering theme download request received.",
    "Download Request Management",
    "New Download Request Received",
    `<p style="margin:0;">A new user has submitted a request to download the ${escapeHtmlEmail_(b.name)} WordPress Theme. Please review the request and select an action below.</p>`,
    content
  );

  const plainBody =
    "FOT Engineering - New Download Request Received\n\n" +
    "A new user has submitted a request to download the FOT Engineering WordPress Theme.\n\n" +
    "Request ID: " + r.id + "\n" +
    "Full Name: " + r.name + "\n" +
    "Email Address: " + r.email + "\n" +
    "Institution: " + (r.institution || "-") + "\n" +
    "Country: " + (r.country || "-") + "\n" +
    "Intended Use: " + (r.intendedUse || "-") + "\n" +
    "Theme Version: " + r.version + "\n" +
    "Request Date: " + (r.requestDate || "-") + "\n" +
    "Request Time: " + (r.requestTime || "-") + "\n" +
    "Current Status: Pending Review\n\n" +
    "Give Download Access: " + approveUrl + "\n" +
    "Not Authorised Person: " + rejectUrl + "\n\n" +
    "Please review this request carefully before making a decision. Each action link is valid for one-time use." +
    plainTextFooter_();

  MailApp.sendEmail({
    to: settings.adminEmail,
    subject: "New Theme Download Request – " + r.id,
    htmlBody: htmlBody,
    body: plainBody
  });
}

/* ---------- VALIDATE APPROVAL / REJECTION ---------- */

function validatePendingAction(id, action, token) {
  const sheet = getRequestSheet();
  const rowNumber = findRequestRow(sheet, id);

  if (!rowNumber) {
    return { ok: false, message: "Request not found." };
  }

  const row = readRequestRow_(sheet, rowNumber);

  if (row[9] !== "Pending") {
    return { ok: false, message: "This request has already been processed." };
  }

  const expectedHash = action === "approve" ? row[13] : row[14];

  if (!expectedHash || sha256(token) !== expectedHash) {
    return { ok: false, message: "Invalid or expired action link." };
  }

  return { ok: true, rowNumber, row: row };
}

/* ---------- PROCESS ADMIN DECISION ---------- */

function processDecision(p) {
  const id = String(p.id || "");
  const action = String(p.action || "");
  const token = String(p.token || "");

  if (!id || !token || !["approve", "reject"].includes(action)) {
    return htmlPage("FOT Engineering", "Invalid decision request.");
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);

  try {
    const sheet = getRequestSheet();
    const validation = validatePendingAction(id, action, token);

    if (!validation.ok) {
      return htmlPage("FOT Engineering", validation.message);
    }

    const rowNumber = validation.rowNumber;
    const row = readRequestRow_(sheet, rowNumber);

    const requesterName = String(row[3] || "");
    const requesterEmail = String(row[4] || "");
    const version = String(row[8] || "");
    const requestId = String(row[0] || id);

    const settings = getSettings();
    const now = new Date();
    const status = action === "approve" ? "Approved" : "Rejected";

    let requesterAccessToken = "";
    let rejectionPageToken = "";

    const decisionDate = Utilities.formatDate(now, CONFIG.TIMEZONE, "yyyy-MM-dd");

    if (action === "approve") {
      const driveUrl = getDriveUrl(version);
      if (!driveUrl) {
        return htmlPage(
          "FOT Engineering",
          "No valid Google Drive URL is configured for theme version " +
          escapeHtml(version) +
          ". The request remains Pending."
        );
      }

      requesterAccessToken = newToken();
      const accessUrl = buildRequesterPageUrl_("approved", requestId, requesterAccessToken);
      sendApprovalEmail(requesterName, requesterEmail, version, requestId, accessUrl, decisionDate);

    } else {
      rejectionPageToken = newToken();
      const rejectionUrl = buildRequesterPageUrl_("rejected", requestId, rejectionPageToken);
      sendRejectionEmail(requesterName, requesterEmail, version, requestId, rejectionUrl, decisionDate);
    }

    // Update only after the email send succeeds.
    sheet.getRange(rowNumber, 10).setValue(status); // Request Status
    sheet.getRange(rowNumber, 11).setValue(Utilities.formatDate(now, CONFIG.TIMEZONE, "yyyy-MM-dd")); // Decision Date
    sheet.getRange(rowNumber, 12).setValue(Utilities.formatDate(now, CONFIG.TIMEZONE, "HH:mm:ss")); // Decision Time
    sheet.getRange(rowNumber, 13).setValue(settings.adminEmail || ""); // Decision By

    // Invalidate both admin action tokens (one-time use).
    sheet.getRange(rowNumber, 14, 1, 2).clearContent(); // Approval/Rejection token hashes

    // Store requester page token hash (separate from admin tokens). Clear the other one.
    ensureSheetWidth_(sheet, CONFIG.HEADERS.length);
    sheet.getRange(rowNumber, 16).setValue(requesterAccessToken ? sha256(requesterAccessToken) : ""); // Requester Access Token Hash
    sheet.getRange(rowNumber, 17).setValue(rejectionPageToken ? sha256(rejectionPageToken) : ""); // Rejection Page Token Hash
    sheet.getRange(rowNumber, 19).setValue("Sent"); // Decision Email Status (col 19)

    const successTitle = action === "approve"
      ? "Download Access Approved Successfully"
      : "Download Request Rejected Successfully";
    const successBody = action === "approve"
      ? "The download request was approved and the requester has been sent the secure download page link."
      : "The download request was rejected and the requester has been sent the request status page link.";

    return htmlPage(
      successTitle,
      `<p>${escapeHtml(successBody)}</p><p style="color:#666;font-size:13px">Request ID: ${escapeHtml(requestId)}</p>`
    );

  } catch (error) {
    console.error("Decision error: " + error);

    return htmlPage(
      "FOT Engineering",
      "An unexpected error occurred. The request may still be pending. Please check the spreadsheet before trying again."
    );

  } finally {
    lock.releaseLock();
  }
}

/* ---------- REQUESTER EMAILS ---------- */

function sendApprovalEmail(name, email, version, requestId, accessUrl, decisionDate) {
  const b = getEmailBrand_();
  const safeName = escapeHtml(name || "Requester");
  const details = getRequestDetailsCardHtml_("Request details", [
    { label: "Request ID", value: requestId || "-" },
    { label: "Theme Version", value: version || "-" },
    { label: "Decision Date", value: decisionDate || "-" },
    { label: "Decision Status", value: "Approved" }
  ]);

  const content = `
    <div style="margin-bottom:18px;">${getStatusBadgeHtml_("APPROVED", "approved")}</div>
    <p style="margin:0 0 18px 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.75;color:${b.muted};">Good news! Your request to download the ${escapeHtmlEmail_(b.name)} WordPress Theme has been approved.</p>
    ${details}
    <p style="margin:22px 0 14px 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.75;color:${b.muted};">Click the button below to access your approved download page.</p>
    <div style="margin:0 0 8px 0;">${getEmailButtonHtml_("Download Theme", accessUrl, "primary")}</div>
    <p style="margin:14px 0 0 0;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.7;color:${b.muted};">This secure link opens your approved download page. The theme package is provided only after server-side validation.</p>
  `;

  const htmlBody = wrapEmailHtml_(
    "Your FOT Engineering theme download request was approved.",
    "Theme Download Request",
    "Your Download Request Has Been Approved!",
    `<p style="margin:0;">Dear ${safeName},</p>`,
    content
  );

  const plainBody =
    "FOT Engineering - Download Access Approved\n\n" +
    "Dear " + (name || "Requester") + ",\n\n" +
    "Good news! Your request to download the FOT Engineering WordPress Theme has been approved.\n\n" +
    "Status: APPROVED\n\n" +
    "Request ID: " + (requestId || "-") + "\n" +
    "Theme Version: " + (version || "-") + "\n" +
    "Decision Date: " + (decisionDate || "-") + "\n" +
    "Decision Status: Approved\n\n" +
    "Click the link below to access your approved download page:\n" +
    accessUrl + "\n\n" +
    "This secure link opens your approved download page. The theme package is provided only after server-side validation." +
    plainTextFooter_();

  MailApp.sendEmail({
    to: email,
    subject: "FOT Engineering Theme – Download Access Approved",
    htmlBody: htmlBody,
    body: plainBody
  });
}

function sendRejectionEmail(name, email, version, requestId, rejectionUrl, decisionDate) {
  const b = getEmailBrand_();
  const safeName = escapeHtml(name || "Requester");
  const details = getRequestDetailsCardHtml_("Request details", [
    { label: "Request ID", value: requestId || "-" },
    { label: "Theme Version", value: version || "-" },
    { label: "Decision Date", value: decisionDate || "-" },
    { label: "Decision Status", value: "Not Approved" }
  ]);

  const content = `
    <div style="margin-bottom:18px;">${getStatusBadgeHtml_("NOT APPROVED", "rejected")}</div>
    <p style="margin:0 0 14px 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.75;color:${b.muted};">Thank you for your interest in the ${escapeHtmlEmail_(b.name)} WordPress Theme.</p>
    <p style="margin:0 0 18px 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.75;color:${b.muted};">After reviewing your request, we are unable to approve your download request at this time.</p>
    ${details}
    <p style="margin:22px 0 14px 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.75;color:${b.muted};">You can view your request outcome using the link below:</p>
    <div style="margin:0 0 8px 0;">${getEmailButtonHtml_("View Request Status", rejectionUrl, "secondary")}</div>
    <p style="margin:14px 0 0 0;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.75;color:${b.muted};">We appreciate your interest and thank you for your understanding.</p>
  `;

  const htmlBody = wrapEmailHtml_(
    "An update about your FOT Engineering theme download request.",
    "Theme Download Request",
    "Update Regarding Your Download Request",
    `<p style="margin:0;">Dear ${safeName},</p>`,
    content
  );

  const plainBody =
    "FOT Engineering - Download Request Update\n\n" +
    "Dear " + (name || "Requester") + ",\n\n" +
    "Thank you for your interest in the FOT Engineering WordPress Theme.\n\n" +
    "After reviewing your request, we are unable to approve your download request at this time.\n\n" +
    "Status: NOT APPROVED\n\n" +
    "Request ID: " + (requestId || "-") + "\n" +
    "Theme Version: " + (version || "-") + "\n" +
    "Decision Date: " + (decisionDate || "-") + "\n" +
    "Decision Status: Not Approved\n\n" +
    "You can view your request outcome using the link below:\n" +
    rejectionUrl + "\n\n" +
    "We appreciate your interest and thank you for your understanding." +
    plainTextFooter_();

  MailApp.sendEmail({
    to: email,
    subject: "FOT Engineering Theme – Download Request Update",
    htmlBody: htmlBody,
    body: plainBody
  });
}

function buildRequesterPageUrl_(kind, requestId, token) {
  const settings = getSettings();
  const base = settings.siteUrl;
  if (!base) {
    throw new Error("SITE_URL is not configured in Script Properties.");
  }
  const path = kind === "approved" ? "/download-access" : "/download-access-denied";
  return base + path + "?id=" + encodeURIComponent(String(requestId || "")) + "&token=" + encodeURIComponent(String(token || ""));
}

function ensureSheetWidth_(sheet, width) {
  const lastCol = sheet.getLastColumn();
  if (lastCol < width) {
    sheet.insertColumnsAfter(lastCol || 1, width - lastCol);
  }
  // Ensure headers exist for new columns without reordering existing ones.
  const headerRow = sheet.getRange(1, 1, 1, Math.max(sheet.getLastColumn(), width)).getDisplayValues()[0];
  let changed = false;
  for (let i = 0; i < CONFIG.HEADERS.length; i++) {
    if (!String(headerRow[i] || "").trim()) {
      headerRow[i] = CONFIG.HEADERS[i];
      changed = true;
    }
  }
  if (changed) sheet.getRange(1, 1, 1, headerRow.length).setValues([headerRow]);
}

/* ---------- GOOGLE DRIVE VERSION SETTINGS ---------- */

/*
  In Script Properties, add a property for each version.

  Example:
  DRIVE_URL_1_0_0 = https://drive.google.com/your-private-file-link
  DRIVE_URL_1_1_0 = https://drive.google.com/your-next-version-link
*/

function getDriveUrl(version) {
  const key = "DRIVE_URL_" +
    String(version).replace(/[^a-zA-Z0-9]/g, "_");

  const url = PropertiesService.getScriptProperties()
    .getProperty(key);

  if (!url) return "";

  if (!/^https:\/\/(drive\.google\.com|docs\.google\.com)\//i.test(url)) {
    return "";
  }

  return url;
}

/* ---------- REQUESTER STATUS / DOWNLOAD (SERVER-SIDE VALIDATION) ---------- */

function readRequestRow_(sheet, rowNumber) {
  const width = Math.max(sheet.getLastColumn(), CONFIG.HEADERS.length, 15);
  const row = sheet.getRange(rowNumber, 1, 1, width).getValues()[0];
  while (row.length < CONFIG.HEADERS.length) row.push("");
  return row;
}

function getRequesterStatus_(id, token, kind) {
  if (!id || !token) return { ok: false, status: "invalid", message: "Invalid or incomplete request link." };
  const sheet = getRequestSheet();
  const rowNumber = findRequestRow(sheet, id);
  if (!rowNumber) return { ok: false, status: "not_found", message: "Request not found." };
  const row = readRequestRow_(sheet, rowNumber);
  const record = {
    id: String(row[0] || ""),
    name: String(row[3] || ""),
    version: String(row[8] || ""),
    requestStatus: String(row[9] || "")
  };

  if (record.requestStatus === "Pending") {
    return { ok: false, status: "pending", message: "This request is still pending review.", record: { id: record.id, version: record.version, requestStatus: record.requestStatus } };
  }

  if (kind === "approved") {
    if (record.requestStatus === "Rejected") {
      return { ok: false, status: "rejected", message: "This request was not approved.", record };
    }
    if (record.requestStatus !== "Approved") {
      return { ok: false, status: "invalid_status", message: "This request is not approved for download.", record: { id: record.id, version: record.version, requestStatus: record.requestStatus } };
    }
    const expected = String(row[15] || ""); // Requester Access Token Hash
    if (!expected || sha256(token) !== expected) {
      return { ok: false, status: "invalid_token", message: "Invalid or expired access link." };
    }
    return { ok: true, status: "approved", record };
  }

  if (kind === "rejected") {
    if (record.requestStatus === "Approved") {
      // Do not leak approval page via rejected token; treat as invalid for this page.
      return { ok: false, status: "invalid_token", message: "Invalid or expired request link." };
    }
    if (record.requestStatus !== "Rejected") {
      return { ok: false, status: "invalid_status", message: "This request is not in rejected status.", record: { id: record.id, version: record.version, requestStatus: record.requestStatus } };
    }
    const expected = String(row[16] || ""); // Rejection Page Token Hash
    if (!expected || sha256(token) !== expected) {
      return { ok: false, status: "invalid_token", message: "Invalid or expired request link." };
    }
    return { ok: true, status: "rejected", record };
  }

  return { ok: false, status: "invalid", message: "Invalid request." };
}

function handleDownloadRedirect_(id, token) {
  if (!id || !token) {
    return htmlPage("Download Access", "Invalid or incomplete download link.");
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sheet = getRequestSheet();
    const rowNumber = findRequestRow(sheet, id);
    if (!rowNumber) return htmlPage("Download Access", "Request not found.");
    const row = readRequestRow_(sheet, rowNumber);
    const status = String(row[9] || "");
    const version = String(row[8] || "");
    const name = String(row[3] || "");

    if (status === "Pending") return htmlPage("Download Access", "This request is still pending review. Download access is not available yet.");
    if (status === "Rejected") return htmlPage("Download Access", "This request was not approved. Download access is unavailable.");
    if (status !== "Approved") return htmlPage("Download Access", "Download access is unavailable for this request.");

    const expected = String(row[15] || "");
    if (!expected || sha256(token) !== expected) {
      return htmlPage("Download Access", "Invalid or expired access link.");
    }

    const driveUrl = getDriveUrl(version);
    if (!driveUrl) {
      return htmlPage("Download Access", "The download package for this approved version is not configured. Please contact the administrator.");
    }

    // Server-side validated redirect. The Drive URL is not exposed in frontend source/config.
    const safeUrl = escapeHtml(driveUrl);
    const safeName = escapeHtml(name || "Requester");
    const safeVersion = escapeHtml(version);
    return HtmlService.createHtmlOutput(
      `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Redirecting to Download</title></head>
      <body style="font-family:Arial,sans-serif;padding:32px;max-width:640px;margin:40px auto;color:#222">
        <h2 style="margin-top:0">Download Access Approved</h2>
        <p>Dear ${safeName}, your authorised download is being prepared.</p>
        <p><b>Theme Version:</b> ${safeVersion}</p>
        <p><a href="${safeUrl}" rel="noopener" style="display:inline-block;background:#16834a;color:#fff;padding:12px 18px;border-radius:6px;text-decoration:none">Continue to Download</a></p>
        <p style="color:#666;font-size:13px">If you are not redirected automatically, use the button above.</p>
        <script>setTimeout(function(){ window.location.replace(${JSON.stringify(driveUrl)}); }, 300);</script>
      </body></html>`
    ).setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  } finally {
    lock.releaseLock();
  }
}

/* ---------- SHEET HELPERS ---------- */

function getRequestSheet() {
  const settings = getSettings();

  if (!settings.spreadsheetId) {
    throw new Error("SPREADSHEET_ID is not configured.");
  }

  const ss = SpreadsheetApp.openById(settings.spreadsheetId);
  const sheet = ss.getSheetByName(CONFIG.SHEET_NAME);

  if (!sheet) {
    throw new Error("Download Requests sheet does not exist.");
  }

  return sheet;
}

function findRequestRow(sheet, id) {
  const lastRow = sheet.getLastRow();

  if (lastRow < 2) return null;

  const ids = sheet.getRange(2, 1, lastRow - 1, 1).getDisplayValues();

  for (let i = 0; i < ids.length; i++) {
    if (ids[i][0] === id) return i + 2;
  }

  return null;
}

/* ---------- SECURITY / TEXT HELPERS ---------- */

function newToken() {
  // Multiple UUIDs provide a long, unguessable action token.
  return Utilities.getUuid() + Utilities.getUuid() + Utilities.getUuid();
}

function sha256(value) {
  const bytes = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    String(value),
    Utilities.Charset.UTF_8
  );

  return bytes.map(b => ("0" + (b & 255).toString(16)).slice(-2)).join("");
}

function cleanText(value, maxLength) {
  return String(value || "").trim().slice(0, maxLength);
}

function cleanEmail(value) {
  return String(value || "").trim().toLowerCase().slice(0, 254);
}
  
function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function wantsJson_(p) {
  return String((p && p.response) || "").toLowerCase() === "json";
}

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function submitResponse_(p, ok, status, message, title) {
  var nonce = String((p && p.nonce) || "");
  if (wantsJson_(p)) {
    return jsonResponse_({ source: "fot-download-request", ok: !!ok, status: String(status || ""), nonce: nonce, message: String(message || "") });
  }
  return htmlPage(title || "FOT Engineering", message, { ok: !!ok, nonce: nonce, status: String(status || "") });
}

function htmlPage(title, message, opts) {
  const payload = {
    source: "fot-download-request",
    ok: !!(opts && opts.ok),
    status: String((opts && opts.status) || ""),
    nonce: String((opts && opts.nonce) || ""),
    message: String(message || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim()
  };
  const hasPostMessage = !!(opts && Object.prototype.hasOwnProperty.call(opts, "ok") && opts.nonce);
  const script = hasPostMessage
    ? `<script>
        (function () {
          var payload = ${JSON.stringify(payload)};
          try { window.parent.postMessage(payload, "*"); } catch (e) {}
          try { if (window.opener) { window.opener.postMessage(payload, "*"); } } catch (e) {}
        })();
      </script>`
    : "";

  return HtmlService.createHtmlOutput(`
    <!DOCTYPE html>
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>${escapeHtml(title)}</title>
      </head>
      <body style="font-family:Arial,sans-serif;padding:35px;max-width:650px;margin:40px auto;color:#222">
        <h2>${escapeHtml(title)}</h2>
        <div>${message}</div>
        ${script}
      </body>
    </html>
  `).setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}


function testSpreadsheetConnection() {
  try {
    const id = PropertiesService
      .getScriptProperties()
      .getProperty("SPREADSHEET_ID");

    if (!id) {
      throw new Error("SPREADSHEET_ID is missing");
    }

    const ss = SpreadsheetApp.openById(id);

    const sheet = ss.getSheetByName("Download Requests");

    if (!sheet) {
      throw new Error("Download Requests sheet not found");
    }

    console.log("SUCCESS: " + ss.getName());

  } catch (error) {
    console.error("ERROR NAME: " + error.name);
    console.error("ERROR MESSAGE: " + error.message);
    console.error("STACK: " + error.stack);
    throw error;
  }
}
