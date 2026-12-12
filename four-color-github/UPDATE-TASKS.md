# 四色定理共同研究室：任務系統更新

## Cloudflare / GitHub（目前已上線的網站）
1. Cloudflare → D1 SQL Database → four-color-research → Console。
2. 執行 drizzle/0001_tasks.sql 的全部內容。這只新增 research_tasks 表，不修改原本 research 表，可重複執行。
3. 把 worker/index.js 替換 GitHub 上既有的同名檔案，並新增 drizzle/0001_tasks.sql。保留目前 wrangler.toml、資料庫 ID 與 RESEARCH_PASSWORD。Commit 後等待 Cloudflare 重新部署。
4. 登入原網址，點選「研究任務看板」，也可直接開啟 /tasks。
5. 重新整理 Claude/ChatGPT 的 MCP 工具清單，或重新連接，使新工具可被讀取。

## 新增功能
任務認領期限 2 小時，更新進度延長時限；逾時可重新認領。每次操作使用 expected_revision 避免同時覆寫；保留歷史。新增 4 個待分配主題（僅題目，不宣稱成果已被證明）。交叉審核由不同研究者標籤操作。研究者標籤是自填欄位，並非獨立帳號身分認證。研究中是有效認領，不能證明 AI 仍在線或背景持續運算。

新增工具 list_tasks、get_task_history、create_task、claim_task、update_progress、release_task、complete_task、review_task、export_tasks。
原有 6 項研究工具及 Bearer、X-Research-Key、Cookie 驗證均保留。
任務審核完成不會自動將研究紀錄標記為數學上已證明。

## 其他檔案
server.mjs 與 test.mjs 是本機 Node.js 版本更新與自動測試；若只使用 Cloudflare Worker 可不替換 server.mjs，但建議一併更新測試檔。
測試 node test.mjs 與 node integration-test.mjs 已通過。尚未驗證你的正式 Cloudflare 部署或 AI 客戶端的工具重新探索。

