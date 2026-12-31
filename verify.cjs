const {chromium}=require("playwright"),assert=require("node:assert/strict"),fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process'),{once}=require('node:events'),{randomBytes}=require('node:crypto');
const temp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'verify-rd-'));
const file=path.join(temp,'desk.cjs');
fs.copyFileSync(path.join(__dirname,'desk.cjs'),file);
const secret=randomBytes(24).toString('hex');
let server,browser;
async function start(){
  server=spawn(process.execPath,[file],{env:{...process.env,PORT:'0',HOST:'127.0.0.1',REVIEW_KEY:secret},windowsHide:true});
  const log=String((await once(server.stdout,'data'))[0]);
  return 'http://127.0.0.1:'+log.match(/port (\d+)/)[1];
}
const out=path.join(__dirname,'../rdshots');
fs.mkdirSync(out,{recursive:true});
(async()=>{
  let url=await start(),errors=[];
  browser=await chromium.launch({channel:'chrome',headless:true});
  const open=async(width=1120)=>{let p=await browser.newPage({viewport:{width,height:900},colorScheme:'light'});
   p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.message));await p.goto(url);await p.waitForSelector('#rd-results .line');return p};
  let p=await open(),r=await open();
  const click=(p,go)=>p.locator('[data-go="'+go+'"]').click();
  const shot=(p,n)=>p.locator('#return-desk').screenshot({path:path.join(out,n+'.png')});
  const txt=(p,s)=>p.getByText(s,{exact:false}).first().waitFor();
  await txt(p,'72 reports');await shot(p,'home');await click(p,'show:R101');await txt(p,'Possible matches (2)');await shot(p,'match');
  await click(p,'show:R102');await p.fill('[name=clue]','Thin white strip inside the lid');await p.getByText('Request this item').click();await txt(p,'Waiting');
  await click(r,'review');await r.fill('[name=pin]','incorrect'.repeat(4));await r.getByText('Unlock queue').click();await txt(r,'Invalid reviewer key');
  await r.fill('[name=pin]',secret);await r.getByText('Unlock queue').click();await txt(r,'Thin white strip');await shot(r,'review');
  await click(r,'Approved');await txt(r,'Check the identifying');await r.check('#verify');await click(r,'Approved');await txt(r,'No pending');
  await click(p,'reload');await txt(p,'Approved');await click(r,'lock');await txt(r,'Review locked');
  await click(p,'new');for(let [k,v] of Object.entries({name:'Blue water bottle',note:'Dented metal lid',place:'Gym',date:'2026-12-20'}))await p.fill('[name='+k+']',v);
  await shot(p,'form');await p.getByText('Save report').click();await txt(p,'73 reports');await p.selectOption('[name=mode]','ID');await p.fill('#rd-search','R173');await click(p,'show:R173');await click(p,'edit:R173');await p.fill('[name=place]','Lawn');await p.getByText('Save report').click();await txt(p,'Register updated');await p.fill('#rd-search','R173');await txt(p,'Lawn');
  await click(p,'show:R173');await click(p,'remove:R173');await click(p,'delete:R173');await txt(p,'72 reports');await click(p,'undo');await txt(p,'73 reports');
  await p.selectOption('[name=method]','Bubble');await click(p,'lab');await click(p,'run');await txt(p,'500 items');await shot(p,'times');
  server.kill();await once(server,'exit');url=await start();
  let m=await open(390);await txt(m,'73 reports');await m.locator('.line .Returned').waitFor();assert(await m.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await shot(m,'phone');await click(m,'new');assert(await m.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  assert.deepEqual(errors,[]);console.log('PASS two browsers, claims, key gate, CRUD, undo, timings, 390px, SQLite restart');
})().catch(e=>{console.error(e.message);process.exitCode=1}).finally(async()=>{if(server)server.kill();if(browser)await browser.close()});
