# ROADTAG 跨 AI 助理串接查核

日期：2026-12-13。產品優先級：先完成跨AI助理的照片→定位→查重→ROADTAG建案→真實案件連結；1999介接為最後階段。既有政府Playwright原型保留，不推正式送件。

## 對象與已確認範圍

「Dot」暫按OpenAI Dots解讀；已請使用者補網址以排除同名產品。「Meta Muse」按Meta Muse，而非Manus。下列為官方文件與本repo查核，沒有登入Grok/Muse或替使用者申請上架。

| 平台 | 官方查證 | ROADTAG實測狀態 |
|---|---|---|
| ChatGPT／Codex | Plugins支援MCP、OAuth及fileParams | 使用者已提供照片建案成功連結f2b37a72-5543-4d9c-a802-a103ad453878；不將這筆紀錄泛化為其他平台都成功 |
| OpenAI Dots | 官方介紹明示透過plugins連接服務，沿用ChatGPT app controls與使用者權限；插件文件涵蓋ChatGPT/Codex | 該產品獨立的實際附件與寫入流程仍待驗收，不因同廠牌就標示通過 |
| Grok Bot | 官方MCP support明列Streamable HTTP／SSE、OAuth2.1+PKCE、預先註冊client及DCR/CIMD、tools/list/call、structuredContent與App UI | 可開始連線測試；原照片傳遞、OAuthclient註冊／允許名單與完整建案尚未驗證。Grok API remote-MCP是另一個介面，不混為Bot介接證據 |
| Meta Muse | 官方Muse Connector Platform支援提交API/MCP、OAuth或API-key等驗證資訊、工具文件與測試帳號；核准後由Muse agent及Settings→Connectors發現 | 需準備connector資料、按平台流程送審並做端到端QA；不能宣稱單貼URL即可供所有Muse使用者使用 |

補充同名Dot：getdot.ai官方「Connect other MCP servers to Dot」目前說明beta不支援OAuth-only server，且不能啟用會改資料的工具。因此若使用者指的是這家Dot，不能承諾用既有OAuth寫入端點直接建案；也不能把create_report偽裝成read-only。

## 對「自動調用」的實際定義

使用者先在該助理連接或安裝ROADTAG並完成登入／授權，之後說「幫我回報這張照片」，AI按工具描述選擇與呼叫工具。不是未安裝、未登入就能無條件自動取得寫入權限。

ROADTAG不再自訂多餘的第二次確認；各助理仍有自己的平台權限與動作審核。Muse官方目前非敏感讀寫預設Ask on first use，可由使用者選Always allow；敏感寫入每次需核准。ROADTAG公開發布照片的正式分類需平台審核，不能先保證永遠沒有核准提示，也不偽報成唯讀。

## 本repo既有能力與差距

- 共用五工具：resolve_location、search_nearby_reports、create_report、add_observation、get_report；統一ROADTAG資料、案號、照片與回傳連結，不為每平台建第二套案件。
- 私人寫入端點目前名為 /api/mcp-chatgpt，但名稱不代表協定只支援ChatGPT；先評估現有端點兼容，避免為品牌另建後端。
- OAuth驗證使用已允許client_id、特定resource、非匿名principal與live DB權限；新增平台需獨立註冊／核對client、回呼與授權。不得為兼容性移除允許名單、使用者隔離或將service-role交給AI。
- ChatGPT工具使用openai/fileParams，這不是所有MCP host都必然實作的附件傳遞規格。其他平台需實測附件是否可轉成目前的photo_file物件（download_url、file_id等）；只有工具清單／純文字呼叫成功不算照片建案通過。
- 若需要附件adapter，轉接至既有安全下載／圖片正規化／上傳／重試流程。沒有可取得的原照片就回報attachment_unavailable，不臆造路徑、不產生替代圖、不拿其他人的圖湊建案。
- 針對特定host的metadata保留為可選擴充；核心工具／結果維持標準JSON Schema與structuredContent，平台連線不依賴Widget才可建案。

## 下一階段開發順序

1. 在staging建立共用相容性驗收：initialize/list、OAuth登入／刷新／撤銷、五工具的輸入輸出與安全負向測試。
2. 優先Grok Bot、OpenAI Dots實際帳號連線，先定位查詢，再傳同一張QA照片完成單一案件；核對照片內容、案號／URL，重試不得重複建案。
3. 準備Meta Muse connector資料、穩定的隔離測試帳號與正／負案例，確認原照片附件機制及平台審核要求，再執行連線驗收。
4. 用同一組驗收矩陣記錄：已讀官方文件／已發現工具／已登入／已收原照片／已建案／已回讀／重試唯一性。只有完整走完才標示該助理支援照片建案。
5. 跨AI完整流程穩定後，再做1999 API或Playwright adapter；不把MCP通過視為政府送件授權。

## 官方來源

- OpenAI Dots：https://openai.com/index/introducing-dots/ （本次HTTP200）
- OpenAI Plugins：https://developers.openai.com/plugins/build/auth 、 https://developers.openai.com/plugins/reference 、 https://developers.openai.com/plugins/deploy/submission （本次HTTP200）
- Grok Bot MCP：https://docs.grok.com/grok-bot/mcp （docs.x.ai官方舊URL重導，HTTP200；文件標示2026-12-02更新）
- Grok API remote MCP：https://docs.grok.com/developers/tools/remote-mcp （HTTP200）
- Meta官方導向Muse平台：https://dev.meta.ai/products/connectors → https://muse.ai/platform → https://platform.muse.ai/ （HTTP200）；Meta AI一般connector developer preview與Muse平台公開提交不能混為相同發行階段。
- Muse Connector Guidelines：https://platform.muse.ai/docs （本次HTTP200，包含API/MCP提交資訊、權限、端到端QA與directory discovery）
- 同名Dot（商務分析）：https://docs.getdot.ai/developers/mcp （本次HTTP200）
- MCP授權標準：https://modelcontextprotocol.io/specification/latest/basic/authorization （本次重導2026-07-28規格，HTTP200）

搜尋透過Treg的Crawl4AI一般搜尋定位來源，再以官方頁面查核；沒有使用OpenSEO。未提交任何平台審核表單、沒有新註冊OAuthclient、未修改正式權限或建立測試通報。
