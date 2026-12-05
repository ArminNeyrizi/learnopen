import {test} from 'node:test';
import assert from 'node:assert/strict';
import {circuitEquivalents,equivalentDefaults} from '../lib/circuit-equivalents.mjs';
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,`${a} != ${b}`);
test('default divider has correct equivalent and load values',()=>{
 const x=circuitEquivalents(equivalentDefaults);
 close(x.vth,8);close(x.rth,8/3);close(x.isc,3);close(x.originalCurrent,12/13);close(x.originalVoltage,72/13);close(x.power,864/169);
});
test('SRTC invariant: all three representations agree under open, loaded and short conditions',()=>{
 for(const voltage of [0,1,12,30,-12])for(const r1 of [1,4,30])for(const r2 of [1,8,30])for(const load of [1,6,30])for(const port of ['open','loaded','short']){
  const x=circuitEquivalents({voltage,r1,r2,load,port});
  close(x.vth,x.isc*x.rth);close(x.originalVoltage,x.theveninVoltage);close(x.originalVoltage,x.nortonVoltage);close(x.originalCurrent,x.theveninCurrent);close(x.originalCurrent,x.nortonCurrent);
  if(port==='open'){close(x.originalCurrent,0);close(x.originalVoltage,x.vth);}
  if(port==='short'){close(x.originalVoltage,0);close(x.originalCurrent,x.isc);}
 }
});
test('rejects invalid physical state',()=>{
 for(const changes of [{r1:0},{r2:-1},{load:0},{voltage:Infinity},{port:'unknown'}])assert.throws(()=>circuitEquivalents({...equivalentDefaults,...changes}),RangeError);
});
