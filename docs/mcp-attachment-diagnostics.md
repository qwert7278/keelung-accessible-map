# 對話照片未傳入 MCP：診斷與限制

2026-12-13：使用者提供基隆市仁愛區南榮路 32 號照片，確認建案內容後，實際 create_report 呼叫未包含 photo_file 或 photo_token。後端返回 PHOTO_REQUIRED，未建立案件。地址解析與附近查詢成功，不能據此宣稱照片建案成功。

## 已確認

- MCP tools/list 的寫入工具宣告 `_meta["openai/fileParams"] = ["photo_file"]`。
- 後端 photo_file 接收含 download_url、file_id 的附件物件；目前對話的工具轉接介面則要求本機絕對路徑。
- 這次對話未提供該照片的原始檔路徑、可下載 URL 或上傳識別碼。可見圖片不代表工具具有可傳輸的原始位元組；不能臆造路徑或檔案 ID。
- 既有下載、圖片正規化與寫入流程有隔離測試；過去 staging 的 ChatGPT 附件測試紀錄不能證明目前這個客戶端也能傳送附件。

## 程式修正範圍

PHOTO_REQUIRED 明確說明案件尚未建立、所需附件參數與平台限制，避免反覆空送。工具描述移除對所有環境一律稱 staging 的錯誤文字，提醒缺原始附件時不建案、不使用替代圖片。維持照片必要條件、授權及確認限制。

回歸檢查驗證 tools/list 的 fileParams 與附件 schema，以及缺照片的重複呼叫不建立案件。這是診斷與工具引導修正，不是平台附件傳遞已修復的證明。

## 真正完成的驗收

必須從目前使用者的實際對話取得同一張原始照片，由工具轉接為 photo_file，經後端下載／正規化／上傳後建案，回讀案件與照片。不能以 QA 圖、重建圖片、取消照片必填、手動修改正式 DB 或單純 mock 通過代替。

若當前客戶端不提供附件給工具，需要平台／連接器端修復或提供支援附件傳輸的入口；repo 無法自行讀取對話平台內部圖片。

## 工具規格修正（2026-12-13 後續）

官方 Apps SDK Reference 的 Define file inputs 明確支援 `_meta["openai/fileParams"]`：每個檔案物件須宣告 download_url、file_id、mime_type、file_name，前兩者必填；頂層檔案欄位也可必填。來源：https://developers.openai.com/apps-sdk/reference 。因此不能從這次工具未收到附件，就斷言所有 ChatGPT 客戶端都不支援對話附件。

找到的程式缺口：原 `attachmentSchemas.create_report` 將 photo_file、photo_token 都標為 optional，再以 Zod refine 要求擇一；但 refine 不會序列化為 JSON Schema。AI 發現的工具因此沒有任何必填照片欄位，可以發出缺照片的建案呼叫。

改為獨立的 `attachmentToolSchemas`：對話建案工具的 photo_file 明確必填，不再向 AI 暴露內部 photo_token。內部 token handoff schema 不變，既有安全下載、上傳、確認與重試流程沿用。正式 MCP HTTP discovery 回歸檢查 required、四欄 file schema 與 fileParams 一致；另驗證缺附件與只給 token 不能通過對話工具 schema。

此修改修正工具宣告缺口，但不保證現有連線已刷新工具，也不等於目前對話的原照片已可讀取。需要將修正版部署到實際連接的 MCP 端點、刷新工具規格，再用使用者實際照片完成端到端驗收。尚未把這一步標記為完成。
