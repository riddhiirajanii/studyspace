import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { requireAuth, signToken, setAuthCookie, type AuthedRequest } from '../lib/auth.js';
const router = Router();
const registerSchema = z.object({ name:z.string().trim().min(2).max(60), username:z.string().trim().min(3).max(20).regex(/^[a-zA-Z0-9_]+$/), email:z.string().email().max(254), password:z.string().min(8).max(72) });
const loginSchema = z.object({ email:z.string().email(), password:z.string().min(1) });
const safeUser = (u:any) => ({ id:u.id, name:u.name, username:u.username, email:u.email, avatarUrl:u.avatarUrl, createdAt:u.createdAt });
router.post('/register', async (req,res,next) => { 
  try { const data=registerSchema.parse(req.body); 
  const passwordHash=await bcrypt.hash(data.password,12); 
  const user = await prisma.user.create({
  data: {
    name: data.name,
    username: data.username,
    email: data.email,
    passwordHash,
    settings: {
      create: {}
    }
  }
});
setAuthCookie(res,signToken(user.id)); 
res.status(201).json({user:safeUser(user)}); } 
catch(e:any) { 
  if(e?.code==='P2002') return res.status(409).json({error:'That email or username is already in use.'}); 
  next(e); } 
});
router.post('/login', async(req,res,next)=>{try{const data=loginSchema.parse(req.body);const user=await prisma.user.findUnique({where:{email:data.email.toLowerCase()}});if(!user||!(await bcrypt.compare(data.password,user.passwordHash)))return res.status(401).json({error:'Email or password is incorrect.'});setAuthCookie(res,signToken(user.id));res.json({user:safeUser(user)});}catch(e){next(e);}});
router.post('/logout',(_req,res)=>{res.clearCookie('studyspace_token',{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/'});res.json({ok:true});});
router.get('/me',requireAuth,async(req:AuthedRequest,res,next)=>{try{const user=await prisma.user.findUnique({where:{id:req.userId!},include:{settings:true}});if(!user)return res.status(401).json({error:'Account not found.'});res.json({user:safeUser(user),settings:user.settings});}catch(e){next(e);}});
export default router;
