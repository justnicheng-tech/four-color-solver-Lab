import {createServer} from "node:http";
import {DatabaseSync} from "node:sqlite";
import {readFileSync,mkdirSync} from "node:fs";
import {dirname,resolve} from "node:path";
import worker from "./worker/index.js";
const password=process.env.RESEARCH_PASSWORD;
if(!password||password.length<20||password==="replace-with-a-long-random-password"){console.error("Set a strong RESEARCH_PASSWORD (at least 20 characters) before starting.");process.exit(1);}
const dbPath=resolve(process.env.DB_PATH||"data/research.sqlite");
mkdirSync(dirname(dbPath),{recursive:true});const db=new DatabaseSync(dbPath);
db.exec("PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS _migrations(name TEXT PRIMARY KEY);");
for(const migration of ["0000_research.sql","0001_tasks.sql"]){
if(!db.prepare("SELECT name FROM _migrations WHERE name=?").get(migration)){
 db.exec("BEGIN IMMEDIATE");try{db.exec(readFileSync(new URL("./drizzle/"+migration,import.meta.url),"utf8"));db.prepare("INSERT INTO _migrations VALUES (?)").run(migration);db.exec("COMMIT");}catch(e){db.exec("ROLLBACK");throw e;}
}
}
const DB={prepare(sql){const stmt=db.prepare(sql);return {bind(...args){return {run:async()=>stmt.run(...args),first:async()=>stmt.get(...args),all:async()=>({results:stmt.all(...args)})}}}},async batch(statements){db.exec("BEGIN IMMEDIATE");try{for(const s of statements)await s.run();db.exec("COMMIT");}catch(e){db.exec("ROLLBACK");throw e;}}};
// SQLite transactions are connection-scoped; serialize requests so concurrent
// bootstrap/write operations cannot interleave on this database connection.
let queue=Promise.resolve();
const handle=async(req,res)=>{
 try{
  const chunks=[];let size=0;
  for await(const chunk of req){size+=chunk.length;if(size>2*1024*1024){res.writeHead(413);res.end("Payload too large");return;}chunks.push(chunk);}
  const origin=(process.env.PUBLIC_ORIGIN||"http://127.0.0.1:"+(process.env.PORT||8787)).replace(/\/$/,"");
  const request=new Request(new URL(req.url,origin),{method:req.method,headers:req.headers,...(["GET","HEAD"].includes(req.method)?{}:{body:Buffer.concat(chunks)})});
  const run=()=>worker.fetch(request,{DB,RESEARCH_PASSWORD:password});
  const task=queue.then(run);queue=task.catch(()=>{});const response=await task;
  const headers=Object.fromEntries(response.headers);const cookies=response.headers.getSetCookie();if(cookies.length)headers["set-cookie"]=cookies;
  res.writeHead(response.status,headers);res.end(Buffer.from(await response.arrayBuffer()));
 }catch(e){console.error("Request failed:",e.message);if(!res.headersSent)res.writeHead(500,{"Content-Type":"text/plain"});res.end("Server error");}
};
const host=process.env.HOST||"127.0.0.1",port=Number(process.env.PORT||8787);
createServer(handle).listen(port,host,()=>console.log("Research lab running on "+host+":"+port+" (use HTTPS reverse proxy for public use)."));

