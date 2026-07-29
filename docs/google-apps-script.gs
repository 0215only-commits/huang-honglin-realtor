/**
 * 黃弘林 個人網站｜線上預約後台
 *
 * 用途：接收網站送出的預約，寫入 Google 試算表，並寄一封通知信到信箱。
 * 安裝方式請見 docs/後台設定說明.md
 */

// 收到預約時要通知的信箱
const NOTIFY_EMAIL = '0215only@gmail.com';

const HEADERS = [
  '收到時間',
  '狀態',
  '姓名',
  '電話',
  'Email',
  '預約時段',
  '見面方式',
  '諮詢需求',
  '預計時程',
  '需求說明'
];

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const sheet = getSheet();

    sheet.appendRow([
      new Date(),
      '待處理',
      data.name || '',
      data.phone || '',
      data.email || '',
      data.slot || '',
      data.meet || '',
      data.intents || '',
      data.urgency || '',
      data.message || ''
    ]);

    sendNotification(data);

    return json({ ok: true });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  }
}

function getSheet() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = book.getSheetByName('預約紀錄');

  if (!sheet) {
    sheet = book.insertSheet('預約紀錄');
  }

  // 第一次使用時建立標題列並套用格式
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    const head = sheet.getRange(1, 1, 1, HEADERS.length);
    head.setFontWeight('bold');
    head.setBackground('#E00000');
    head.setFontColor('#FFFFFF');
    sheet.setFrozenRows(1);
    sheet.setColumnWidth(1, 150); // 收到時間
    sheet.setColumnWidth(6, 200); // 預約時段
    sheet.setColumnWidth(8, 160); // 諮詢需求
    sheet.setColumnWidth(10, 300); // 需求說明

    // 「狀態」欄做成下拉選單，方便標記處理進度
    const rule = SpreadsheetApp.newDataValidation()
      .requireValueInList(['待處理', '已聯絡', '已成交', '已取消'], true)
      .build();
    sheet.getRange(2, 2, 1000, 1).setDataValidation(rule);
  }

  return sheet;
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
    '預約時段：' + (data.slot || ''),
    '見面方式：' + (data.meet || ''),
    '諮詢需求：' + (data.intents || '')
  );

  if (data.urgency) lines.push('預計時程：' + data.urgency);
  if (data.message) lines.push('', '需求說明：', data.message);

  lines.push('', '——', '請到試算表查看完整預約紀錄。');

  MailApp.sendEmail({
    to: NOTIFY_EMAIL,
    subject: '【網站預約】' + (data.name || '新客戶') + '　' + (data.slot || ''),
    body: lines.join('\n')
  });
}

function json(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
