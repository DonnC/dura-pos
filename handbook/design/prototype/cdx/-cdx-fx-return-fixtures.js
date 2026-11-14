// Copyright (c) 2026, DonnC & contributors.
// Please see the AUTHORS file for details. All rights reserved.
// Use of this source code is governed by the MIT license that can be
// found in the LICENSE file at the repository root.
// SPDX-License-Identifier: MIT

// Fictional catalog inputs; never invoked by an ordinary return.
function prepareFxReturn(c){
  const r={id:'T-P1-S261113-0025',items:[{...initialProducts[0],qty:2,lineTotal:200},
    {...initialProducts[1],qty:1,lineTotal:150}],amount:350,method:'Split cash',currency:'USD',
    who:s.name,rateMinor:2700,payments:[{currency:'USD',amount:200},{currency:'ZWG',amount:8100}],
    changePayments:[{currency:'USD',amount:150}]};
  lastSale=r;s.last=r;s.history=[r];s.seedDay=false;s.cash=7100;s.zwg=13500;
  products()[0].stock=16;products()[1].stock=11;
  const d=returnDraft(r);Object.assign(d,{qty:['1','0'],restock:[true,false],reason:'wrong',
    fxCurrency:c.value==='choose'?'':c.value==='USD'?'USD':c.value==='ZWG'||c.value==='short-zwg'?'ZWG':'split',
    fxUsdPart:c.value==='invalid'?'2.00':'0.40'});
  if(c.value==='short-usd'){d.fxCurrency='USD';s.cash=20;}
  if(c.value==='short-zwg')s.zwg=200;
  if(c.value==='rate-changed')s.rateMinor=9900;
  if(c.value==='missing-rate')delete r.rateMinor;
  if(c.value==='completed'){
    s.returnTotals={[r.id]:{qty:[2,1],amount:350,kept:0,fxBase:350,fxPaid:9450}};
    s.refunds=[r.id];d.qty=['0','0'];
  }
  if(c.value.startsWith('cash-')){d.fxCurrency='ZWG';s.zwg=200;
    Object.assign(cashInDraft(),{currency:'ZWG',returnSale:r.id,amount:'25.00',kind:'float',baseline:200});}
  page=c.screen;render();
  if(c.value==='saved'||c.value==='save-failure'){
    if(c.value==='save-failure'){
      window.fxStorageWrite=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error('Fictional storage failure');};
    }
    document.querySelector('#approval-pin').value='123456';actions['return-save']();
  }
}
