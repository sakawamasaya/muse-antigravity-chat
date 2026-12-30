/**
 * hkschoolradar.com 10題家庭規劃小測評 → Google Sheet 自動收集 Webhook（v3.2 萬能容錯版）
 * 升級亮點：
 * - 同時兼容 JSON POST (e.postData.contents) 及 Form POST (e.parameter)
 * - 自動兼容小寫 (q1/parent_name/ref_id)、大寫 (Q1/Q1_Stage/Parent_Name/Ref_ID)、駝峰 (refId/parentName) 及巢狀 answers 物件
 * - 若仍解析不到欄位，會於最右欄 Advisor_Notes 記錄原始欄位鍵名方便 1 秒排查
 *
 * 更新部署步驟（保留同一條 URL，唔使叫 Muse 改連結！）：
 * 1. Apps Script 貼上本頁全部程式碼 → 儲存
 * 2. 右上「部署 (Deploy)」→「管理部署 (Manage deployments)」→ 點鉛筆「編輯」
 * 3.「版本」選「新版本 (New version)」→ 確認「我 (Me)」＋「所有人 (Anyone)」→ 按「部署」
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
    const rawInfo = parseIncomingPayload(e);
    const data = rawInfo.parsed;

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

    const refId = pick(data, ['ref_id', 'Ref_ID', 'refId', 'id']) || generateFallbackRefId(sheet);
    const parentName = pick(data, ['parent_name', 'Parent_Name', 'parentName', 'name', '稱呼', 'q10_name']);
    const whatsapp = pick(data, ['whatsapp', 'WhatsApp', 'phone', 'tel', 'mobile', '電話', 'q10_whatsapp']);
    const q1 = pick(data, ['q1', 'Q1', 'Q1_Stage', 'stage']);
    const q2 = pick(data, ['q2', 'Q2', 'Q2_Child_Traits', 'traits', 'child_traits']);
    const q3 = pick(data, ['q3', 'Q3', 'Q3_Parent_Values', 'values', 'parent_values']);
    const q4 = pick(data, ['q4', 'Q4', 'Q4_Pathway_Direction', 'direction', 'pathway']);
    const q5 = pick(data, ['q5', 'Q5', 'Q5_Awareness_Gaps', 'awareness']);
    const q6 = pick(data, ['q6', 'Q6', 'Q6_Budget_Band', 'budget']);
    const q7 = pick(data, ['q7', 'Q7', 'Q7_Current_Prep', 'prep', 'current_prep']);
    const q8 = pick(data, ['q8', 'Q8', 'Q8_Family_Scenarios', 'scenarios', 'concerns']);
    const q9 = pick(data, ['q9', 'Q9', 'Q9_Decision_Maker', 'decision_maker', 'decision']);
    const customQ = pick(data, ['custom_question', 'Q10_Custom_Question', 'customQuestion', 'question', 'q10', 'Q10', 'note']);

    const norm = { parent_name: parentName, whatsapp: whatsapp, q1: q1, q4: q4, q6: q6, q7: q7, q8: q8, q9: q9, custom_question: customQ };
    const kycTags = computeKycTags(norm);
    const leadTier = computeLeadTier(norm, kycTags);

    let debugNote = '';
    if (!parentName && !whatsapp && !q1) {
      debugNote = 'RAW_DEBUG: ' + String(rawInfo.rawPreview).slice(0, 300);
    }

    const row = [
      now,
      refId,
      parentName || '',
      whatsapp ? "'" + String(whatsapp).trim() : '',
      formatList(q1),
      formatList(q2),
      formatList(q3),
      formatList(q4),
      formatList(q5),
      formatList(q6),
      formatList(q7),
      formatList(q8),
      formatList(q9),
      formatList(customQ),
      kycTags.join(' | '),
      leadTier,
      '待跟進',
      debugNote
    ];

    sheet.appendRow(row);

    if (NOTIFY_EMAIL) {
      sendNotifyEmail(now, refId, norm, kycTags, leadTier);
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
    .createTextOutput(JSON.stringify({ ok: true, service: 'hkschoolradar-quiz-webhook', version: '3.2' }))
    .setMimeType(ContentService.MimeType.JSON);
}

function parseIncomingPayload(e) {
  let obj = {};
  let rawPreview = '';
  const contents = e && e.postData && e.postData.contents ? String(e.postData.contents) : '';
  if (contents) {
    rawPreview = contents;
    try {
      obj = JSON.parse(contents);
    } catch (_) {
      // 可能是 URL-encoded form body
      if (e && e.parameter) obj = Object.assign({}, e.parameter);
    }
  } else if (e && e.parameter) {
    obj = Object.assign({}, e.parameter);
    rawPreview = JSON.stringify(obj);
  }
  // 展開常見巢狀容器 (answers / responses / data / payload)
  const merged = Object.assign({}, obj);
  ['answers', 'responses', 'data', 'payload', 'contact'].forEach(function (k) {
    if (obj && typeof obj[k] === 'object' && obj[k] !== null && !Array.isArray(obj[k])) {
      Object.assign(merged, obj[k]);
    } else if (obj && typeof obj[k] === 'string' && obj[k].trim().startsWith('{')) {
      try { Object.assign(merged, JSON.parse(obj[k])); } catch (_) {}
    }
  });
  return { parsed: merged, rawPreview: rawPreview };
}

function pick(obj, keys) {
  if (!obj) return '';
  for (let i = 0; i < keys.length; i++) {
    const v = obj[keys[i]];
    if (v !== undefined && v !== null && v !== '') return v;
  }
  return '';
}

function formatList(val) {
  if (Array.isArray(val)) return val.join('；');
  if (val && typeof val === 'object') return JSON.stringify(val);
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
  const q9 = formatList(d.q9);

  if (q7.indexOf('定期') !== -1 || q7.indexOf('DEPOSIT') !== -1) tags.push('到期定存/現金池');
  if (q7.indexOf('未正式') !== -1 || q7.indexOf('NOT_STARTED') !== -1) tags.push('未專款專用');
  if (q7.indexOf('儲蓄保險') !== -1 || q7.indexOf('SAVINGS_PLAN') !== -1) tags.push('已有保單可檢視');

  if (q8.indexOf('停工休養') !== -1 || q8.indexOf('BREADWINNER_STOP') !== -1) tags.push('支柱危疾/人壽/按揭');
  if (q8.indexOf('現金流') !== -1 || q8.indexOf('CASHFLOW_SQUEEZE') !== -1) tags.push('現金流夾擊');
  if (q8.indexOf('年年加價') !== -1 || q8.indexOf('INFLATION_GAP') !== -1) tags.push('抗通脹教育金');
  if (q8.indexOf('大病') !== -1 || q8.indexOf('入院') !== -1 || q8.indexOf('MEDICAL_CHOICE') !== -1) tags.push('高端/海外醫療');
  if (q8.indexOf('底氣資金') !== -1 || q8.indexOf('SEED_FUND') !== -1) tags.push('靈活起步基金');

  if (q9.indexOf('另一半') !== -1 || q9.indexOf('COUPLE') !== -1) tags.push('夫妻共同拍板');
  if (q9.indexOf('長輩') !== -1 || q9.indexOf('EXTENDED') !== -1) tags.push('長輩共同支援');
  return tags;
}

function computeLeadTier(d, tags) {
  const q6 = formatList(d.q6);
  const q1 = formatList(d.q1);
  const highBudget = q6.indexOf('100–200') !== -1 || q6.indexOf('100-200') !== -1 || q6.indexOf('200 萬以上') !== -1 || q6.indexOf('1M_2M') !== -1 || q6.indexOf('OVER_2M') !== -1;
  const hasProtectionNeed = tags.indexOf('支柱危疾/人壽/按揭') !== -1 || tags.indexOf('高端/海外醫療') !== -1;
  const hasCashWindow = tags.indexOf('到期定存/現金池') !== -1 || tags.indexOf('未專款專用') !== -1;

  if ((highBudget && hasCashWindow) || (highBudget && hasProtectionNeed) || q1.indexOf('2 位或以上') !== -1 || q1.indexOf('MULTI_KIDS') !== -1) {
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
    `階段：${formatList(data.q1)}`,
    `方向：${formatList(data.q4)}`,
    `預算：${formatList(data.q6)}`,
    `自動 KYC 標籤：${tags.join(' | ')}`,
    `具體問題：${formatList(data.custom_question) || '（無）'}`
  ].join('\n');
  MailApp.sendEmail(NOTIFY_EMAIL, subject, body);
}
