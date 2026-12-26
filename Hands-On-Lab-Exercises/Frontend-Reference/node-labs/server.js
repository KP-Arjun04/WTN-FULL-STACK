import { createServer } from 'node:http';
import { students } from './students.js';
import { pathToFileURL } from 'node:url';
export const server = createServer((req,res)=>{
  const path = new URL(req.url, 'http://localhost').pathname;
  const id = path.match(/^\/students\/(\d+)$/);
  const data = path === '/students' ? students : id ? students.find(s=>s.studentId===Number(id[1])) : undefined;
  res.writeHead(data && req.method==='GET' ? 200 : 404, {'Content-Type':'application/json'});
  res.end(JSON.stringify(data && req.method==='GET' ? data : {message:'Not found'}));
});
if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href)
  server.listen(3001,()=>console.log('Student JSON server on port 3001'));
