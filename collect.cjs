const fs=require('fs'),{chromium}=require('playwright-core');
const sites=JSON.parse(fs.readFileSync('index.html','utf8').split('/*sites*/')[1]);
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:true,args:process.env.LOCAL?['--no-sandbox','--disable-gpu']:[]});
let now=Date.now(),out={time:now,feeds:{}};
try{let prev;try{prev=JSON.parse(fs.readFileSync('previous.json'))}catch{prev=JSON.parse(fs.readFileSync('matches.json'))};for(let [,url] of sites){let f=prev.feeds[url];if(f&&f.time>now-12*3600000&&f.time<=now)out.feeds[url]=f}}catch{}
await Promise.all(sites.map(async([name,url])=>{
 const page=await browser.newPage({locale:'vi-VN',timezoneId:'Asia/Ho_Chi_Minh',acceptDownloads:false});
 try{
 await page.route('**/*',route=>['image','media','font'].includes(route.request().resourceType())?route.abort():route.continue());
 if(process.env.LOCAL)await page.route(url,r=>r.fulfill({contentType:'text/html',path:'/tmp/'+new URL(url).host}));
 await page.goto(url,{timeout:30000,waitUntil:'domcontentloaded'});
 let rows=[];
 for(let i=0;i<5;i++){
 await page.waitForTimeout(process.env.LOCAL?2000:3500);
 let matches=await page.evaluate(fs.readFileSync('scan.js','utf8'));
 if(matches.length>rows.length)rows=matches;
 if(i===2)await page.evaluate(()=>window.scrollBy(0,800));
 }
 console.log(name,rows.length,rows[0]);
 if(rows.length)out.feeds[url]={time:Date.now(),rows};
 }catch(e){console.warn(name,e.message.slice(0,100))}finally{await page.close()}
}));
await browser.close();fs.writeFileSync('matches.json',JSON.stringify(out))
})().catch(e=>{console.error(e);process.exitCode=1})
