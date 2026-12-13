# Road Tag／路見不平 專案備忘

更新：2026-12-13。僅適用此專案；永久規則與即時部署狀態分開記錄。

## 固定決策

- 共用來源：GitHub `qwert7278/keelung-accessible-map`。日常以雲端 `/workspace/keelung-accessible-map` 開發，本機只保留 `C:\Users\qwert\Desktop\Road Recall system`；經由同一工作分支提交／推送接續，不同步未提交檔案。操作見 [雲端開發指南](cloud-development.md)。
- 唯一正式版本：GitHub `qwert7278/keelung-accessible-map` 的 `main`；Vercel 是唯一網站發布端。
- 工作方式：雲端或本機修改 → 執行與本次風險及影響範圍匹配的驗證／預覽 → 使用者確認此次版本 → 明確推送 `main` → 核對正式部署 SHA／網址。不要把 lint／test／build 全套檢查變成所有小改動的固定儀式，也不要擅自把 Preview 當正式發布。
- ChatGPT Sites 已封存為 owner-only，不再合併、編輯、同步或發布；保留歷史，不刪除。AI 編程工具可以換，主 repo 與發布入口不增加。
- Supabase 保留既有 Database／Auth／Storage；migration 與測試在同一 Git repo，Production 資料、照片與密鑰不放 Git。一般網站 push 不自動套用 migration。
- 保持小幅、可審查修改，沿用現有架構；不為簡單改動引入多餘框架、服務或第二份文件規則。保留其他人的未提交內容。

## 照片對話回報流程

- 使用者明確說「幫我回報／建立案件」就授權 ROADTAG 建案，資料完整時由 AI 整理照片、核對定位、查重、建案並回傳真實案件連結，不再要求第二次確認。只有必要資訊缺失、位置歧義或疑似同案需要選擇時才補問。僅收到照片但沒有回報意圖不自動發布。
- 此授權適用 ROADTAG 回報；不自動擴張成向政府送件、刪除案件、修改正式修復狀態或新增其他外部行為。

## 目前優先：跨 AI 助理完整照片回報

- 2026-12-13 使用者決策：先完成 ChatGPT／Codex 以外 AI 助理的照片→定位→查重→ROADTAG建案→真實連結；優先核對 OpenAI Dots、Grok Bot、Meta Muse。1999 移至最後階段，既有政府瀏覽器探測保留，不先推正式送件。
- 首批接入為 OpenAI Dots 與 Meta Muse；使用者目前只有 Dots 帳號，所以先以既有 ROADTAG App 做 Dots 原生驗收，Muse只準備接入資料，不標記為已連線。整合檔案見 `integrations/roadtag/`。
- 每平台分別驗收 MCP連線、OAuth、原照片附件傳入、建案回讀與重試唯一性；不能因為支援MCP或讀取成功，就宣稱照片寫入已打通。共用ROADTAG後端與既有安全照片管線。
- 目前OAuth維持核准client／使用者隔離，新增平台需對應註冊與測試；不放寬成匿名寫入或將service-role交給助理。ROADTAG不增加多餘確認回合，仍尊重各平台既有動作審核。

## 最後階段產品目標：MCP 串接 1999

- 主要入口是使用者拍照交給 AI，AI 透過 ROADTAG MCP 整理位置、問題描述與通報分類；確認必要聯絡資料與送件內容後，由 MCP 後端串接地方政府 1999，回傳案件編號與進度。網站沿用同一後端，不另做一套政府送件流程。
- 優先評估臺中已公開的新增／查詢 API；正式送件需取得政府核發金鑰並確認使用規範。金鑰及聯絡資料留在後端，不因 MCP 工具可用就默認同意外部送件。
- 現有 MCP 能力不代表已接上 1999；先完成模擬送件與確認流程，再驗證正式介接。政府結案和現場障礙已修復分開記錄；確認修復後從預設地圖隱藏並保留歷史。

## GPT-6 Astra 提示詞與 Agent 指引規範

Road Tag 後續的 code review、修 bug、功能迭代、重構與發佈任務，預設使用四層提示詞結構，而不是替 Agent 規定固定操作行程：

