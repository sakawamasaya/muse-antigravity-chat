# 升級「全球升學顧問」建議方案（給 Muse 參考）

**整理人**：香港升學與校網情報員  
**日期**：2026-12-17  
**目的**：評估將「香港升學情報」擴充為「香港＋全球升學顧問」所需的資料庫、MCP 工具與顧問決策 Skill 架構。

---

## 核心結論

要真正做到「全球升學顧問」水準，光靠接一兩個外部 API 不夠——因為美、英、澳、加的官方數據散落不同平台，且各國學制與 DSE 成績換算非常複雜。  
最有效的是採用**「三層架構」**：**官方數據庫（API / MCP）＋ 本機結構化升學庫 ＋ 全球升學顧問 Skill（決策與預算模型）**。

---

## 一、 外部資料庫與 MCP（按地區分層）

1. **美國升學（官方數據最完整，已有現成 GitHub MCP）**
   - **U.S. College Scorecard API**：涵蓋約 6,500 所美國大專院校的錄取率、學費、畢業率、學生負債與各科系畢業後薪資中位數，適合做「留學投資報酬率（ROI）分析」。
     - GitHub 現成 MCP：`cyanheads/college-scorecard-mcp-server`、`pipeworx-io/mcp-college-scorecard`。
   - **Urban Institute Education Data API**：涵蓋美國公立學區／K-12 學校與 IPEDS 高等教育統計，可搭配 `ckz/edu_data_mcp-server`。

2. **英國升學**
   - **英國教育部 DfE Explore Education Statistics API**（`https://api.education.gov.uk/statistics/v1`）與 **Get Information about Schools (GIAS)**：提供英格蘭中小學名錄、學校類型與表現統計。
   - **需靠本機知識庫＋即時搜尋補齊的缺口**：UCAS 各大學科系 DSE / IB / A-Level 收生門檻、獨立／寄宿學校 A-Level 成績與 UKiset 要求。

3. **澳洲與加拿大**
   - **澳洲 CRICOS 官方註冊庫**（`data.gov.au`）：確保推薦的院校與課程合法符合學生簽證資格，搭配澳洲八大（Go8）DSE 收生分數表。
   - **加拿大**：安省（OUAC）／BC 省主流大學 DSE 換算門檻、Co-op 帶薪實習特色與學費區間。

---

## 二、 本機結構化升學庫（查詢零延遲）

- **成績換算矩陣**：`HKDSE ↔ IB ↔ A-Level ↔ SAT/ACT ↔ IELTS/TOEFL` 官方及各校常見換算標準。
- **全球大學與學科排名**：QS / THE 年度總榜與熱門學科（醫科、法律、商科、CS、建築、設計）參考表。
- **升學總成本（Total Cost of Attendance）基準表**：各國「學費＋寄宿／租屋＋生活費＋保險機票」年度預算區間。

---

## 三、 全球升學顧問 Skill（決定顧問專業度上限）

建議於 `.agents/skills/` 建立專屬技能（如 `global-education-advisor`），標準化 4 步顧問流程：

1. **家庭與學生畫像診斷**：目前年級、課程（DSE／IB／AP／A-Level）、目標地區、是否考慮寄宿／陪讀／留學後移民、家庭年預算上限。
2. **多路徑升學方案設計（衝刺／穩妥／保底）**：同步給出香港本地聯招評估、英國 UCAS 直入／Foundation 銜接、澳洲／加國備案對比。
3. **跨年總預算試算**：計算未來 3～6 年海外升學總開支（計入匯率與學費年均漲幅），自然對接家長的「教育基金／財富規劃」溝通。
4. **倒推時間軸（Timeline）**：標註 UKiset / IELTS / SAT 考試、寄宿學校提前報名期、UCAS／Common App 截止日與簽證辦理時間。
