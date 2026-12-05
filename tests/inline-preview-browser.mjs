import {chromium} from 'playwright-core';
import { existsSync } from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {testServer} from './harness.mjs';
const executablePath=[process.env.BROWSER_PATH,process.env.ProgramFiles&&path.join(process.env.ProgramFiles,'Google','Chrome','Application','chrome.exe'),'/usr/bin/google-chrome','/usr/bin/chromium','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p=>p&&existsSync(p));
if(!executablePath)throw Error('Set BROWSER_PATH to an installed Chromium browser.');
const a=await testServer();
try{
 const t=await a.post('signup',{name:'Author',email:'inline@example.test',password:'isolated test password'},'',201);
 a.role('inline@example.test','contributor');
 const b=await chromium.launch({executablePath,headless:true, args:process.env.CI?['--no-sandbox']:[]});
 try{
  for(const [language,width] of [['fa',390],['en',1440]]){
   const ctx=await b.newContext({viewport:{width,height:900}});
   await ctx.addCookies([{name:t.cookie.split('=')[0],value:t.cookie.split('=')[1],url:a.origin}]);
   const p=await ctx.newPage();p.setDefaultTimeout(7500);
   const errors=[], external=[];
   p.on('pageerror',err=>errors.push(String(err)));
   p.on('request',req=>{if(req.url().includes('example.net'))external.push(req.url());});
   await p.goto(a.origin+'/'+language+'/new?kind=article');
   const fa=language==='fa', label=(x,y)=>fa?x:y;
   await p.getByRole('button',{name:'Markdown',exact:true}).click();
   const md=p.getByRole('textbox',{name:label('کد Markdown متن','Markdown source')});
   const original='# '+label('مدار و یادگیری','Circuit learning')+'\n\n**Bold** and *italic* and `R1`.\n\n'+label('رابطه','Relation')+' $V=IR$ و [[قانون اهم]].\n\n~~~text\n**not bold** $literal$\n~~~\n\n![image](https://example.net/private.png)\n\n<script>alert(1)</script>';
   await md.fill(original);
   await p.getByRole('button',{name:label('رندر درجا','Live preview'),exact:true}).click();
   const cm=p.locator('.cm-content');
   await cm.waitFor();
   const h=cm.locator('.cm-unipedia-h1');
   await h.waitFor();
   assert(!(await h.innerText()).includes('#'));
   assert.equal(await cm.getAttribute('dir'),fa?'rtl':'ltr');
   assert.equal(await cm.locator('.cm-unipedia-strong',{hasText:'Bold'}).count(),1);
   assert.equal(await cm.locator('.cm-unipedia-em',{hasText:'italic'}).count(),1);
   assert.equal(await cm.locator('.cm-unipedia-math .katex').count(),1);
   assert.equal(await cm.evaluate(el=>el.querySelectorAll('img[src],script').length),0);
   await p.getByRole('button',{name:'Markdown',exact:true}).click();
   assert.equal(await md.inputValue(),original);
   await p.getByRole('button',{name:label('رندر درجا','Live preview'),exact:true}).click();
   await h.click();
   assert((await h.innerText()).includes('#'));
   await p.keyboard.press('End');
   await p.keyboard.insertText('!');
   await p.getByRole('button',{name:'Markdown',exact:true}).click();
   assert.equal(await md.inputValue(),original.replace('\n','!\n'));
   assert.deepEqual(errors,[]);
   assert.deepEqual(external,[]);
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
   await ctx.close();
   console.log(language+': live format, inline math, active line, safe literal code, edit and exact Markdown round-trip PASS');
  }
 }finally{await b.close();}
}finally{await a.stop();}
