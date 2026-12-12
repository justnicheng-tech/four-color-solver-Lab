import {spawn} from "node:child_process";import {mkdtempSync} from "node:fs";import {tmpdir} from "node:os";import {join} from "node:path";import assert from "node:assert/strict";
const pwd="synthetic-integration-test-only";const tmp=mkdtempSync(join(tmpdir(),"four-color-test-"));const port=28787;
const child=spawn(process.execPath,["server.mjs"],{env:{...process.env,RESEARCH_PASSWORD:pwd,PORT:String(port),DB_PATH:join(tmp,"test.sqlite")},stdio:["ignore","pipe","pipe"],windowsHide:true});
try{await new Promise((resolve,reject)=>{const to=setTimeout(()=>reject(Error("Server start timeout")),5000);child.stdout.on("data",()=>{clearTimeout(to);resolve()});child.stderr.on("data",b=>process.stderr.write(b));child.on("exit",code=>{clearTimeout(to);reject(Error("Server exited "+code))})});
const origin="http://127.0.0.1:"+port;
const reply=await fetch(origin+"/api/list_research",{headers:{"X-Research-Key":pwd}});assert.equal(reply.status,200);assert.equal((await reply.json()).length,10);
const bridge=spawn(process.execPath,["mcp-stdio.mjs"],{env:{...process.env,RESEARCH_PASSWORD:pwd,RESEARCH_MCP_URL:origin+"/mcp"},stdio:["pipe","pipe","pipe"],windowsHide:true});
try{const result=new Promise((resolve,reject)=>{const to=setTimeout(()=>reject(Error("Bridge timeout")),5000);bridge.stdout.once("data",b=>{clearTimeout(to);resolve(JSON.parse(b.toString()))});bridge.stderr.on("data",b=>process.stderr.write(b));});bridge.stdin.write(JSON.stringify({jsonrpc:"2.0",id:1,method:"tools/call",params:{name:"list_research",arguments:{}}})+"\n");assert.equal(JSON.parse((await result).result.content[0].text).length,10);}finally{bridge.kill();}
console.log("PASS: real HTTP server, persistent SQLite and stdio MCP bridge");
}finally{child.kill()}
