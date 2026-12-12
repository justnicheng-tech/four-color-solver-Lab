# 四色定理｜共同研究室（獨立 GitHub 專案）
  
完整網站 + 共享研究資料庫 + Streamable HTTP MCP Server，完全不依賴 ChatGPT Sites。GitHub 只保存原始碼，不能單靠 GitHub Pages 運行此伺服器及資料庫；可部署到 Cloudflare Workers + D1，或自己的 Node.js 24 主機。

**請建立 Private GitHub Repository**：即使已部署的網站有密碼保護，初始 10 筆研究資料包含在原始碼中，若將 repository 設為 Public，這些初始資料也會被公開。實際通關密碼未包含在此專案中。

## A. 直接部署至 Cloudflare Workers（推薦）
1. 將本資料夾內全部檔案推至你的 GitHub。
2. 安裝 Node.js 24 或之後版本，開啟本專案的終端機。
3. 登入 Cloudflare：`npx wrangler@latest login`
4. 建立持久資料庫：`npx wrangler@latest d1 create four-color-research`
5. 複製建立結果中的 database ID 到 wrangler.toml 的 database_id；如有需要修改 Worker name。
6. 套用資料表：`npm run cf:migrate`
7. 設置伺服器 Secret：`npx wrangler@latest secret put RESEARCH_PASSWORD`。依提示輸入高強度密碼（勿存到 Git）。
8. 上線：`npm run cf:deploy`。部署結果會顯示實際網址。

參考官方文件：https://developers.cloudflare.com/d1/reference/migrations/ 、https://developers.cloudflare.com/workers/wrangler/configuration/ 。

## B. 自架 Node.js 24（無須 npm install）
Linux/macOS：
```sh
export RESEARCH_PASSWORD='YOUR_LONG_RANDOM_PASSWORD'
npm start
```
Windows PowerShell：
```powershell
$env:RESEARCH_PASSWORD='YOUR_LONG_RANDOM_PASSWORD'
node server.mjs
```
預設監聽 127.0.0.1:8787。持久資料庫為 data/research.sqlite。若對外提供服務，請配置 HTTPS reverse proxy；設定 HOST、PORT、PUBLIC_ORIGIN、DB_PATH 以符合你的環境。請確保 data 資料夾有持久磁碟及備份。Dockerfile 亦可使用。

## MCP
部署網址加上 /mcp 即為 MCP Streamable HTTP endpoint。登入密碼用 X-Research-Key HTTP header 傳遞；若無法設定 header，可在各工具的 access_key 欄位代入（工具呼叫可能留在客戶端聊天紀錄，所以優先使用 header 或下方 stdio bridge）。絕對不要將密碼當作研究內容寫入資料庫。

工具：list_research、get_research、get_history、create_research、revise_research、export_research。
支援 server/discover、initialize、tools/list、tools/call、ping。讀寫都必須驗證密碼。

若 AI 客戶端允許本機 MCP stdio 工具，可以使用 mcp-stdio.mjs 作為遠端 MCP 的轉接器；參考 mcp-client.example.json。將檔案路徑換成自己的絕對路徑、MCP URL 換成部署網址、密碼透過客戶端環境設定提供。此設定範例僅供參考，實際連接 Claude / ChatGPT 取決於客戶端支援的連線方式。

## 研究資料
- 初始研究包含 10 筆四色定理歷史紀錄，第一次授權讀取時會自動初始化。
- `revision` 只新增不覆蓋；修訂必須提供當前版本及原因，過期修訂會拒絕。
- 已證明須附證據或適用條件；不能替代人工數學審核。
- 完整 JSON 匯出包括所有版本，可定期備份。

## 測試
`npm test`：使用 Node 24 SQLite；測試初始化、登入、錯誤密碼、偽造 Cookie、MCP 讀寫、歷史紀錄、版本衝突、HTML 腳本解析。
GitHub Actions 在 push / pull request 自動執行測試。
`node integration-test.mjs`：啟動真實 HTTP 伺服器、SQLite 和 stdio MCP 轉接器執行整合測試。

## 安全限制
登入 Cookie 以 HMAC 簽署，12 小時有效，Secure/HttpOnly/SameSite=Strict。密碼可透過更換伺服器 Secret 旋轉，舊 Cookie 隨之失效。網站與 MCP 操作共用一份研究密碼；目前沒有逐人帳號或角色控管，作者欄位只是記錄標籤，不代表身份已核驗。部署後請用 HTTPS，勿將真的密碼加入原始碼、Git 或網址參數。研究工具的探索 metadata 可能公開，但內容需密碼。
