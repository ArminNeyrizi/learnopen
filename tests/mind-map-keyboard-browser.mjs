import {chromium} from 'playwright-core';
import {existsSync} from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {testServer} from './harness.mjs';
const exec=[process.env.BROWSER_PATH,process.env.ProgramFiles&&path.join(process.env.ProgramFiles,'Google','Chrome','Application','chrome.exe'),'/usr/bin/google-chrome','/usr/bin/chromium','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p=>p&&existsSync(p));
if(!exec)throw Error('Set BROWSER_PATH to an installed Chromium browser.');
const a=await testServer();
try{
 const b=await chromium.launch({executablePath:exec,headless:true,args:process.env.CI?['--no-sandbox']:[]});
 try {
  const p=await b.newPage({viewport:{width:1440,height:1000}});
  p.setDefaultTimeout(7500);
  await p.goto(a.origin+'/en/diagram');
  const studio=p.getByRole('region',{name:'Visual mind-map editor'});
  const canvas=studio.getByRole('region',{name:'Mind-map canvas'});
  const node=(name)=>canvas.getByRole('button',{name,exact:true});
  const name=studio.getByRole('textbox',{name:'Topic name'});
  const save=p.getByRole('button',{name:'Save in this tab',exact:true});
  async function named(value){await name.fill(value);await name.press('Enter');await node(value).waitFor();}
  async function currentMap(){
    await save.click();
    return p.evaluate(()=>JSON.parse(sessionStorage.getItem('unipedia:mind-map-workshop:v1:guest')));
  }
  async function drag(from,to){
    await studio.getByRole('button',{name:'Fit map',exact:true}).click();
    await p.waitForTimeout(250);
    const a=await node(from).boundingBox(),b=await node(to).boundingBox();
    assert(a&&b);await p.mouse.move(a.x+a.width/2,a.y+a.height/2);await p.mouse.down();
    await p.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:14});await p.mouse.up();
  }
  await node('Central idea').press('Tab');
  assert(await name.evaluate(el=>document.activeElement===el));
  await named('Alpha');
  await node('Alpha').press('Enter');
  await named('Beta');
  await node('Alpha').press('Tab');
  await named('Alpha child');
  await node('Alpha child').press('F2');
  assert(await name.evaluate(el=>document.activeElement===el));
  await named('Grandchild');
  await node('Beta').press('Escape');
  assert(await studio.getByRole('button',{name:'Fit map',exact:true}).evaluate(el=>document.activeElement===el));
  let graph=await currentMap(),id=(text)=>graph.nodes.find(n=>n.label===text).id;
  const root=id('Central idea'),alpha=id('Alpha'),beta=id('Beta'),child=id('Grandchild');
  const edge=(x,y)=>graph.edges.some(e=>e.source===x&&e.target===y);
  assert(edge(root,alpha)&&edge(root,beta)&&edge(alpha,child));
  await drag('Alpha','Beta');
  graph=await currentMap();
  assert(edge(beta,alpha)&&edge(alpha,child)&&!edge(root,alpha));
  await drag('Beta','Grandchild');
  graph=await currentMap();
  assert(edge(root,beta)&&edge(beta,alpha)&&edge(alpha,child)&&!edge(child,beta));
  console.log('PASS Tab child, Enter sibling, F2 rename, Escape escape hatch, branch reparent preserves descendants, cycle rejected');
 }finally{await b.close();}
}finally{await a.stop();}