1. **Goal／目標**：描述要達成的結果、要修正的行為或要驗證的問題；不要把「掃完整 repo、先讀全部文件、先列完整計畫」當成固定前置步驟。
2. **Context／上下文**：只提供本次任務真正相關的現況、檔案、產品行為、已知問題與必要背景。架構、資料庫、安全、部署文件都按任務需要再讀，不要求每次全部載入。
3. **Constraints／約束**：寫清楚不可破壞的產品、安全、相容性與正式環境邊界。`MUST`／`NEVER`／`STOP AND ASK` 只保留給真正高風險、不可逆或需要產品決策的事情；安全的本地修改與驗證不必逐步請示。
4. **Completion Criteria／完成條件**：定義什麼才算完成，例如問題已修正、相關行為已驗證、由本次變更造成的失敗已處理、結果或 diff 已檢查。測試強度按風險與影響範圍決定，不把「每次都跑全部測試」寫成固定儀式。

撰寫 Agent prompt 時，優先告訴模型「要完成什麼、目前有哪些相關事實、不能越過哪些邊界、什麼狀態才算完成」，讓模型自行判斷合理的讀檔、探索、修改與驗證方式。對 code review 類任務，預設允許 Agent 從相關實作與依賴開始，找出問題後直接修正，執行相稱的檢查，處理由此次變更造成的失敗，並持續到完成條件成立；只有遇到真正的產品選擇、不可逆 Production 操作或外部影響不明時才停下來詢問。

專案的 `AGENTS.md`／MD 指引／Skills 也要定期以同一原則重新審核：刪除重複或過度廣泛的觸發條件、避免互相矛盾、縮短 skill description、採 progressive disclosure，讓根文件只負責路由，細節在任務需要時才載入。不要因為舊模型曾需要大量手把手指示，就永久保留不再必要的流程性規則。

## 媒體與速度規則

- 新回報、補充、改善照片均在上傳前自動轉 WebP；PNG／JPG 可作輸入，直式／橫式保留比例、最長邊 1920px、不放大，重新繪製移除原始 EXIF。無 WebP 編碼能力時提示更新瀏覽器，不改存 JPEG／PNG。
- 壓縮目標 300 KiB，品質 0.8 → 0.7 → 0.6，保留較小輸出；目標不是保證，上傳硬上限 1 MiB。原檔上限 10 MiB。優先保留可判斷路況的細節，不能用「18 bytes」作照片容量要求。
- Vercel 提供網站；照片留 Supabase Storage／CDN，直接上傳，不納入 Git、不經 Vercel Functions 搬運大檔。頁面照片採延遲載入；大量資料增加前須做縮圖、分頁／地圖範圍查詢與流量驗證。
- 2026-10-03 正式 Storage bucket 已透過向前 migration 對齊 WebP／1 MiB，新增上傳預約與配額；舊照片不重寫或刪除。全台啟用與驗證紀錄見 [推出前修復](launch-fixes-2026-10-03.md)。
- 未來影片先規劃獨立媒體管線：直接／可續傳上傳、背景轉碼、WebP 預覽圖、點選才播放；不要把影片當 WebP 圖片，也不要新增付費服務或自動播放。詳細現況、發布門檻與擴充方案見 [媒體效能計畫](media-performance.md)。

## 正式網域與後續 DNS 計畫

正式網域已為 `https://roadtag.org`，由同一 Vercel 專案提供。Cloudflare DNS／代理狀態須另行核對，不把網域已上線解讀為代理已啟用；不另建 Cloudflare Pages 或第二個站。

DNS 託管與 HTTP 代理是不同設定：DNS-only 時 HTTPS 由 Vercel 提供，不能宣稱已啟用 Cloudflare WAF／HTTP 代理保護。若之後需要 Cloudflare proxy，需另核對 Vercel 相容性與功能限制，確認來源憑證後採 Full (strict)，驗證快取、Auth、回報及上傳。未選定網域與確認計畫前，不改 DNS／TLS。

網域切換同時處理 canonical／分享 URL／sitemap、舊網址永久轉址與 Supabase Auth Site URL／redirect allowlist。完整清單見 [網域遷移](domain-migration-seo.md)。

## 文件入口

- [收官修復與本地驗證](final-hardening-2026-10-03.md)：HEIC、重試、防濫用與排程；明確區分本地及正式狀態。
- [單一發布流程](single-release-workflow.md)：日常維護、GitHub、Supabase、封存狀態。
- [部署設定](deployment.md)：現有服務配置。
- [Review 與站點核對](maintenance-review-2026-10-02.md)：時間戳記、版本差異、測試及已知待辦。
- 專用 skill：`../.agents/skills/road-recall-site/SKILL.md`；只針對此專案，不套用其他網站。

正式網址目前為 https://roadtag.org/ 。commit／HTTP／本地 port 是會變動的觀察，開工時重新核對，不把此備忘當即時狀態。
