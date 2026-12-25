import 'dotenv/config'; import mongoose from 'mongoose'; import bcrypt from 'bcryptjs'; import {User,Host} from './models.js'; import {CONFIG} from './config.js';
await mongoose.connect(process.env.MONGODB_URI);
const adminEmail=(process.env.ADMIN_EMAIL||'admin@nimbuslab.local').toLowerCase();const tenantEmail=(process.env.TENANT_EMAIL||'student@nimbuslab.local').toLowerCase();
for(const [email,password,name,role,tenantId] of [[adminEmail,process.env.ADMIN_PASSWORD||'ChangeThisAdmin123!','NimbusLab Admin','admin','admin'],[tenantEmail,process.env.TENANT_PASSWORD||'ChangeThisTenant123!',process.env.TENANT_NAME||'ABES Demo Tenant','tenant','demo-tenant']]){await User.updateOne({email},{$set:{email,name,role,tenantId,passwordHash:await bcrypt.hash(password,10)}},{upsert:true});}
if(await Host.countDocuments()===0){for(let i=1;i<=CONFIG.hostCount;i++)await Host.create({hostNo:i,name:`Host-${String(i).padStart(2,'0')}`,physicalCores:CONFIG.coresPerHost,ramGb:CONFIG.ramGbPerHost,vcpuCapacity:Math.floor(CONFIG.coresPerHost*CONFIG.cpuOvercommit),status:'online'});}
console.log('Seed complete. Demo admin:',adminEmail,'Demo tenant:',tenantEmail);await mongoose.disconnect();
