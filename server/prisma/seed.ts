import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
const prisma=new PrismaClient();
async function main(){
 const passwordHash=await bcrypt.hash('StudySpace123!',12);
 const demo=await prisma.user.upsert({where:{email:'demo@studyspace.local'},update:{},create:{name:'Alex Morgan',username:'alexm',email:'demo@studyspace.local',passwordHash,settings:{create:{weeklyGoalMinutes:600}}}});
 const sessions=await prisma.studySession.count({where:{userId:demo.id}});
 if(!sessions){for(let i=6;i>=1;i--){const start=new Date();start.setDate(start.getDate()-i);start.setHours(17,0,0,0);await prisma.studySession.create({data:{userId:demo.id,subject:['Mathematics','Physics','Reading'][i%3],status:'COMPLETED',startedAt:start,endedAt:new Date(start.getTime()+55*60000),accumulatedSeconds:(45+i)*60}});}}
 console.log('Seeded demo@studyspace.local / StudySpace123!');
}
main().catch(e=>{console.error(e);process.exit(1)}).finally(()=>prisma.$disconnect());
