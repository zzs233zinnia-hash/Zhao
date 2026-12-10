import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import worker from './dist/server/index.js';
const db=new DatabaseSync(process.env.RENOVATION_TEST==='1'?':memory:':process.env.RENOVATION_DB || 'renovation.sqlite');
if(!db.prepare("SELECT name FROM sqlite_master WHERE name='family_records'").get())db.exec(readFileSync('drizzle/0000_family.sql','utf8'));
const DB={prepare(sql){function stmt(args){const query=db.prepare(sql);return {bind:(...next)=>stmt(next),all:()=>({results:query.all(...args)}),run:()=>({meta:{changes:query.run(...args).changes}})}}return stmt([])}};
const port=Number(process.env.RENOVATION_PORT||4173);
const server=createServer(async(req,res)=>{try{
 if(req.method==='GET'&&req.url==='/exceljs.min.js'){res.writeHead(200,{'Content-Type':'text/javascript'});res.end(readFileSync('dist/public/exceljs.min.js'));return}
 const chunks=[];for await(const chunk of req)chunks.push(chunk);
const request=new Request(new URL(req.url,process.env.PUBLIC_ORIGIN || 'http://'+req.headers.host),{method:req.method,headers:req.headers,body:chunks.length?Buffer.concat(chunks):undefined});
const response=await worker.fetch(request,{DB});res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()))}catch{res.writeHead(500);res.end()}});
server.listen(port,process.env.RENOVATION_HOST||'127.0.0.1',()=>console.log('Ready http://127.0.0.1:'+port));