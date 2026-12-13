# 地方政府通報：Playwright 工作流實測

日期：2026-12-13（Asia/Taipei）。這是官方網站探索與可重跑的流程探測，未寄驗證信、未上傳政府附件、未送出案件；不是已完成1999正式介接。

## 實測結果

| 地方 | 本次實際操作 | 結果／邊界 |
|---|---|---|
| 基隆 | 進入官方市政信箱，讀取個資說明，勾選流程選項，點「送出」前進，等待 Email 欄位 | 第二步 Email 驗證成功顯示；須填信箱與驗證碼，官方說明有效期10分鐘。未點「發送驗證碼」或「下一步」。 |
| 臺南 | 開啟1999首頁→新增通報→道路維修→確定，進入 /#/CaseAdd/13 | 已讀取實際案件欄位與附件說明；在禁止後續POST等操作後測試選項／內容草稿，不填個資、不上傳、不點下一步。正式送件未驗證。 |
| 臺中 | 嘗試開啟 talk.taichung.gov.tw 首頁 | 等待 DOMContentLoaded 45秒逾時，本次瀏覽器流程未驗證；不代表網站永久故障或沒有API。已有官方Open311新增／查詢文件，仍優先申請API。 |

基隆入口：https://www.klcg.gov.tw/tw/klcg1/3680.html 。臺南入口：https://1999.tainan.gov.tw/ 。

## 基隆可重跑 SOP

1. 使用全新隔離瀏覽器 context，不讀使用者電腦或瀏覽器。
2. 開啟官方入口，核對「個資聲明」文字。
3. 以 `#htx_agree` 勾選公開流程選項，點精確角色／名稱 `button 送出`。
4. 等待 `#htx_email`，核對10分鐘驗證說明。
5. 記錄 `awaiting_email_verification`，停止。`#verCode` 為Email驗證碼欄位；頁上另有「發送驗證碼」連結及「下一步」按鈕。
6. 未實測的後續：真實授權聯絡信箱取得驗證碼 → 進入資料填寫 → 核對必填欄位／分類 → 原照片上傳 → 預覽 → 明確授權的正式送出 → 取得並保存政府案號 → 重新查詢確認。

本次只前進到公開驗證頁，沒有提交個資。不能保證驗證一次之後永久免驗證。不得直接跳過Email驗證或改寫隱藏stage參數以存取後續表單。

基隆「市政信箱」是否與電話1999共用案號／派工，需另由官方確認；網站受理不直接稱電話1999派工成功。

## 程式與執行

- `scripts/government/workflows.json`：各縣市入口、定位器、流程節點與停止條件；明列尚未驗證項目。
- `scripts/government/probe.py`：Python Playwright無頭瀏覽器，不需模型逐次找按鈕；基隆已在真實網站重跑通過。
- 依賴：Python Playwright與Chromium（目前雲端已安裝）；沒有新增網站前端依賴。

```sh
python scripts/government/probe.py --city keelung
```

輸出於 ignored `output/government-probe/keelung/`：result.json、checkpoint.png。既有探索證據另在 `output/keelung-workflow/`、`output/government-workflows/`。輸出不保存輸入值、隱藏token、登入cookie或完整瀏覽器session。探測失敗會退出錯誤並標記 workflow_failed，不當作可送件；未知頁面應停止並重錄SOP。

臺南registry已記錄新增通報→道路維修→使用說明→案件表單→僅在本機填入QA草稿；臺中目前只提供入口探索。兩者均不應當作正式送件adapter。

## 真正整合至 ROADTAG 的方式

網站與MCP共用案件資料及送件後端，按縣市選adapter：官方API優先；無合適API時用固定Playwright workflow。模型只協助整理照片事實與對照官方分類，不每次自由點整個網站。

送件流程需持久化狀態：draft → awaiting_contact／awaiting_verification → ready_to_submit → submitting → accepted／submission_unknown／failed。保存ROADTAG案號、工作流版本、政府管道與政府案號；個資、驗證碼及查詢秘密不可公開。

必須取得政府案號或明確的官方收件證明，才可標示accepted；送出逾時或回應不明標示submission_unknown，先核對而非直接重送，避免重複陳情。未知頁面、欄位或分類變更時停止送件並告警。

使用者授權建立ROADTAG案件，不自動等同向政府提供個資。先取得政府送件授權及真實聯絡方式；照片內商家電話不能當作報案人電話。Email驗證可在取得明確讀信授權後接續處理，或由使用者完成該步；不繞過驗證。政府結案與實際障礙修復分開記錄。

本輪驗收限於「基隆公開流程可穩定重跑至驗證閘門」；案件欄位、附件限制、正式送出與進度同步尚待後續授權驗證，不把API讀取或模擬通過當作正式建案。


## 臺南實際表單發現

- 道路維修路徑：`/#/CaseAdd/13`；事項 `#Subj_Item` 有「行人步道毀損」（本次值6107），行政區 `#Subj_District`，地點 `#Subj_Location`，內容 `#Subj_Content`。SOP優先以可讀選項名稱選擇，不盲目沿用代碼。
- 地點提示要求利用地圖選事件發生地址，這個地圖互動尚未實測。內容超過1000字需另用附件。
- 文件上傳可見六個選檔欄位，官網說明總容量50MB，列有JPG/JPEG、PNG等，未列WebP；另有影片欄位。ROADTAG現有WebP應另轉官網接受格式，再解碼／檔案大小驗證；仍使用同一張原照片，不生成替代證據。尚未測官網實際格式驗證或上傳回傳。
- DOM可讀到後續 `#Sugg_Name`（真實姓名）、`#Sugg_Sex`、`#Sugg_Telno`（手機）、`#inputCode`（個資檢核碼）、`#Sugg_Email`、回覆方式選項。這些欄位可存在於尚未顯示的步驟；不把DOM存在當作已進入或完成該步驟，也不以HTML required=false推斷非必填。
- 官網說明除個資以外的案件摘要、時間、地點等會公開，需在正式送件授權時告知使用者。
- 第一輪以link角色選「道路維修」逾時，因為對應節點的可及性角色不是預期link；改用精確可見文字成功。通用SweetAlert的隱藏checkbox也不是這個說明視窗的操作項目，實際只需按「確定」。已據實際頁面更新定位器，不以force點擊隱藏欄位或略過驗證。
