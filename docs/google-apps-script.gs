/**
 * 黃弘林 線上預約｜Google 行事曆 + Email 通知 + 試算表備份
 *
 * 預約系統收到新預約後會呼叫這支程式，它會：
 *   1. 在你的 Google 行事曆建立行程
 *   2. 寄一封通知信到你的信箱
 *   3. 在試算表留一筆備份紀錄
 *
 * 安裝步驟見對話說明。
 */

// 收到預約時要通知的信箱
const NOTIFY_EMAIL = '0215only@gmail.com';

// 行程要建立在哪個行事曆。'default' = 你的主行事曆
const CALENDAR_ID = 'default';

// 要寫入的試算表 ID（網址中 /d/ 與 /edit 之間那一段）
const SPREADSHEET_ID = '1IQuZeiCIHrA2QXcTeqEUBKVTskQVBTEjyCFMQdyZkyo';

// 只有帶對通行碼的請求才會被處理，避免被亂呼叫
const SHARED_SECRET = 'REPLACE_ME';

const HEADERS = [
  '收到時間', '狀態', '姓名', '電話', 'Email',
  '預約時段', '見面方式', '諮詢需求', '預計時程', '需求說明'
];

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);

    if (SHARED_SECRET !== 'REPLACE_ME' && data.secret !== SHARED_SECRET) {
      return json({ ok: false, error: 'unauthorized' });
    }

    const result = { calendar: false, mail: false, sheet: false };

    try { createCalendarEvent(data); result.calendar = true; } catch (err) { log('calendar', err); }
    try { sendNotification(data);   result.mail = true;     } catch (err) { log('mail', err); }
    try { appendToSheet(data);      result.sheet = true;    } catch (err) { log('sheet', err); }

    return json({ ok: true, result });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  }
}

/** 讓你可以在 Apps Script 編輯器直接按「執行」測試設定是否正確 */
function testSetup() {
  const sample = {
    name: '測試客戶',
    phone: '0912345678',
    email: 'test@example.com',
    slotStart: new Date(Date.now() + 86400000).toISOString(),
    slotEnd: new Date(Date.now() + 86400000 + 3600000).toISOString(),
    slotLabel: '（測試）明天這個時間',
    meet: '電話聯繫',
    intents: '買房',
    urgency: '這個月內',
    message: '這是測試資料，可以直接刪除。'
  };
  createCalendarEvent(sample);
  sendNotification(sample);
  appendToSheet(sample);
  Logger.log('測試完成：請檢查行事曆、信箱與試算表。');
}

function createCalendarEvent(data) {
  const calendar = CALENDAR_ID === 'default'
    ? CalendarApp.getDefaultCalendar()
    : CalendarApp.getCalendarById(CALENDAR_ID);

  const start = new Date(data.slotStart);
  const end = data.slotEnd ? new Date(data.slotEnd) : new Date(start.getTime() + 3600000);

  const description = [
    '姓名：' + (data.name || ''),
    '電話：' + (data.phone || ''),
    data.email ? 'Email：' + data.email : '',
    '見面方式：' + (data.meet || ''),
    '諮詢需求：' + (data.intents || ''),
    data.urgency ? '預計時程：' + data.urgency : '',
    '',
    data.message ? '需求說明：\n' + data.message : ''
  ].filter(String).join('\n');

  const event = calendar.createEvent(
    '【預約】' + (data.name || '客戶') + '　' + (data.intents || ''),
    start,
    end,
    { description: description, location: data.location || '' }
  );

  // 見面前 1 小時提醒
  event.addPopupReminder(60);
}

function sendNotification(data) {
  const lines = [
    '你的網站收到一筆新預約：',
    '',
    '姓名：' + (data.name || ''),
    '電話：' + (data.phone || '')
  ];
  if (data.email) lines.push('Email：' + data.email);
  lines.push(
    '預約時段：' + (data.slotLabel || data.slotStart || ''),
    '見面方式：' + (data.meet || ''),
    '諮詢需求：' + (data.intents || '')
  );
  if (data.urgency) lines.push('預計時程：' + data.urgency);
  if (data.message) lines.push('', '需求說明：', data.message);
  lines.push('', '——', '行程已自動加入你的 Google 行事曆。');

  MailApp.sendEmail({
    to: NOTIFY_EMAIL,
    subject: '【網站預約】' + (data.name || '新客戶') + '　' + (data.slotLabel || ''),
    body: lines.join('\n')
  });
}

function appendToSheet(data) {
  // 明確指定試算表，這樣獨立專案也能寫入
  const book = SPREADSHEET_ID
    ? SpreadsheetApp.openById(SPREADSHEET_ID)
    : SpreadsheetApp.getActiveSpreadsheet();
  if (!book) throw new Error('找不到試算表，請確認 SPREADSHEET_ID 是否正確');

  let sheet = book.getSheetByName('預約紀錄');
  if (!sheet) sheet = book.insertSheet('預約紀錄');

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    const head = sheet.getRange(1, 1, 1, HEADERS.length);
    head.setFontWeight('bold').setBackground('#E00000').setFontColor('#FFFFFF');
    sheet.setFrozenRows(1);
    sheet.setColumnWidth(1, 150);
    sheet.setColumnWidth(6, 200);
    sheet.setColumnWidth(10, 300);
    const rule = SpreadsheetApp.newDataValidation()
      .requireValueInList(['待處理', '已聯絡', '已成交', '已取消'], true)
      .build();
    sheet.getRange(2, 2, 1000, 1).setDataValidation(rule);
  }

  sheet.appendRow([
    new Date(), '待處理',
    data.name || '', data.phone || '', data.email || '',
    data.slotLabel || '', data.meet || '', data.intents || '',
    data.urgency || '', data.message || ''
  ]);
}

function log(tag, err) {
  Logger.log('[' + tag + '] ' + err);
}

function json(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
