// Copyright (c) 2026, DonnC & contributors.
// Please see the AUTHORS file for details. All rights reserved.
// Use of this source code is governed by the MIT license that can be
// found in the LICENSE file at the repository root.
// SPDX-License-Identifier: MIT

const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');const path=require('node:path');
const assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({channel:'msedge',headless:true});try{
 const p=await b.newPage({viewport:{width:390,height:844}});p.setDefaultTimeout(10000);
 const url=pathToFileURL(path.join(__dirname,'-cdx-counter.html')).href;
 const act=a=>p.locator(`[data-action="${a}"]:visible`).first().click();
 await p.goto(url+'?fresh=1&seed=1&screen=mixed',{waitUntil:'domcontentloaded'});
 await p.locator('#mixed-usd').fill('5.00');await p.locator('#change-currency').selectOption('USD');await act('save-mixed');
 assert(await p.evaluate(()=>canReturn(s.last)),'New cash methods must be returnable');
 await p.evaluate(()=>{lastSale=s.last;navigate('return-items')});
 await p.locator('#return-qty-0').fill('1');await p.locator('#partial-reason').selectOption('wrong');
 assert.equal(await p.locator('#refund-currency').inputValue(),'USD');
 await p.locator('#refund-currency').selectOption('ZWG');
 assert.match(await p.locator('#refund-cash-error').innerText(),/ZWG/);assert(await p.locator('[data-action="return-review"]').isDisabled());
 await p.evaluate(()=>{s.zwg=5400;s.rateMinor=9900;drawPartialReturn();});
 assert.match(await p.locator('#partial-summary').innerText(),/ZWG 27.00/,'Use original rate, not current');
 await p.locator('#refund-currency').selectOption('split');await p.locator('#refund-usd-part').fill('0.40');
 assert.match(await p.locator('#partial-summary').innerText(),/ZWG 16.20/);
 await p.evaluate(()=>history.replaceState(null,'',location.pathname+'?screen=return-items'));await p.reload({waitUntil:'domcontentloaded'});
 assert.equal(await p.locator('#refund-usd-part').inputValue(),'0.40');
 await act('return-review');await p.locator('#approval-pin').fill('123456');await act('return-save');
 const r=await p.evaluate(()=>({cash:s.cash,zwg:s.zwg,amount:s.returnTotals[s.last.id].amount,entry:s.partialReturns[0]}));
 assert.equal(r.cash,7360);assert.equal(r.zwg,3780);assert.equal(r.amount,100);
 assert.deepEqual(r.entry.payouts,[{currency:'USD',amount:40},{currency:'ZWG',amount:1620}]);
 await p.evaluate(()=>actions['return-save']());assert.equal(await p.evaluate(()=>s.cash),7360);
 assert.equal(await p.evaluate(()=>s.last.items[0].qty),2,'Original receipt stays unchanged');
 await p.goto(url+'?fresh=1&catalog=fx-return-save-failure',{waitUntil:'domcontentloaded'});
 assert(await p.locator('[data-action="fx-return-retry"]').isVisible());
 assert.equal(await p.locator('.success-icon').count(),0);
 const failed=await p.evaluate(()=>({cash:s.cash,zwg:s.zwg,returns:s.partialReturns.length}));
 await p.evaluate(()=>{Storage.prototype.setItem=window.fxStorageWrite});await act('fx-return-retry');
 assert.deepEqual(await p.evaluate(()=>({cash:s.cash,zwg:s.zwg,returns:s.partialReturns.length})),failed);
 assert.match(await p.locator('h1').innerText(),/Return saved/);
 await p.goto(url+'?fresh=1&catalog=fx-return-review',{waitUntil:'domcontentloaded'});
 await p.locator('#approval-pin').fill('123456');await p.evaluate(()=>{s.zwg=0});await act('return-save');
 assert.match(await p.locator('#return-save-error').innerText(),/Not enough ZWG/);
 assert.equal(await p.evaluate(()=>s.partialReturns?.length||0),0);
 await p.goto(url+'?fresh=1&catalog=fx-return-short-zwg',{waitUntil:'domcontentloaded'});
 await act('fx-refund-cash');assert.equal(await p.evaluate(()=>page),'money-in');
 assert.equal(await p.locator('#cash-in-currency').inputValue(),'ZWG');
 await p.locator('#cash-in-amount').fill('25.00');await p.locator('#cash-in-kind').selectOption('float');
 const cashBefore=await p.evaluate(()=>s.cash);await act('cash-in-review');await act('cash-in-save');
 assert.equal(await p.evaluate(()=>s.zwg),2700);assert.equal(await p.evaluate(()=>s.cash),cashBefore);
 await act('cash-in-return');assert.equal(await p.locator('#return-qty-0').inputValue(),'1');
 assert(!(await p.locator('[data-action="return-review"]').isDisabled()));
 await p.goto(url+'?fresh=1&role=worker&catalog=fx-return-review',{waitUntil:'domcontentloaded'});
 assert(await p.locator('[data-action="return-save"]').isDisabled());
 await p.locator('#approval-pin').fill('111111');assert(await p.locator('[data-action="return-save"]').isDisabled());
 await p.evaluate(()=>{lastSale.who='Another cashier';navigate('return-items')});
 assert.equal(await p.locator('#refund-currency').count(),0);
 assert.deepEqual(await p.evaluate(()=>{
  s.role='owner';s.currency='USD';s.cash=100;s.zwg=1000;s.active=true;s.returnTotals={};s.returnDraft=null;
  const r={id:'cumulative',items:[{...initialProducts[0],qty:3,lineTotal:3}],amount:3,method:'ZWG cash',
    currency:'USD',who:s.name,rateMinor:2733,payments:[{currency:'ZWG',amount:82}],changePayments:[]};
  const result=[];for(let n=0;n<3;n++){
   Object.assign(returnDraft(r),{qty:['1'],restock:[false],reason:'wrong'});const plan=returnPlan(r);result.push(plan.zwg);
   s.returnTotals[r.id]={qty:[n+1],amount:n+1,kept:0,fxBase:n+1,fxPaid:result.reduce((a,b)=>a+b,0)};
  }return result;
 }),[27,28,27],'Repeated rounding must total the original 82 ZWG cents');
 console.log('PASS: refund allocation, original rate, recovery, roles, approval-time cash checks, cumulative rounding and once-only save retry.');
 let layouts=0;const ids=['choose','split','short-usd','short-zwg','review','saved','save-failure','missing-rate','cash-topup','cash-review'];
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 for(const [width,height] of [[320,740],[390,844],[768,1024],[1024,768]])for(const mode of ['','&theme=dark','&text=large']){
  await p.setViewportSize({width,height});for(const id of ids){
   await p.goto(url+'?fresh=1&catalog=fx-return-'+id+mode,{waitUntil:'domcontentloaded'});
   assert(!(await p.evaluate(()=>[...document.querySelectorAll('main,#dock,.app')].some(e=>e.scrollWidth>e.clientWidth+1))),id+' overflow '+width+mode);
   const dock=await p.locator('#dock').boundingBox();assert(dock.y+dock.height<=height+1);layouts++;
  }
 }
 for(const [device,width,height] of [['phone',390,844],['tablet',1024,768]]){
  await p.setViewportSize({width,height});for(const id of ['split','review','short-zwg','saved']){
   await p.goto(url+'?fresh=1&catalog=fx-return-'+id,{waitUntil:'domcontentloaded'});await p.evaluate(()=>document.fonts.ready);
   if(device==='phone'&&id!=='review'&&id!=='saved')await p.evaluate(()=>{const section=document.querySelector('.return-summary');screen.scrollTop+=section.getBoundingClientRect().top-screen.getBoundingClientRect().top;});
   await p.screenshot({path:path.join(__dirname,'-cdx-fx-refund-'+id+'-'+device+'.png')});
  }
 }
 assert.deepEqual(errors,[]);console.log('PASS: '+layouts+' layouts and 8 ignored local preview captures.');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exit(1)});
