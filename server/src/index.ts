import 'dotenv/config';
import http from 'node:http';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import { Server } from 'socket.io';
import authRoutes from './routes/auth.js';
import sessionRoutes from './routes/sessions.js';
import roomRoutes from './routes/rooms.js';
import socialRoutes from './routes/social.js';
import { prisma } from './lib/prisma.js';
import { setRealtimeServer } from './lib/realtime.js';
import { notFound,errorHandler } from './middleware/errors.js';
import { validationError } from './middleware/validate.js';
import path from 'node:path';

const app=express();const server=http.createServer(app);const origin=process.env.CLIENT_ORIGIN||'http://localhost:5173';
app.use(helmet());app.use(cors({origin,credentials:true}));app.use(express.json({limit:'32kb'}));app.use(cookieParser());
app.get('/health',(_req,res)=>res.json({ok:true,service:'studyspace-api'}));
app.use('/api/auth',rateLimit({windowMs:15*60*1000,limit:30,standardHeaders:true,legacyHeaders:false}),authRoutes);
app.use('/api/sessions',sessionRoutes);app.use('/api/rooms',roomRoutes);app.use('/api',socialRoutes);app.use(validationError);app.use(notFound);app.use(errorHandler);
if (process.env.NODE_ENV === 'production') {
  const clientDist = path.resolve(process.cwd(), '../client/dist');

  app.use(express.static(clientDist));

  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) {
      return next();
    }

    res.sendFile(
      path.join(clientDist, 'index.html'),
      (err) => {
        if (err) next(err);
      }
    );
  });
}
const io=new Server(server,{cors:{origin,credentials:true}});
setRealtimeServer(io);
io.use((socket,next)=>{try{const raw=socket.handshake.headers.cookie||'';const token=raw.split(';').map(s=>s.trim()).find(s=>s.startsWith('studyspace_token='))?.split('=').slice(1).join('=');if(!token) return next(new Error('Unauthorized'));const payload=jwt.verify(decodeURIComponent(token),process.env.JWT_SECRET!) as jwt.JwtPayload;if(!payload.sub)return next(new Error('Unauthorized'));socket.data.userId=payload.sub;next();}catch{return next(new Error('Unauthorized'));}});
io.on('connection',socket=>{
  const userId=socket.data.userId as string;
  socket.join(`user:${userId}`);
  socket.on('room:join',async({roomId}:{roomId:string})=>{try{const membership=await prisma.roomParticipant.findFirst({where:{roomId,userId,leftAt:null}});if(!membership)return;socket.join(`room:${roomId}`);await prisma.roomParticipant.update({where:{id:membership.id},data:{lastSeenAt:new Date(),status:'AWAY'}});const participants=await prisma.roomParticipant.findMany({where:{roomId,leftAt:null},include:{user:{select:{id:true,name:true,username:true,avatarUrl:true}}}});const enriched=await Promise.all(participants.map(async p=>{const active=await prisma.studySession.findFirst({where:{userId:p.userId,status:{in:['ACTIVE','PAUSED']}},orderBy:{startedAt:'desc'}});return {...p,status:active?.status==='ACTIVE'?'STUDYING':active?.status==='PAUSED'?'PAUSED':'AWAY',activeSession:active?{id:active.id,subject:active.subject,startedAt:active.startedAt,activeSince:active.activeSince,accumulatedSeconds:active.accumulatedSeconds}:null};}));io.to(`room:${roomId}`).emit('room:presence',{participants:enriched});}catch(err){console.error(err);}});
  socket.on('room:heartbeat',async({roomId}:{roomId:string})=>{try{await prisma.roomParticipant.updateMany({where:{roomId,userId,leftAt:null},data:{lastSeenAt:new Date()}});}catch(err){console.error(err);}});
  socket.on('room:leave',({roomId}:{roomId:string})=>socket.leave(`room:${roomId}`));
  socket.on('disconnect',()=>{/* Presence expires separately. Disconnects never end persisted study sessions. */});
});
const presenceSweep=setInterval(async()=>{try{await prisma.roomParticipant.updateMany({where:{leftAt:null,lastSeenAt:{lt:new Date(Date.now()-90_000)},status:{not:'AWAY'}},data:{status:'AWAY'}});}catch(err){console.error('Presence sweep failed',err);}},30_000);
const port=Number(process.env.PORT||4000);
server.listen(port,()=>console.log(`StudySpace API listening on http://localhost:${port}`));
process.on('SIGINT',async()=>{await prisma.$disconnect();clearInterval(presenceSweep);server.close(()=>process.exit(0));});
