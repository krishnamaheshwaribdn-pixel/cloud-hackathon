import { Host, VM } from './models.js';
import { CONFIG } from './config.js';
export async function hostUsage(hostId){
  const vms=await VM.find({hostId,status:'Running'});
  return vms.reduce((a,v)=>({cpu:a.cpu+v.vcpu,ram:a.ram+v.ramGb}),{cpu:0,ram:0});
}
export async function placeVM(vcpu,ramGb,policy='best-fit'){
  const hosts=await Host.find({status:'online'}).sort({hostNo:1}); const candidates=[];
  for(const h of hosts){const used=await hostUsage(h._id);const freeCpu=h.vcpuCapacity-used.cpu,freeRam=h.ramGb-used.ram;
    if(freeCpu>=vcpu && freeRam>=ramGb)candidates.push({host:h,freeCpu,freeRam,score:(freeCpu-vcpu)+(freeRam-ramGb)});
  }
  if(!candidates.length){
    const all=await Promise.all(hosts.map(async h=>({name:h.name,usage:await hostUsage(h._id),host:h})));
    const maxRam=Math.max(0,...all.map(x=>x.host.ramGb-x.usage.ram));
    const maxCpu=Math.max(0,...all.map(x=>x.host.vcpuCapacity-x.usage.cpu));
    const reason=maxRam<ramGb?`no host has ${ramGb} GB free RAM`:`no host has ${vcpu} vCPU free (maximum available: ${maxCpu})`;
    throw new Error(reason);
  }
  candidates.sort((a,b)=>policy==='first-fit'?a.host.hostNo-b.host.hostNo:a.score-b.score);
  return candidates[0].host;
}
export async function logEvent(data){return (await import('./models.js')).Event.create(data);}
