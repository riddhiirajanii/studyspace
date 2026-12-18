import type { Request,Response,NextFunction } from 'express';
import { ZodError } from 'zod';
export function validationError(err:unknown,_req:Request,res:Response,next:NextFunction){
 if(err instanceof ZodError)return res.status(400).json({error:'Please check the information you entered.',details:err.issues.map(i=>({field:i.path.join('.'),message:i.message}))});
 next(err);
}
