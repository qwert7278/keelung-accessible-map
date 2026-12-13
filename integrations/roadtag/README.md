# 路見不平：Dots 優先、Muse 準備包

這個目錄是接入設定、中文工作流及驗收計畫，不是兩家平台已驗收通過的證明。政府1999不在這輪範圍。

## OpenAI Dots：使用目前已連接的 App

1. 在你要使用的 Dot 之 App／工具權限中，啟用已連接的「路見不平 ROADTAG」。頁面名稱依客戶端版本為準；不需先卸載現有App。
2. 先傳這段文字做唯讀驗證：「用路見不平 ROADTAG 查看案件 f2b37a72-5543-4d9c-a802-a103ad453878，給我問題摘要與案件連結，不要新增或修改。」
3. 確認工具實際回傳該案後，再用一張新的、你要正式回報的原照片，說「幫我回報這張照片；完成後給我案件連結」。無法辨識位置時才補充地址；不要拿既有照片重複建同案。
4. 原照片必須由Dot真正傳入photo_file。只看得到圖片／工具清單不等於成功。成功後以get_report或網頁核對照片與位置，記錄案件編號；截圖或文字說成功不足以獨立驗證。

原生Dot環境可能要求平台核准，依平台規則處理。ROADTAG不自己增加第二次確認。

## 可攜插件草稿

`plugin.json`、`mcp.json`、`skills/report-obstacle/SKILL.md`供開發者打包成Agent Plugins格式。這是新增／發佈整合的草稿選項，不是現有Dot測試的前置條件。

執行 `python scripts/build-ai-client-bundles.py --schema-dir /tmp`，在output/client-bundles產生ZIP。schema-dir須含plugin.schema.json與mcp.schema.json；可省略此參數，但會清楚標示未驗證官方schema。已安裝的套件jsonschema用於可選驗證。

ZIP沒有密碼、client secret或token。公開提交前仍須在開發者平台正確設定OAuth端點與client模式，核對client允許名單、補專用測試帳號、審查素材和實測結果。本包不冒充已完成OAuth設定或正式上架。

## Meta Muse

尚無Muse帳號，因此先交付 `muse-submission-draft.json`、共用工具文件與acceptance.json。這是供人工填官方申請的內部草稿，不是Meta公開的匯入manifest。申請網址：https://platform.muse.ai/ 。

取得帳號後需按平台流程完成開發者／商務資訊、獨立OAuth client與回呼設定、隔離測試帳號、原照片傳遞與端到端驗收。不要共用ChatGPT client secret、取消原client限制，或把create_report偽裝成唯讀。Muse敏感寫入分類由平台審查，不能承諾完全免核准。

## 雲端預檢

```sh
NODE_USE_ENV_PROXY=1 node scripts/mcp-client-preflight.mjs dots
NODE_USE_ENV_PROXY=1 node scripts/mcp-client-preflight.mjs muse
```

使用官方MCP SDK，以 `roadtag-sdk-preflight-*` 名稱呼叫公開initialize/list與OAuth metadata，不冒充原生平台，也不呼叫寫入工具。結果在ignored output/client-compatibility；nativeHost和nativePhotoWrite固定標示not_run，必須用真實平台另外驗收。

acceptance.json中的5個正向與3個負向案例是測試計畫。建案／重試案例先在隔離QA後端執行，不能自動往正式站塞測試案件。使用者主動授權的真實回報才可按實際連線執行。

官方參考：https://developers.openai.com/plugins/build/plugins 、https://developers.openai.com/plugins/build/auth 、https://platform.muse.ai/docs 。
