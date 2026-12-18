import axios from 'axios';
export const api=axios.create({baseURL:import.meta.env.VITE_API_URL||'http://localhost:4000/api',withCredentials:true,headers:{'Content-Type':'application/json'}});
api.interceptors.response.use(r=>r,e=>{const message=e?.response?.data?.error||'Something went wrong. Please try again.';return Promise.reject(new Error(message));});
export const formatDuration=(seconds:number)=>{const h=Math.floor(seconds/3600),m=Math.floor((seconds%3600)/60),s=seconds%60;return [h,m,s].map(v=>String(v).padStart(2,'0')).join(':')};
export const prettyTime=(seconds:number)=>{const h=Math.floor(seconds/3600),m=Math.floor((seconds%3600)/60);return h?`${h}h ${m}m`:`${m}m`};
