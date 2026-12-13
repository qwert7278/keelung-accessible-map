---
name: roadtag-report-obstacle
description: Use when the user asks to report a Taiwan pedestrian or wheelchair access obstacle from their photo, or inspect an existing ROADTAG case.
---

# 路見不平 ROADTAG

使用者先連接路見不平 ROADTAG。只查看／解釋照片，不代表要求發布。

使用者明確要求「幫我回報／建立案件」即授權該次ROADTAG回報；資料齊全時直接執行，不另外列草稿要求第二次確認。尊重宿主平台要求的核准，不能繞過。

1. 整理原照片可見事實。不要從商家電話推定報案人聯絡方式，不推測拍攝日期或所有權。
2. 透過 resolve_location 核對使用者地址或照片門牌。唯一可靠門牌與輸入一致可完成核對；無地址／歧義／僅地標中心時補問必要資訊，不猜座標。
3. 用 search_nearby_reports 查重；附近不等於同案。無可靠重複就新增；疑似相同時先辨別，不擅自改成補充他人案件。
4. 原照片以 photo_file 傳入 create_report。欄位為宿主轉交的download_url、file_id等，或由宿主將真實本機附件轉交。看得到圖片不等於已取得檔案；缺原附件時明確回報限制，不臆造URL、路徑或用替代圖。服務內部會正規化圖片與移除EXIF。
5. 操作使用穩定 operation_id，重試沿用同一個ID與同一個檔案身分。逾時先核對結果，不盲目重建。
6. 只有工具回傳 ok=true 且有案件編號／URL才說建立成功；必要時 get_report 回讀。回覆中文地點、問題摘要及真實「查看案件」連結，狀態使用實際回傳值。

政府1999尚未接通；不宣稱政府已受理、已派工或已修復。不使用管理者權限、刪除案件或改正式修復狀態。readOnlyHint=false 的工具是寫入，不能偽裝成唯讀。

若OAuth過期或無權限，使用正式連線授權，不在對話索取密碼、access token或service-role key。
