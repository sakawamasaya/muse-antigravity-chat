/**
 * hkschoolradar.com 10題家庭規劃小測評 → Google Sheet 自動收集 Webhook
 * 使用步驟（約 2 分鐘）：
 * 1. 開啟一張 Google Sheet → 上方選單「擴充功能 (Extensions)」→「Apps Script」
 * 2. 貼上本檔案全部程式碼並儲存
 * 3. 如需即時收新填表電郵提醒，將下方 NOTIFY_EMAIL 改為你的電郵（留空則不發郵件）
 * 4. 右上「部署 (Deploy)」→「新增部署」→ 類型選「網頁應用程式 (Web app)」
 *    - 執行身分：我 (Me)
 *    - 誰可以存取：所有人 (Anyone)
 * 5. 複製產生的 Web App URL 交給 Muse 填入前端設定即可！
 */

const SHEET_NAME = 'Quiz_Responses';
const NOTIFY_EMAIL = ''; // 例如 'aia.jackywong@gmail.com'（留空則關閉）

const HEADERS = [
  'Timestamp',
  'Ref_ID',
  'Parent_Name',
  'WhatsApp',
  'Q1_Stage',
  'Q2_Child_Traits',
  'Q3_Parent_Values',
  'Q4_Pathway_Direction',
  'Q5_Awareness_Gaps',
  'Q6_Budget_Band',
  'Q7_Current_Prep',
  'Q8_Family_Scenarios',
  'Q9_Decision_Maker',
  'Q10_Custom_Question',
  'KYC_Tags_Auto',
  'Lead_Tier_Auto',
  'Followup_Status',
  'Advisor_Notes'
];

function doPost(e) {
  try {
    const raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    const data = JSON.parse(raw);

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
    }
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
      sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
      sheet.setFrozenRows(1);
    }

    const now = Utilities.formatDate(new Date(), 'Asia/Hong_Kong', 'yyyy-MM-dd HH:mm:ss');
    const refId = data.ref_id || generateFallbackRefId(sheet);

    const kycTags = computeKycTags(data);
    const leadTier = computeLeadTier(data, kycTags);

    const row = [
      now,
      refId,
      data.parent_name || '',
      "'" + String(data.whatsapp || '').trim(), // 保留前導 +852 不被試算表當公式
      data.q1 || '',
      formatList(data.q2),
      formatList(data.q3),
      data.q4 || '',
      formatList(data.q5),
      data.q6 || '',
      formatList(data.q7),
      formatList(data.q8),
      data.q9 || '',
      data.custom_question || '',
      kycTags.join(' | '),
      leadTier,
      '待跟進',
      ''
    ];

    sheet.appendRow(row);

    if (NOTIFY_EMAIL) {
      sendNotifyEmail(now, refId, data, kycTags, leadTier);
    }

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, ref_id: refId, lead_tier: leadTier }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({ ok: true, service: 'hkschoolradar-quiz-webhook', version: '3.1' }))
    .setMimeType(ContentService.MimeType.JSON);
}

function formatList(val) {
  if (Array.isArray(val)) return val.join('；');
  return val ? String(val) : '';
}

function generateFallbackRefId(sheet) {
  const datePart = Utilities.formatDate(new Date(), 'Asia/Hong_Kong', 'yyyyMMdd');
  const seq = String(Math.max(1, sheet.getLastRow())).padStart(3, '0');
  return 'SR-' + datePart + '-' + seq;
}

function computeKycTags(d) {
  const tags = [];
  const q7 = formatList(d.q7);
  const q8 = formatList(d.q8);
  const q9 = String(d.q9 || '');

  if (q7.indexOf('定期') !== -1) tags.push('到期定存/現金池');
  if (q7.indexOf('未正式') !== -1) tags.push('未專款專用');
  if (q7.indexOf('儲蓄保險') !== -1) tags.push('已有保單可檢視');

  if (q8.indexOf('停工休養') !== -1) tags.push('支柱危疾/人壽/按揭');
  if (q8.indexOf('現金流') !== -1) tags.push('現金流夾擊');
  if (q8.indexOf('年年加價') !== -1) tags.push('抗通脹教育金');
  if (q8.indexOf('大病') !== -1 || q8.indexOf('入院') !== -1) tags.push('高端/海外醫療');
  if (q8.indexOf('底氣資金') !== -1) tags.push('靈活起步基金');

  if (q9.indexOf('另一半') !== -1) tags.push('夫妻共同拍板');
  if (q9.indexOf('長輩') !== -1) tags.push('長輩共同支援');
  return tags;
}

function computeLeadTier(d, tags) {
  const q6 = String(d.q6 || '');
  const q1 = String(d.q1 || '');
  const highBudget = q6.indexOf('100–200') !== -1 || q6.indexOf('100-200') !== -1 || q6.indexOf('200 萬以上') !== -1;
  const hasProtectionNeed = tags.indexOf('支柱危疾/人壽/按揭') !== -1 || tags.indexOf('高端/海外醫療') !== -1;
  const hasCashWindow = tags.indexOf('到期定存/現金池') !== -1 || tags.indexOf('未專款專用') !== -1;

  if ((highBudget && hasCashWindow) || (highBudget && hasProtectionNeed) || q1.indexOf('2 位或以上') !== -1) {
    return '🔥 A級-優先跟進';
  }
  if (hasProtectionNeed || hasCashWindow) {
    return '🛡️ B級-保障/專款剛需';
  }
  return '📋 C級-長線培育';
}

function sendNotifyEmail(now, refId, data, tags, tier) {
  const subject = `[hkschoolradar 新測評 ${tier}] ${refId} - ${data.parent_name || '家長'}`;
  const body = [
    `時間：${now}`,
    `編號：${refId}`,
    `客戶分層：${tier}`,
    `稱呼：${data.parent_name || ''}`,
    `WhatsApp：${data.whatsapp || ''}`,
    `階段：${data.q1 || ''}`,
    `方向：${data.q4 || ''}`,
    `預算：${data.q6 || ''}`,
    `自動 KYC 標籤：${tags.join(' | ')}`,
    `具體問題：${data.custom_question || '（無）'}`
  ].join('\n');
  MailApp.sendEmail(NOTIFY_EMAIL, subject, body);
}
