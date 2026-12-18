import type { Server } from 'socket.io';
import { prisma } from './prisma.js';
let io:Server|undefined;
export function setRealtimeServer(server:Server){io=server;}
export function broadcastNotification(userId:string,notification:unknown){io?.to(`user:${userId}`).emit('notification:new',notification);}
export async function broadcastStudyStatus(userId:string,status:'STUDYING'|'PAUSED'|'AWAY',session?:{id:string;subject:string|null;startedAt:Date;activeSince:Date|null;accumulatedSeconds:number}|null){
 if(!io)return;
 const memberships=await prisma.roomParticipant.findMany({where:{userId,leftAt:null},select:{roomId:true}});
 const payload={userId,status,session:session?{id:session.id,subject:session.subject,startedAt:session.startedAt,activeSince:session.activeSince,accumulatedSeconds:session.accumulatedSeconds}:null};
 for(const membership of memberships)io.to(`room:${membership.roomId}`).emit('room:study-status',payload);
}
