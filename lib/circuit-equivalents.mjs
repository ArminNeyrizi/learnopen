// Deterministic DC divider lab; SRTC state and constraint inspired by ViviDoc.
// All resistances are positive, current is defined from terminal a to b.
export const equivalentDefaults = Object.freeze({voltage:12,r1:4,r2:8,load:6,port:'loaded'});
export function circuitEquivalents({voltage,r1,r2,load,port}) {
  if (!Number.isFinite(voltage) || ![r1,r2,load].every(x=>Number.isFinite(x)&&x>0) || !['open','loaded','short'].includes(port)) throw new RangeError('Invalid lab state');
  const rth=1/(1/r1+1/r2), vth=voltage*r2/(r1+r2), isc=voltage/r1;
  const originalVoltage=port==='short'?0:(voltage/r1)/(1/r1+1/r2+(port==='loaded'?1/load:0));
  const originalCurrent=port==='open'?0:port==='short'?isc:originalVoltage/load;
  const theveninCurrent=port==='open'?0:port==='short'?vth/rth:vth/(rth+load);
  const theveninVoltage=port==='open'?vth:port==='short'?0:theveninCurrent*load;
  const nortonCurrent=port==='open'?0:port==='short'?isc:isc*rth/(rth+load);
  const nortonVoltage=port==='short'?0:port==='open'?isc*rth:nortonCurrent*load;
  const power=port==='loaded'?originalVoltage*originalCurrent:0;
  return {vth,rth,isc,originalVoltage,originalCurrent,theveninVoltage,theveninCurrent,nortonVoltage,nortonCurrent,power};
}
