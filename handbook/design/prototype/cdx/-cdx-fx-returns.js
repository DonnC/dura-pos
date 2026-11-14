// Copyright (c) 2026, DonnC & contributors.
// Please see the AUTHORS file for details. All rights reserved.
// Use of this source code is governed by the MIT license that can be
// found in the LICENSE file at the repository root.
// SPDX-License-Identifier: MIT

const isFxReturn=r=>!!r&&['USD cash','ZWG cash','Split cash'].includes(r.method);
function fxReturnChoice(r){
  const d=returnDraft(r);if(d.fxCurrency!==undefined)return d;
  const currencies=new Set([...(r.payments||[]),...(r.changePayments||[])]
    .filter(p=>p.amount>0).map(p=>p.currency));
  d.fxCurrency=currencies.size===1?[...currencies][0]:'';d.fxUsdPart='';return d;
}
function fxReturnPlan(r,p){
  const d=fxReturnChoice(r),rate=r.rateMinor;
  Object.assign(p,{payouts:[],cash:0,zwg:0,fxBase:0,rateMinor:rate});
  if(p.error)return p;
  if(r.currency!=='USD'||!Number.isSafeInteger(rate)||rate<=0||!r.payments?.length||
    [...r.payments,...(r.changePayments||[])].some(x=>!['USD','ZWG'].includes(x.currency)||
      !Number.isSafeInteger(x.amount)||x.amount<0)){
    p.error='The original cash amounts or rate are missing. Ask the owner to check this receipt.';return p;
  }
  if(!['USD','ZWG','split'].includes(d.fxCurrency)){
    p.error='Choose the currency to give back.';return p;
  }
  const usd=d.fxCurrency==='USD'?p.amount:d.fxCurrency==='ZWG'?0:parseCents(d.fxUsdPart);
  if(usd===null||usd>p.amount){p.error='Enter a USD part from 0 to '+money(p.amount)+'.';return p;}
  p.fxBase=p.amount-usd;
  // Cumulative rounding keeps repeated partial returns within the original value.
  p.zwg=roundRatio(BigInt((p.prior.fxBase||0)+p.fxBase)*BigInt(rate),100)-(p.prior.fxPaid||0);
  p.cash=usd;p.payouts=[{currency:'USD',amount:usd},{currency:'ZWG',amount:p.zwg}].filter(x=>x.amount>0);
  if(p.cash>s.cash)p.error='Not enough USD. Available: '+money(s.cash)+'. Choose another currency or ask the owner to add cash.';
  else if(p.zwg>s.zwg)p.error='Not enough ZWG. Available: '+money(s.zwg,'ZWG')+'. Choose another currency or ask the owner to add cash.';
  return p;
}
function fxRefundControls(r){
  if(!isFxReturn(r))return '';const d=fxReturnChoice(r);
  return '<div class="fx-refund-controls">'+select('refund-currency','Give the refund in',
    option('','Choose currency',!d.fxCurrency)+option('USD','USD',d.fxCurrency==='USD')+
    option('ZWG','ZWG',d.fxCurrency==='ZWG')+option('split','USD + ZWG',d.fxCurrency==='split'))+
    '<div id="refund-split">'+field('refund-usd-part','USD part of the refund',d.fxUsdPart,
      'inputmode="decimal" maxlength="16" placeholder="0.00"')+'</div>'+
    '<p class="micro">Agree the currency with the customer.</p>'+
    '<div id="refund-cash-recovery" hidden><p class="error" id="refund-cash-error" role="alert"></p>'+
    btn('fx-refund-cash','Add cash to till','text-button')+'</div></div>';
}
function fxOriginalPayment(r){
  return '<details class="fx-original"><summary>Original payment</summary>'+
    (r.payments||[]).filter(x=>x.amount>0).map(x=>line('Cash received',money(x.amount,x.currency))).join('')+
    (r.changePayments||[]).map(x=>line('Change given',money(x.amount,x.currency))).join('')+'</details>';
}
function drawFxRefund(p){
  const split=document.getElementById('refund-split');if(split)split.hidden=p.d.fxCurrency!=='split';
  const recovery=document.getElementById('refund-cash-recovery');
  if(recovery){recovery.hidden=!p.error.startsWith('Not enough');
    document.getElementById('refund-cash-error').textContent=recovery.hidden?'':p.error;}
}
actions['fx-refund-cash']=()=>{
  const p=returnPlan(lastSale);Object.assign(cashInDraft(),{
    currency:p.error.startsWith('Not enough ZWG')?'ZWG':'USD',returnSale:lastSale.id});
  save();navigate('money-in');
};
function fxRefundRows(p){
  return line('Refund value',money(p.amount))+
    p.payouts.map(x=>line('Cash to give back',money(x.amount,x.currency))).join('')+
    (Number.isSafeInteger(p.rateMinor)&&p.rateMinor>0?'<p class="micro">Receipt rate · USD 1.00 = '+money(p.rateMinor,'ZWG')+'</p>':'');
}
let fxReturnPending=null;
function finishFxReturn(p,r){
  if(!save()){fxReturnPending={p,r};drawFxReturnFailure();return;}
  fxReturnPending=null;clearTimeout(toastTimer);document.querySelector('#toast').classList.remove('visible');
  result('Return saved.',fxRefundRows(p)+line('Linked receipt',esc(r.id)),
    'receipt','View original receipt');
  screen.querySelector('.result-top .eyebrow')?.remove();
}
function drawFxReturnFailure(){
  clearTimeout(toastTimer);document.querySelector('#toast').classList.remove('visible');
  screen.innerHTML=heading('Return not saved.','Keep this screen open.','')+
    '<p class="error" role="alert">Retry saving before giving cash back. Don’t enter the return again.</p>'+
    fxRefundRows(fxReturnPending.p);
  primary('fx-return-retry','Retry saving');
}
actions['fx-return-retry']=()=>{if(fxReturnPending)finishFxReturn(fxReturnPending.p,fxReturnPending.r);};
const originalReturnReview=screens['return-review'];
screens['return-review']=()=>{if(fxReturnPending){drawFxReturnFailure();return;}originalReturnReview();};
