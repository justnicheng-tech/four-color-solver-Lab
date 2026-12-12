// Local MCP stdio-to-HTTP bridge (for clients which cannot set custom HTTP headers).
// Set RESEARCH_MCP_URL and RESEARCH_PASSWORD in the client environment.
// Do not put real credentials in source or Git.
import {createInterface} from "node:readline";
const url=process.env.RESEARCH_MCP_URL;
const password=process.env.RESEARCH_PASSWORD;
if(!url||!password){console.error("RESEARCH_MCP_URL and RESEARCH_PASSWORD are required.");process.exit(1);}
const parsed=new URL(url);if(parsed.protocol!=="https:"&&!["localhost","127.0.0.1"].includes(parsed.hostname)){console.error("Use HTTPS for remote MCP.");process.exit(1);}
const rl=createInterface({input:process.stdin,crlfDelay:Infinity});
let queue=Promise.resolve();
async function run(line){
 let msg;try{msg=JSON.parse(line);}catch{return;}
 try{
  const result=await fetch(parsed,{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json, text/event-stream","X-Research-Key":password},body:JSON.stringify(msg)});
  if(msg.id===undefined)return;
  if(!result.ok)throw new Error("MCP HTTP "+result.status);
  const response=await result.json();process.stdout.write(JSON.stringify(response)+"\n");
 }catch(e){if(msg.id!==undefined)process.stdout.write(JSON.stringify({jsonrpc:"2.0",id:msg.id,error:{code:-32000,message:e.message}})+"\n");}
}
rl.on("line",line=>{queue=queue.then(()=>run(line)).catch(e=>console.error(e.message));});

