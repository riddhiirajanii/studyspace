export function elapsedSeconds(session:{status:string;startedAt:Date;activeSince?:Date|null;accumulatedSeconds:number}){
  return session.accumulatedSeconds+(session.status==='ACTIVE'?Math.max(0,Math.floor((Date.now()-(session.activeSince??session.startedAt).getTime())/1000)):0);
}
