import { describe,it,expect } from 'vitest';
import { elapsedSeconds } from '../lib/duration.js';
describe('elapsedSeconds',()=>{
 it('adds elapsed wall time only for an active session',()=>{
  const startedAt=new Date(Date.now()-12_000);
  expect(elapsedSeconds({status:'ACTIVE',startedAt,accumulatedSeconds:30})).toBeGreaterThanOrEqual(41);
 });
 it('does not advance a paused or completed session',()=>{
  const startedAt=new Date(Date.now()-60_000);
  expect(elapsedSeconds({status:'PAUSED',startedAt,accumulatedSeconds:75})).toBe(75);
  expect(elapsedSeconds({status:'COMPLETED',startedAt,accumulatedSeconds:75})).toBe(75);
 });
});
