import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, createWriteStream, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root=dirname(fileURLToPath(import.meta.url));
const envPath=join(root,'.env.local');
if(existsSync(envPath)) for(const line of readFileSync(envPath,'utf8').split(/\r?\n/)) {
  const match=line.match(/^([A-Z_]+)=(.*)$/);
  if(match && process.env[match[1]]===undefined) process.env[match[1]]=match[2];
}
const ephemeral=process.argv.includes('--ephemeral');
const databasePrefix=ephemeral?'fm_test_'+randomBytes(8).toString('hex')+'_':(process.env.MYSQL_DATABASE_PREFIX || 'fieldmarket_');
if(!/^[A-Za-z][A-Za-z0-9_]{0,45}$/.test(databasePrefix)) throw new Error('Invalid MySQL database prefix');
const databaseNames=['auth','farmer','product','inventory','order','payment','notification'].map(name=>databasePrefix+name);
const createdTestDatabases=[];
function mysqlCommand(sql) {
  const result=spawnSync(process.env.MYSQL_CLI || 'mysql',[
    '--protocol=TCP','--host='+(process.env.MYSQL_HOST || '127.0.0.1'),
    '--port='+(process.env.MYSQL_PORT || '3306'),'--user='+(process.env.MYSQL_USER || 'root'),
    '--connect-timeout=10','--default-character-set=utf8mb4','--batch','--execute='+sql
  ],{encoding:'utf8',env:{...process.env,MYSQL_PWD:process.env.MYSQL_PASSWORD || ''},windowsHide:true});
  if(result.error || result.status!==0)
    throw new Error(result.error?'MySQL client not found. Install it or set MYSQL_CLI.':(result.stderr || 'MySQL command failed').trim());
}
function cleanupTestDatabases() {
  for(const name of createdTestDatabases) {
    try {mysqlCommand('DROP DATABASE `'+name+'`');}
    catch(error) {console.error('Could not remove test database '+name+': '+error.message);}
  }
}
if(ephemeral) process.on('exit',cleanupTestDatabases);
const keyDirectory=join(root,'data','services');
mkdirSync(keyDirectory,{recursive:true});
const keyPath=join(keyDirectory,'.local-jwt-key');
if(!ephemeral && !process.env.APP_JWT_SECRET && !existsSync(keyPath))
  writeFileSync(keyPath,randomBytes(48).toString('hex'),{mode:0o600,flag:'wx'});
const localJwt=ephemeral?randomBytes(48).toString('hex'):(process.env.APP_JWT_SECRET || readFileSync(keyPath,'utf8').trim());
const services=[
  ['inventory-service',8084],['farmer-service',8082],['product-service',8083],
  ['auth-service',8081],['notification-service',8087],['order-service',8085],
  ['payment-service',8086],['api-gateway',8080]
];
const offsetArg=process.argv.find(arg=>arg.startsWith('--port-offset='));
const offset=offsetArg?Number(offsetArg.split('=')[1]):0;
if(!Number.isInteger(offset)||offset<0||offset>50000) throw new Error('Invalid port offset');
const serviceKeys={ 'auth-service':'AUTH','farmer-service':'FARMER','product-service':'PRODUCT',
  'inventory-service':'INVENTORY','order-service':'ORDER','payment-service':'PAYMENT','notification-service':'NOTIFICATION' };
if(!process.argv.includes('--no-build')) {
  const build=spawnSync('mvn -q -DskipTests package',{cwd:root,shell:true,stdio:'inherit'});
  if(build.status!==0) process.exit(build.status||1);
}
try {
  for(const name of databaseNames) {
    mysqlCommand('CREATE DATABASE '+(ephemeral?'':'IF NOT EXISTS ')+'`'+name+'` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
    if(ephemeral) createdTestDatabases.push(name);
  }
} catch(error) {console.error('MySQL setup failed: '+error.message);process.exit(1);}
const logDirectory=join(root,'logs',...(ephemeral?['ephemeral-'+offset]:[]));
mkdirSync(logDirectory,{recursive:true});
const children=[];
let stopping=false;
function stop(code=0) {
  if(stopping)return;
  stopping=true;
  for(const child of children) child.kill();
  setTimeout(()=>process.exit(code),500);
}
process.on('SIGINT',()=>stop());
process.on('SIGTERM',()=>stop());
async function waitReady(port,child) {
  for(let n=0;n<120;n++) {
    if(stopping||child.exitCode!==null) throw new Error('Service stopped before becoming ready');
    try {const r=await fetch('http://localhost:'+port+'/api/health');if(r.ok)return;} catch {}
    await new Promise(resolve=>setTimeout(resolve,1000));
  }
  throw new Error('Timed out waiting for port '+port);
}
try {
  for(const [name,defaultPort] of services) {
    const port=defaultPort+offset;
    const log=createWriteStream(join(logDirectory,name+'.log'),{flags:'a'});
    const env={...process.env,APP_JWT_SECRET:localJwt,PORT:String(port),MYSQL_DATABASE_PREFIX:databasePrefix};
    delete env.DATABASE_URL;
    if(offset || ephemeral) for(const [service,basePort] of services)
      if(serviceKeys[service]) env[serviceKeys[service]+'_SERVICE_URL']='http://localhost:'+(basePort+offset);
    if(ephemeral) {
      delete env.DATABASE_URL;
      env.APP_MAIL_ENABLED='false'; env.APP_PAYMENT_MODE='demo'; env.APP_SEED_DEMO='false';
    }
    const child=spawn('java',['-Xms32m','-Xmx160m','-jar',join(root,name,'target',name+'-1.0.0.jar')],
      {cwd:root,env,stdio:['ignore','pipe','pipe']});
    children.push(child);child.stdout.pipe(log,{end:false});child.stderr.pipe(log,{end:false});
    child.on('error',e=>{console.error(name,e.message);stop(1);});
    child.on('exit',code=>{log.end();if(!stopping){console.error(name+' exited with '+code);stop(1);}});
    await waitReady(port,child);
    console.log(name+' ready on '+port);
  }
  console.log('Gateway ready at http://localhost:'+(8080+offset)+'. Press Ctrl+C to stop all services.');
} catch(e) {console.error(e.message+' Check logs/.');stop(1);}
