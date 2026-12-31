window.__ROTABOARD_CONFIG_READY.then(() => {
(()=>{
"use strict";
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const iconPaths={
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  package:'<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="M3 8v9l9 5 9-5V8M12 13v9"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
  repeat:'<path d="m17 2 4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
  users:'<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
  settings:'<path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z"/><path d="m19.4 15 .1.1a1.7 1.7 0 0 1-2.4 2.4l-.1-.1a1.7 1.7 0 0 0-2.9 1.2v.2a1.7 1.7 0 0 1-3.4 0v-.2a1.7 1.7 0 0 0-2.9-1.2l-.1.1a1.7 1.7 0 0 1-2.4-2.4l.1-.1a1.7 1.7 0 0 0-1.2-2.9H4a1.7 1.7 0 0 1 0-3.4h.2a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a1.7 1.7 0 0 1 2.4-2.4l.1.1a1.7 1.7 0 0 0 2.9-1.2V2a1.7 1.7 0 0 1 3.4 0v.2a1.7 1.7 0 0 0 2.9 1.2l.1-.1a1.7 1.7 0 0 1 2.4 2.4l-.1.1a1.7 1.7 0 0 0 1.2 2.9h.2a1.7 1.7 0 0 1 0 3.4h-.2a1.7 1.7 0 0 0-1.2 2.9Z" transform="translate(0 1) scale(.92)"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  chevron:'<path d="m9 18 6-6-6-6"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  left:'<path d="m15 18-6-6 6-6"/>',
  right:'<path d="m9 18 6-6-6-6"/>',
  more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  upload:'<path d="M12 16V4m-5 5 5-5 5 5"/><path d="M4 16v4h16v-4"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  building:'<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M9 21V8h6v13M7 8h.01M17 8h.01M7 12h.01M17 12h.01M7 16h.01M17 16h.01"/>',
  chart:'<path d="M4 19V5M4 19h17"/><path d="m7 15 4-4 3 2 6-7"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  shield:'<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/>',
  coffee:'<path d="M4 8h13v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8Z"/><path d="M17 10h2a2 2 0 0 1 0 4h-2M8 3c-1 1 1 1 0 3m5-3c-1 1 1 1 0 3"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  logout:'<path d="M10 17l5-5-5-5M15 12H3"/><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"/>',
  edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/>',
  trash:'<path d="M3 6h18M8 6V4h8v2m3 0-1 15H6L5 6m4 4v7m6-7v7"/>',
  calendarPlus:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18m9 4v6m-3-3h6"/>',
  filter:'<path d="M4 6h16M7 12h10m-7 6h4"/>',
  arrowUpRight:'<path d="M7 17 17 7M7 7h10v10"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>',
  help:'<circle cx="12" cy="12" r="9"/><path d="M9.6 9a2.5 2.5 0 1 1 4.5 1.5c-.9 1.1-2.1 1.3-2.1 3M12 17h.01"/>',
  send:'<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>',
  lock:'<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>',
  close:'<path d="m18 6-12 12M6 6l12 12"/>',
  checkCircle:'<circle cx="12" cy="12" r="9"/><path d="m8 12 2.5 2.5L16 9"/>',
  alert:'<path d="M10.3 3.9 2.7 17a2 2 0 0 0 1.7 3h15.2a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4m0 4h.01"/>'
};
const icon=(name,size=16)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name]||iconPaths.info}</svg>`;
const brandMark=`<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6 7h13.5a6.5 6.5 0 0 1 0 13H6V7Z" stroke="white" stroke-width="3" stroke-linejoin="round"/><path d="M6 14h12M6 21h16" stroke="white" stroke-width="3" stroke-linecap="round"/><path d="M19 20.5 25 26" stroke="#c9d7ff" stroke-width="3" stroke-linecap="round"/></svg>`;
const mondayOf=(d)=>{const x=new Date(d);x.setHours(0,0,0,0);x.setDate(x.getDate()-((x.getDay()+6)%7));return x};
const startWeek=mondayOf(new Date());const plusDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const fmtDay=(d,opts={weekday:'short',month:'short',day:'numeric'})=>new Date(d+'T12:00:00').toLocaleDateString('en-US',opts);
const fmtDateRange=(a,b)=>`${fmtDay(a,{month:'short',day:'numeric'})} – ${fmtDay(b,{month:'short',day:'numeric',year:'numeric'})}`;
const time12=t=>{const [h,m]=t.split(':').map(Number);return `${h%12||12}:${String(m).padStart(2,'0')} ${h<12?'AM':'PM'}`};
const initials=n=>(n||'U').split(/\s+/).map(p=>p[0]).join('').slice(0,2).toUpperCase();
const escapeHTML=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>`${Date.now().toString(36)}${Math.random().toString(36).slice(2,7)}`;
const days=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const seedPeople=[
 {id:'u1',name:'Alex Johnson',role:'Owner',department:'Management',email:'alex@riverside.cafe',active:true,canSwap:false,avatar:null},
 {id:'u2',name:'Emma Wilson',role:'Barista',department:'Front of house',email:'emma@riverside.cafe',active:true,canSwap:true,avatar:null},
 {id:'u3',name:'Daniel Kim',role:'Barista',department:'Front of house',email:'daniel@riverside.cafe',active:true,canSwap:true,avatar:null},
 {id:'u4',name:'Sarah Davis',role:'Cashier',department:'Front of house',email:'sarah@riverside.cafe',active:true,canSwap:true,avatar:null},
 {id:'u5',name:'Ayesha Rahman',role:'Service',department:'Floor team',email:'ayesha@riverside.cafe',active:true,canSwap:true,avatar:null},
 {id:'u6',name:'Rafi Islam',role:'Service',department:'Floor team',email:'rafi@riverside.cafe',active:true,canSwap:true,avatar:null}
];
const seedAccounts=[{id:'acc-demo-manager',email:'alex@riverside.cafe',role:'manager',personId:'u1',passwordHash:'',demo:true},{id:'acc-demo-emma',email:'emma@riverside.cafe',role:'staff',personId:'u2',passwordHash:'',demo:true},{id:'acc-demo-daniel',email:'daniel@riverside.cafe',role:'staff',personId:'u3',passwordHash:'',demo:true},{id:'acc-demo-sarah',email:'sarah@riverside.cafe',role:'staff',personId:'u4',passwordHash:'',demo:true}];

const seedShifts=[
 [0,'08:00','16:00','Barista','Emma Wilson'],[0,'10:00','18:00','Cashier','Sarah Davis'],
 [1,'08:00','16:00','Barista','Daniel Kim'],[2,'09:00','17:00','Barista','Emma Wilson'],[2,'14:00','22:00','Service','Ayesha Rahman'],
 [3,'10:00','18:00','Cashier','Sarah Davis'],[4,'09:00','17:00','Barista',null],[4,'14:00','22:00','Service','Rafi Islam'],
 [5,'08:00','16:00','Barista','Emma Wilson'],[5,'10:00','18:00','Barista','Daniel Kim'],[5,'08:00','16:00','Barista','Alex Johnson'],
 [5,'14:00','22:00','Service','Ayesha Rahman'],[6,'09:00','17:00','Cashier','Sarah Davis'],[6,'08:00','16:00','Barista','Emma Wilson']
].map((a,i)=>({id:'s'+(i+1),date:iso(plusDays(startWeek,a[0])),start:a[1],end:a[2],role:a[3],employee:a[4],status:'published',location:'Riverside Café'}));
const seedRequests=[
 {id:'r1',shiftId:'s12',type:'exchange',requester:'Ayesha Rahman',claimant:'Rafi Islam',requestedShiftId:'s8',status:'claimed',note:'Could we exchange these Saturday shifts?',createdAt:Date.now()-7200000},
 {id:'r2',shiftId:'s9',type:'cover',requester:'Emma Wilson',claimant:'Daniel Kim',requestedShiftId:null,status:'claimed',note:'I have an appointment that afternoon.',createdAt:Date.now()-10800000},
 {id:'r3',shiftId:'s10',type:'cover',requester:'Daniel Kim',claimant:null,requestedShiftId:null,status:'open',note:'Looking for someone to cover this shift.',createdAt:Date.now()-18000000},
 {id:'r4',shiftId:'s7',type:'open',requester:'Alex Johnson',claimant:null,requestedShiftId:null,status:'open',note:'Additional coverage needed.',createdAt:Date.now()-86400000},
 {id:'r5',shiftId:'s1',type:'cover',requester:'Emma Wilson',claimant:'Daniel Kim',requestedShiftId:null,status:'approved',note:'',createdAt:Date.now()-172800000},
 {id:'r6',shiftId:'s3',type:'exchange',requester:'Daniel Kim',claimant:'Emma Wilson',requestedShiftId:'s4',status:'declined',note:'',reason:'Coverage requirements would not be met.',createdAt:Date.now()-259200000}
];
const seedNotifications=[
 {id:'n1',title:'Swap request needs review',body:'Ayesha Rahman and Rafi Islam have a shift exchange waiting for approval.',time:'12 min ago',kind:'swap',unread:true},
 {id:'n2',title:'A shift was claimed',body:'Daniel Kim has offered to cover Emma Wilson’s Friday shift.',time:'48 min ago',kind:'team',unread:true},
 {id:'n3',title:'Schedule published',body:'The weekly schedule has been published for your team.',time:'Yesterday',kind:'calendar',unread:false},
 {id:'n4',title:'Welcome to Rotaboard',body:'Your workspace is ready. Invite your team to get started.',time:'2 days ago',kind:'info',unread:false}
];
const inventorySeedItems=[
 {id:'inv-beans',sku:'BEANS-001',name:'House coffee beans',category:'Coffee',unit:'kg',lowStockThreshold:5,isActive:true},
 {id:'inv-cups',sku:'CUP-12OZ',name:'12 oz takeaway cups',category:'Packaging',unit:'pcs',lowStockThreshold:150,isActive:true},
 {id:'inv-oat',sku:'OAT-1L',name:'Oat milk 1 L',category:'Dairy alternatives',unit:'carton',lowStockThreshold:12,isActive:true}
];
const inventorySeedMovements=[
 {id:'im-1',itemId:'inv-beans',branchId:'b1',movementType:'opening',quantityDelta:18,reason:'Initial demo opening balance',createdAt:'2026-12-01T08:00:00.000Z'},
 {id:'im-2',itemId:'inv-beans',branchId:'b1',movementType:'receive',quantityDelta:12,reason:'Demo supplier delivery',createdAt:'2026-12-10T08:00:00.000Z'},
 {id:'im-3',itemId:'inv-cups',branchId:'b1',movementType:'opening',quantityDelta:500,reason:'Initial demo opening balance',createdAt:'2026-12-01T08:00:00.000Z'},
 {id:'im-4',itemId:'inv-oat',branchId:'b1',movementType:'opening',quantityDelta:10,reason:'Initial demo opening balance',createdAt:'2026-12-01T08:00:00.000Z'}
];
const defaults={page:'overview',role:'manager',sessionUserId:null,authMode:'login',accounts:seedAccounts,invites:[],staffViewUserId:'u2',weekOffset:0,selectedDate:iso(plusDays(startWeek,0)),scheduleView:'week',requestFilter:'all',filterRole:'All roles',profile:{name:'Alex Johnson',title:'Workspace owner',email:'alex@riverside.cafe',phone:'+1 (555) 010-0101',timezone:'America/New_York',language:'English',avatar:null},workspace:{name:'Riverside Café',timezone:'America/New_York',industry:'Hospitality',weekStarts:'Monday',currencyCode:'USD'},prefs:{schedule:true,requests:true,reminders:true,summary:false,email:false,push:false},availability:{},staff:seedPeople.map(p=>({...p,hourlyRate:p.hourlyRate||12})),shifts:seedShifts,requests:seedRequests,notifications:seedNotifications,integrations:{google:false,microsoft:false,apple:false,slack:false,whatsapp:false},attendance:[],leaves:[],tasks:[],inventoryItems:inventorySeedItems,inventoryMovements:inventorySeedMovements,inventoryBalances:null,inventoryBranchFilter:'all',inventorySearch:'',branches:[{id:'b1',name:'Riverside Café',address:'Main branch',active:true}],audit:[],overtimeThreshold:40,overtimeMultiplier:1.5,searchOpen:false};
let state=structuredClone(defaults);let modal=null;let storageWarningShown=false;
function load(){try{const saved=JSON.parse(localStorage.getItem('rotaboard-professional-v1')||'null');if(saved){state={...defaults,...saved,profile:{...defaults.profile,...saved.profile},workspace:{...defaults.workspace,...saved.workspace},prefs:{...defaults.prefs,...saved.prefs},integrations:{...defaults.integrations,...saved.integrations}};for(const k of ['attendance','leaves','tasks','branches','audit','inventoryItems','inventoryMovements'])if(!Array.isArray(state[k]))state[k]=defaults[k].slice();if(!Array.isArray(state.staff))state.staff=seedPeople.map(p=>({...p,hourlyRate:12}));state.staff=state.staff.map(p=>({...p,hourlyRate:Number(p.hourlyRate)||12,removed:!!p.removed}));if(!Array.isArray(state.branches)||!state.branches.length)state.branches=defaults.branches.slice();}}catch(e){console.warn('Local demo state could not be loaded',e)}}
function persist(){try{const payload=state?.cloud?{page:state.page,weekOffset:state.weekOffset,selectedDate:state.selectedDate,scheduleView:state.scheduleView,requestFilter:state.requestFilter,filterRole:state.filterRole,availabilityPerson:state.availabilityPerson,inventoryBranchFilter:state.inventoryBranchFilter,inventorySearch:state.inventorySearch,overtimeThreshold:state.overtimeThreshold,overtimeMultiplier:state.overtimeMultiplier,profile:{language:state.profile?.language||'English'}}:state;localStorage.setItem(storeKey(),JSON.stringify(payload))}catch(e){console.warn('Local storage is unavailable or full',e);if(!storageWarningShown){storageWarningShown=true;toast('Browser storage is unavailable. Demo changes may not persist after refresh.','warning')}}}
load();

/* ===== Supabase connection (Step 2: Auth + workspace + invites) ===== */
// Buyer configuration lives in Web App/config.js (copy config.example.js first).
// Keep real project values out of public repositories and never use a admin secret key here.
const ROTABOARD_CONFIG = window.ROTABOARD_CONFIG || {};
const SUPABASE_URL = String(ROTABOARD_CONFIG.supabaseUrl || 'YOUR_SUPABASE_URL').trim();
const SUPABASE_KEY = String(ROTABOARD_CONFIG.supabaseAnonKey || ROTABOARD_CONFIG.supabasePublishableKey || 'YOUR_SUPABASE_ANON_KEY').trim();
// 'link' uses Supabase confirmation links; 'otp' uses the 6-digit email verification flow.
const AUTH_MODE = String(ROTABOARD_CONFIG.authMode || 'link').toLowerCase();
if(!['link','otp'].includes(AUTH_MODE)) throw new Error("AUTH_MODE must be 'link' or 'otp'.");
// Enable only after deploying the optional invitation Edge Function and setting its secrets.
const INVITATION_EMAIL_ENABLED = ROTABOARD_CONFIG.invitationEmailEnabled === true;
const SUPABASE_CONFIGURED=/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(SUPABASE_URL)&&/^(sb_publishable_[A-Za-z0-9_-]+|eyJ[A-Za-z0-9_.-]+)$/.test(SUPABASE_KEY);
const sb=(SUPABASE_CONFIGURED&&window.supabase&&window.supabase.createClient)?window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{persistSession:true,autoRefreshToken:true}}):null;
function storeKey(){return state&&state.cloud?'rotaboard-cloud-v1-'+state.cloud.userId:'rotaboard-professional-v1'}
function pendingKey(email){return 'rotaboard-pending-'+email}
function otpChallengeKey(){return 'rotaboard-otp-challenge'}
function saveOtpChallenge(email,extra={}){try{const old=readOtpChallenge()||{};const normalized=String(email||old.email||'').trim().toLowerCase();localStorage.setItem(otpChallengeKey(),JSON.stringify({...old,...extra,email:normalized,type:'signup',createdAt:old.email===normalized?(old.createdAt||Date.now()):Date.now()}))}catch(e){}}
function readOtpChallenge(){try{return JSON.parse(localStorage.getItem(otpChallengeKey())||'null')}catch(e){return null}}
if (AUTH_MODE === 'otp' && readOtpChallenge()) state.authMode = 'verify';
else if (AUTH_MODE === 'link') clearOtpChallenge();
function clearOtpChallenge(){try{localStorage.removeItem(otpChallengeKey())}catch(e){}}
function savePending(email,obj){try{localStorage.setItem(pendingKey(email),JSON.stringify(obj))}catch(e){}}
function takePending(email){try{const v=JSON.parse(localStorage.getItem(pendingKey(email))||'null');localStorage.removeItem(pendingKey(email));return v}catch(e){return null}}
function friendlyAuthError(err){const m=String(err&&err.message||err||'Something went wrong');if(/invalid login/i.test(m))return 'Incorrect email or password.';if(/not confirmed/i.test(m))return 'Please confirm your email first, then sign in.';if(/already registered/i.test(m))return 'This email already has an account. Please sign in.';if(/password should be/i.test(m))return 'Password is too short. Use at least 8 characters.';if(/rate limit/i.test(m))return 'Too many attempts. Please wait a minute and try again.';return m}
async function fetchMembership(userId){const {data,error}=await sb.from('workspace_members').select('workspace_id,role,job_title,status,workspaces(id,name,timezone,industry,week_starts,currency_code)').eq('user_id',userId).eq('status','active').order('joined_at',{ascending:false}).limit(1);if(error){toast(error.message,'error');return null}return (data&&data[0]&&data[0].workspaces)?data[0]:null}
async function enterCloud(user){
  const email=String(user.email||'').toLowerCase();
  const pending=takePending(email);
  if(pending){
    try{
      if(pending.type==='workspace'){const {data:workspaceId,error}=await sb.rpc('create_workspace',{p_name:pending.name,p_timezone:pending.timezone||'Asia/Dhaka',p_currency_code:pending.currencyCode||'USD'});if(error)throw error;const {error:industryError}=await sb.from('workspaces').update({industry:pending.industry||'Other'}).eq('id',workspaceId);if(industryError)throw industryError}
      else if(pending.type==='invite'){const {error}=await sb.rpc('accept_workspace_invite',{p_code:pending.code});if(error)throw error}
    }catch(e){toast(friendlyAuthError(e),'error')}
  }
  const mem=await fetchMembership(user.id);
  if(!mem){toast('This account has no workspace yet. Create a business workspace or join with an invite code.','error');try{await sb.auth.signOut()}catch(e){}state.authMode='login';render();return}
  await hydrateCloud(user,mem,email);
}
async function hydrateCloud(user,mem,email){
  const {data:members}=await sb.from('workspace_members').select('user_id,role,job_title,status').eq('workspace_id',mem.workspace_id).eq('status','active');
  const ids=(members||[]).map(m=>m.user_id);
  const {data:profs}=await sb.from('profiles').select('id,full_name,phone,timezone').in('id',ids.length?ids:[user.id]);
  const pm=Object.fromEntries((profs||[]).map(p=>[p.id,p]));
  let local=null;try{local=JSON.parse(localStorage.getItem('rotaboard-cloud-v1-'+user.id)||'null')}catch(e){}
  const w=mem.workspaces;
  const base=structuredClone(defaults);
  base.shifts=[];base.requests=[];base.attendance=[];base.leaves=[];base.audit=[];base.invites=[];base.availability={};
  base.branches=[{id:'b1',name:w.name,address:'Main branch',active:true}];
  base.notifications=[{id:uid(),title:'Workspace ready',body:`${w.name} is connected. Invite your team to get started.`,time:'Just now',kind:'info',unread:true}];
  state={...base,...(local||{})};
  const me=pm[user.id]||{};
  const isMgr=mem.role!=='staff';
  state.cloud={userId:user.id,workspaceId:mem.workspace_id,memberRole:mem.role};
  state.workspace={...base.workspace,name:w.name,timezone:w.timezone,industry:w.industry,weekStarts:w.week_starts,currencyCode:w.currency_code||'USD'};
  state.profile={...base.profile,...((local&&local.profile)||{}),name:me.full_name||email.split('@')[0],email,phone:me.phone||'',timezone:me.timezone||'Asia/Dhaka',title:mem.job_title||'',avatar:(local&&local.profile&&local.profile.avatar)||null};
  const oldStaff=(local&&Array.isArray(local.staff))?local.staff:[];
  state.staff=(members||[]).map(m=>{const old=oldStaff.find(x=>x.id===m.user_id)||{};return {id:m.user_id,name:(pm[m.user_id]&&pm[m.user_id].full_name)||'Team member',role:m.job_title||m.role,department:m.role==='staff'?'Team':'Management',email:m.user_id===user.id?email:(old.email||''),active:true,canSwap:m.role==='staff',avatar:null,hourlyRate:Number(old.hourlyRate)||12,removed:false}});
  state.accounts=[{id:'sb:'+user.id,email,role:isMgr?'manager':'staff',personId:user.id,demo:false}];
  state.sessionUserId='sb:'+user.id;state.role=isMgr?'manager':'staff';state.staffViewUserId=user.id;state.page='overview';state.authMode='login';
  persist();render();toast(`Signed in to ${w.name}.`);
}
function resetToDemo(){state=structuredClone(defaults);load();state.cloud=null;state.sessionUserId=null;state.authMode='login';state.page='overview';render()}
async function signOutCloud(){persist();resetToDemo();try{await sb.auth.signOut()}catch(e){}}
async function createCloudInvite(data){
  try {
    rbNeedCloud();
    if(!isManager()) throw new Error('Manager permission is required.');
    const email=String(data.email||'').trim().toLowerCase();
    const name=String(data.name||'').trim();
    if(!name || !email) throw new Error('Enter the team member name and invited email address.');
    const role=data.role==='Manager'?'manager':'staff';
    if(INVITATION_EMAIL_ENABLED){
      const {error:mailError}=await sb.functions.invoke('send-workspace-invite',{body:{workspace_id:state.cloud.workspaceId,email,role,job_title:data.role||'Staff'}});
      if(mailError) throw mailError;
      closeModal(); await rbRefreshCloud(true);
      showModal('Invitation email sent',`<div class="invite-code-panel"><strong>${escapeHTML(email)}</strong><p>An invitation email was sent. The recipient must use this exact email address when signing in. The invitation expires in 7 days.</p></div>`,{footer:false});
      return;
    }
    const {data:code,error}=await sb.rpc('create_workspace_invite',{p_workspace_id:state.cloud.workspaceId,p_email:email,p_role:role,p_job_title:data.role||'Staff'});
    if(error) throw error;
    closeModal(); await rbRefreshCloud(true);
    showModal('Invitation ready',`<div class="invite-code-panel"><strong>${escapeHTML(code)}</strong><p>Share this one-time code with ${escapeHTML(name)}. The invitee must register or sign in using <b>${escapeHTML(email)}</b>. The code is displayed only once. Automatic invitation email is disabled until configured.</p><button class="btn btn-outline" data-action="copy-invite" data-value="${escapeHTML(code)}">${icon('file')} Copy invitation code</button></div>`,{footer:false});
  } catch(error) { toast(rbCloudError(error),'error'); }
}
async function initCloud(){
  if(!sb)return;
  sb.auth.onAuthStateChange(ev=>{if(ev==='SIGNED_OUT'&&state.cloud)resetToDemo()});
  const {data}=await sb.auth.getSession();
  if(data&&data.session)await enterCloud(data.session.user);
}
if(!Array.isArray(state.accounts))state.accounts=seedAccounts.slice();if(!Array.isArray(state.invites))state.invites=[];
const currentAccount=()=>state.accounts.find(a=>a.id===state.sessionUserId)||null;
const currentName=()=>state.staff.find(p=>p.id===(currentAccount()?.personId||state.staffViewUserId))?.name||state.profile.name;
const currentName_UNUSED=()=>state.role==='manager'?state.profile.name:(state.staff.find(p=>p.id===state.staffViewUserId)?.name||'Emma Wilson');
const currentPerson=()=>state.staff.find(p=>p.name===currentName())||state.staff[0];
const person=name=>state.staff.find(p=>p.name===name);
const shift=id=>state.shifts.find(s=>s.id===id);
const isManager=()=>state.role==='manager';
const activeRequests=()=>state.requests.filter(r=>['open','claimed'].includes(r.status));

const dateShifts=(date)=>state.shifts.filter(s=>s.date===date);
const localStamp=()=>new Date().toISOString();
const stampLabel=v=>v?new Date(v).toLocaleString([], {month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}):'—';
const hoursBetween=(a,b)=>Math.max(0,(new Date(b)-new Date(a))/3600000);
const shiftHours=s=>{if(!s)return 0;const [sh,sm]=s.start.split(':').map(Number),[eh,em]=s.end.split(':').map(Number);return Math.max(0,(eh*60+em-sh*60-sm)/60)};
function rbWorkspaceDate(date=new Date()){const tz=state.workspace?.timezone||'Asia/Dhaka';try{const parts=new Intl.DateTimeFormat('en-CA',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date);const v=Object.fromEntries(parts.map(x=>[x.type,x.value]));return `${v.year}-${v.month}-${v.day}`}catch(_){return iso(date)}}
const weekRange=()=>{const [y,m,d]=rbWorkspaceDate().split('-').map(Number);const base=new Date(y,m-1,d,12,0,0,0);const weekday=base.getDay();const offset=state.workspace?.weekStarts==='Sunday'?weekday:(weekday+6)%7;base.setDate(base.getDate()-offset+(state.weekOffset||0)*7);const a=iso(base);return [a,iso(plusDays(base,6))]};
function logAudit(action,detail){state.audit=state.audit||[];state.audit.unshift({id:uid(),actor:currentName(),role:state.role,action,detail:String(detail||''),time:localStamp()});state.audit=state.audit.slice(0,400)}
function notify(title,body,kind='info'){state.notifications=state.notifications||[];state.notifications.unshift({id:uid(),title,body,time:'Just now',kind,unread:true});state.notifications=state.notifications.slice(0,150)}
function weekdayIndex(date){return (new Date(date+'T12:00:00').getDay()+6)%7}
function shiftConflicts(date,start,end,employee,excludeId=''){
 if(!employee)return [];
 const hits=[];
 state.shifts.filter(s=>s.employee===employee&&s.date===date&&s.id!==excludeId&&s.status!=='cancelled'&&s.start<end&&start<s.end).forEach(s=>hits.push(`Overlaps ${s.role} shift (${s.start}–${s.end})`));
 const v=state.availability?.[employee]?.[weekdayIndex(date)];if(v==='unavailable')hits.push('Marked unavailable on this weekday');
 
 (state.leaves||[]).filter(l=>l.employee===employee&&l.status==='approved'&&l.startDate<=date&&l.endDate>=date).forEach(l=>hits.push(`Approved leave: ${l.type} (${l.startDate} to ${l.endDate})`));
 return hits;
}
function employeeEntries(name,from='',to=''){return (state.attendance||[]).filter(a=>a.employee===name&&(!from||a.date>=from)&&(!to||a.date<=to))}
function totalWorkedHours(name,from='',to=''){return employeeEntries(name,from,to).reduce((sum,a)=>sum+(a.clockOut?hoursBetween(a.clockIn,a.clockOut):0),0)}
function estimatedPayroll(name,from,to){const p=person(name);const hours=totalWorkedHours(name,from,to),regular=Math.min(hours,state.overtimeThreshold||40),overtime=Math.max(0,hours-regular),rate=Number(p?.hourlyRate)||0;return {hours,regular,overtime,rate,gross:regular*rate+overtime*rate*(state.overtimeMultiplier||1.5)}}
function shiftWarnings(date,employee){if(!employee)return [];const v=state.availability?.[employee]?.[weekdayIndex(date)];return v==='limited'?['Limited availability is marked for this weekday. Confirm the employee can work these hours.']:[]}
function publishWeek(){if(!isManager())return;const [from,to]=weekRange();const drafts=state.shifts.filter(s=>s.date>=from&&s.date<=to&&s.status==='draft');if(!drafts.length){toast('There are no draft shifts to publish.');return}drafts.forEach(s=>s.status='published');notify('Weekly schedule published',`${drafts.length} shifts are now visible to the team.`,'calendar');logAudit('Published weekly schedule',`${drafts.length} shifts · ${from} to ${to}`);persist();render();toast(`${drafts.length} shifts published to the team.`)}

function avatar(personOrName,sizeClass=''){const p=typeof personOrName==='string'?person(personOrName):personOrName;const name=p?.name||String(personOrName||'User');const src=p?.avatar||(name===state.profile.name?state.profile.avatar:null);return `<span class="avatar ${sizeClass}">${src?`<img src="${src}" alt="${escapeHTML(name)} profile photo">`:escapeHTML(initials(name))}</span>`}
function status(s){return `<span class="status ${s}">${({open:'Open',claimed:'Claimed',pending:'Pending',approved:'Approved',declined:'Declined',cancelled:'Cancelled',draft:'Draft',published:'Published',inactive:'Inactive'})[s]||s}</span>`}
function navItem(page,label,ico,count){return `<button class="nav-item ${state.page===page?'active':''}" data-nav="${page}" aria-current="${state.page===page?'page':'false'}">${icon(ico)}<span class="nav-text">${label}</span>${count?`<span class="nav-count">${count}</span>`:''}</button>`}
function sidebar(){const pending=activeRequests().filter(r=>r.status==='claimed').length;const pendingLeave=(state.leaves||[]).filter(l=>l.status==='pending').length;return `<aside class="sidebar" id="sidebar"><a class="brand" href="#" data-nav="overview"><span class="brand-mark">${brandMark}</span><span class="brand-copy"><span class="brand-name">Rotaboard</span><span class="brand-caption">Workforce coordination</span></span></a><div class="nav-group"><div class="nav-label">Workspace</div><div class="nav-list">${navItem('overview','Overview','grid')}${navItem('schedule','Schedule','calendar')}${navItem('timeclock','Time clock','clock')}${navItem('leave','Leave management','file',pendingLeave||'')}${navItem('availability','Availability','sun')}${navItem('tasks','Tasks','clipboard-list',(state.tasks||[]).filter(t=>t.status!=='done'&&t.assignedToId===(state.cloud?.userId||currentAccount()?.personId)).length||'')}${navItem('inventory','Inventory','package')}${navItem('swaps','Shift swaps','repeat',activeRequests().length)}${isManager()?navItem('approvals','Approvals','check',pending):''}${navItem('team','Team','users')}</div></div><div class="nav-group"><div class="nav-label">Personal</div><div class="nav-list">${navItem('notifications','Notifications','bell',state.notifications.filter(n=>n.unread).length||'')}${navItem('profile','My profile','user')}</div></div>${isManager()?`<div class="nav-group"><div class="nav-label">Business</div><div class="nav-list">${navItem('reports','Reports & payroll','chart')}${navItem('branches','Locations','building')}${navItem('audit','Audit log','shield')}</div></div><div class="nav-group"><div class="nav-label">Administration</div><div class="nav-list">${navItem('settings','Workspace settings','settings')}${navItem('integrations','Integrations','globe')}</div></div>`:''}<div class="sidebar-spacer"></div><div class="workspace-mini"><div class="workspace-line"><span class="workspace-dot"></span><span class="workspace-title">${escapeHTML(state.workspace.name)}</span></div><div class="workspace-sub">${state.cloud?'Live Supabase workspace · Synced':'Demo workspace · Local data'}</div></div><div class="sidebar-user">${avatar(currentPerson())}<div class="user-copy"><div class="name">${escapeHTML(currentName())}</div><div class="role">${isManager()?'Workspace manager':'Team member'}</div></div><span class="more">${icon('more')}</span></div></aside>`}
function topbar(){return `<header class="topbar"><button class="mobile-menu" data-action="menu" aria-label="Open navigation">${icon('grid')}</button><div class="mobile-brand"><span class="brand-mark">${brandMark}</span>Rotaboard</div><button class="workspace-selector" data-action="workspace-menu"><span class="workspace-symbol">R</span>${escapeHTML(state.workspace.name)}${icon('down',13)}</button><div class="top-spacer"></div><div class="search-wrap"><div class="search-box">${icon('search')}<input id="globalSearch" type="search" placeholder="Search team, shifts..." autocomplete="off" aria-label="Search Rotaboard"><span class="tiny muted">⌘ K</span></div><div class="search-results" id="searchResults"></div></div><button class="top-icon help" data-action="help" aria-label="Help">${icon('help')}</button><button class="top-icon" data-nav="notifications" aria-label="Notifications">${icon('bell')}${state.notifications.some(n=>n.unread)?'<i class="dot"></i>':''}</button><div class="user-menu">${avatar(currentPerson())}<div class="user-label"><div class="name">${escapeHTML(currentName())}</div><div class="role">${isManager()?'Manager':'Staff'}</div></div><button class="top-icon" data-action="sign-out" aria-label="Sign out" title="Sign out">${icon('logout')}</button></div></header>`}
function mobileNav(){return `<nav class="mobile-nav" aria-label="Mobile navigation">${[['overview','Home','grid'],['schedule','Schedule','calendar'],['timeclock','Clock','clock'],['leave','Leave','file'],['team','Team','users']].map(([p,l,i])=>`<button data-nav="${p}" class="${state.page===p?'active':''}">${icon(i)}<span>${l}</span></button>`).join('')}</nav>`}
function pageHead(title,description,actions=''){return `<div class="page-head"><div class="page-heading-copy"><div class="page-overline">ROTABOARD <span>/</span> WORKSPACE</div><h1>${title}</h1><p>${description}</p></div><div class="head-actions">${actions}</div></div>`}
function empty(title,description,ico='file',action=''){return `<div class="empty"><div class="empty-visual">${icon(ico,22)}</div><strong>${title}</strong><p>${description}</p>${action}</div>`}
function shiftItem(s){const p=person(s.employee);return `<div class="shift-item"><div class="time-block"><strong>${time12(s.start)}</strong><span>${time12(s.end)}</span></div><div class="shift-info"><div class="shift-title">${escapeHTML(s.role)} shift</div><div class="shift-meta">${s.employee?escapeHTML(s.employee):'Unassigned'} · ${escapeHTML(s.location||state.workspace.name)}</div></div>${s.employee?avatar(p||s.employee,'small'):`<span class="status open">Open</span>`}<button class="btn btn-outline btn-sm" data-action="shift-detail" data-id="${s.id}">Details</button></div>`}

function weeklyOperationsChart(weekDates){
 const rows=weekDates.map(date=>{
  const shifts=dateShifts(date).filter(s=>s.status!=='draft');
  const assigned=shifts.filter(s=>!!s.employee).length;
  return {date,assigned,open:shifts.length-assigned,total:shifts.length,coverage:shifts.length?Math.round(assigned/shifts.length*100):0};
 });
 const total=rows.reduce((n,r)=>n+r.total,0);
 const assigned=rows.reduce((n,r)=>n+r.assigned,0);
 const open=total-assigned;
 const avg=total?Math.round(assigned/total*100):0;
 const max=Math.max(4,...rows.map(r=>r.total));
 const baseline=139, chartTop=24, plotHeight=104, left=55, step=91, barW=34;
 const x=i=>left+i*step;
 const yCoverage=p=>chartTop+(100-p)*.88;
 const points=rows.map((r,i)=>`${x(i)+barW/2},${yCoverage(r.coverage)}`).join(' ');
 const grid=[0,25,50,75,100].map(v=>{
  const y=yCoverage(v);
  return `<line class="gridline" x1="36" y1="${y}" x2="674" y2="${y}"/><text class="axis-label" x="27" y="${y+3}" text-anchor="end">${v}%</text>`;
 }).join('');
 const bars=rows.map((r,i)=>{
  const totalH=(r.total/max)*plotHeight;
  const assignedH=(r.assigned/max)*plotHeight;
  const openH=(r.open/max)*plotHeight;
  const bx=x(i), assignedY=baseline-assignedH, openY=assignedY-openH;
  const label=fmtDay(r.date,{weekday:'short'});
  return `<g>
   <title>${escapeHTML(label)}: ${r.assigned} assigned, ${r.open} open, ${r.coverage}% coverage</title>
   ${r.total?`<rect class="bar-open" x="${bx}" y="${openY}" width="${barW}" height="${openH}" rx="5"/><rect class="bar-assigned" x="${bx}" y="${assignedY}" width="${barW}" height="${Math.max(0,assignedH)}" rx="5"/>`:`<line x1="${bx-2}" y1="${baseline}" x2="${bx+barW+2}" y2="${baseline}" stroke="#e8d8c5" stroke-width="2" stroke-linecap="round"/>`}
   <text class="bar-value" x="${bx+barW/2}" y="${Math.max(13,baseline-totalH-7)}" text-anchor="middle">${r.total||'—'}</text>
   <text class="day-label" x="${bx+barW/2}" y="160" text-anchor="middle">${escapeHTML(label.slice(0,3))}</text>
  </g>`;
 }).join('');
 const line=total?`<polyline class="coverage-line" points="${points}"/>${rows.map((r,i)=>`<circle class="coverage-dot" cx="${x(i)+barW/2}" cy="${yCoverage(r.coverage)}" r="4"><title>${escapeHTML(fmtDay(r.date,{weekday:'long'}))}: ${r.coverage}% coverage</title></circle>`).join('')}`:'';
 return `<section class="card ops-chart-card">
  <div class="ops-chart-head"><div><h2>Weekly operations</h2><p>Shift coverage and staffing demand · current week</p></div><span class="eyebrow">LIVE WORKSPACE DATA</span></div>
  <div class="ops-chart-kpis">
   <div class="ops-chart-kpi"><strong>${total}</strong><span>published shifts</span></div>
   <div class="ops-chart-kpi"><strong>${avg}%</strong><span>average coverage</span></div>
   <div class="ops-chart-kpi"><strong>${open}</strong><span>open shifts</span></div>
  </div>
  ${total?`<div class="ops-chart-wrap"><svg class="ops-chart-svg" viewBox="0 0 700 174" role="img" aria-label="Weekly chart showing assigned and open shifts by day, with a coverage percentage line">${grid}${bars}${line}</svg></div>`:`<div class="ops-chart-empty">No published shifts this week yet.<br/>Publish a schedule to see your staffing insights.</div>`}
  <div class="ops-chart-legend"><span><i style="background:#9a6846"></i>Assigned shifts</span><span><i style="background:#e8d8c5"></i>Open shifts</span><span><i class="legend-line" style="background:#3d7564"></i>Coverage rate</span></div>
  <p class="ops-chart-note">${total?`<strong>${open?`${open} shift${open===1?'':'s'} still need coverage.`:'All published shifts are assigned.'}</strong> The chart updates from this workspace’s published schedule; draft shifts are excluded.`:'This insight is based on published schedule records, not sample analytics.'}</p>
 </section>`;
}

function overviewPage(){const today=state.cloud?rbWorkspaceDate():iso(new Date());const next=dateShifts(today).filter(s=>s.status!=='draft');const weekDates=Array.from({length:7},(_,i)=>iso(plusDays(new Date(weekRange()[0]+'T12:00:00'),i)));const weekShifts=state.shifts.filter(s=>weekDates.includes(s.date)&&s.status!=='draft');const open=weekShifts.filter(s=>!s.employee).length;const pending=activeRequests().length;const covered=weekShifts.length?Math.round((weekShifts.filter(s=>s.employee).length/weekShifts.length)*100):null;const display=next.length?next:weekShifts.slice(0,4);return `<section class="page">${pageHead(`Good ${new Date().getHours()<12?'morning':new Date().getHours()<18?'afternoon':'evening'}, ${escapeHTML(currentName().split(' ')[0])}`,`Here’s what’s happening at ${escapeHTML(state.workspace.name)}.`,isManager()?`<button class="btn btn-outline" data-nav="schedule">${icon('calendar')} View schedule</button><button class="btn btn-primary" data-action="create-shift">${icon('plus')} Add shift</button>`:`<button class="btn btn-primary" data-action="create-request">${icon('plus')} Request coverage</button>` ) }<section class="overview-hero" aria-label="Business operations overview">
  <div class="overview-hero-copy">
    <span class="hero-kicker"><i></i> THE DAILY RHYTHM · ${escapeHTML(state.workspace.name)}</span>
    <h2>Make every shift <em>flow.</em></h2>
    <p>Good service starts with a team that knows where to be, when to be there, and who has their back.</p>
    <div class="hero-proof"><span>${icon('calendar',13)} Thoughtful scheduling</span><span>${icon('users',13)} One connected team</span></div>
  </div>
  <div class="hero-insight">
    <div class="hero-insight-top"><span class="hero-live"><i></i> THIS WEEK</span><span class="hero-insight-icon">${icon('coffee',19)}</span></div>
    <strong>${weekShifts.length} <small>published shifts</small></strong>
    <p>${open?`${open} shift${open===1?'':'s'} still need coverage`:'Your published shifts are covered'}</p>
    <div class="hero-progress"><span style="width:${covered}%"></span></div>
    <div class="hero-insight-foot"><span>Team coverage</span><b>${covered}%</b></div>
  </div>
  <span class="hero-orbit hero-orbit-one" aria-hidden="true"></span><span class="hero-orbit hero-orbit-two" aria-hidden="true"></span>
</section><div class="grid-stats"><article class="card stat"><div class="stat-top"><span class="eyebrow">Scheduled this week</span><span class="stat-icon">${icon('calendar')}</span></div><div class="stat-value">${weekShifts.length}</div><div class="stat-label">Published shifts</div><div class="stat-foot">Across ${state.staff.filter(p=>p.active).length} active team members</div></article><article class="card stat"><div class="stat-top"><span class="eyebrow">Open coverage</span><span class="stat-icon">${icon('clock')}</span></div><div class="stat-value">${open}</div><div class="stat-label">Shifts without an assignee</div><div class="stat-foot">${open?'Needs team coverage':'All shifts assigned'}</div></article><article class="card stat"><div class="stat-top"><span class="eyebrow">Requests to review</span><span class="stat-icon">${icon('repeat')}</span></div><div class="stat-value">${pending}</div><div class="stat-label">Active shift requests</div><div class="stat-foot">${activeRequests().filter(r=>r.status==='claimed').length} awaiting manager decision</div></article><article class="card stat"><div class="stat-top"><span class="eyebrow">Coverage rate</span><span class="stat-icon">${icon('chart')}</span></div><div class="stat-value">${covered===null?"—":covered+"%"}</div><div class="stat-label">Published shifts assigned</div><div class="stat-foot">Based on this week’s schedule</div></article></div><div class="dashboard-grid"><div class="stack"><section class="card"><div class="card-header"><div><h2>${next.length?'Today’s schedule':'This week at a glance'}</h2><p>${fmtDay(today,{weekday:'long',month:'long',day:'numeric'})}</p></div><button class="link-btn" data-nav="schedule">Full schedule →</button></div><div class="shift-list">${display.length?display.slice(0,5).map(shiftItem).join(''):empty('No shifts scheduled','Your team’s published shifts will appear here.','calendar')}</div></section>${weeklyOperationsChart(weekDates)}</div><div class="stack"><section class="card"><div class="card-header"><div><h2>Needs your attention</h2><p>Items that may need a decision</p></div><button class="link-btn" data-nav="approvals">View all</button></div>${activeRequests().filter(r=>r.status==='claimed').length?activeRequests().filter(r=>r.status==='claimed').slice(0,3).map(r=>{const s=shift(r.shiftId);return `<div class="activity"><span class="activity-icon">${icon('repeat')}</span><div class="activity-copy"><strong>${escapeHTML(r.requester)}’s ${r.type==='exchange'?'shift exchange':'coverage request'}</strong><span>${escapeHTML(r.claimant||'A teammate')} · ${s?fmtDay(s.date):'Shift details unavailable'}</span></div></div>`}).join(''):`<div class="empty" style="padding:17px 5px"><div class="empty-visual">${icon('checkCircle')}</div><strong>You’re all caught up</strong><p>No approvals are waiting right now.</p></div>`}</section><section class="card"><div class="card-header"><h2>Recent activity</h2><span class="eyebrow">${state.cloud?'LIVE AUDIT':'DEMO ACTIVITY'}</span></div><div class="activity-list">${state.audit?.length?state.audit.slice(0,3).map(a=>`<div class="activity"><span class="activity-icon">${icon('shield')}</span><div class="activity-copy"><strong>${escapeHTML(a.action)}</strong><span>${escapeHTML(a.actor)} · ${stampLabel(a.time)}</span></div></div>`).join(''):`<p class="muted tiny">${state.cloud?'No audit events are available yet.':'Sample activity appears in demo mode.'}</p>`}</div></section><section class="banner">${icon('info')}<div><strong>${state.cloud?'Connected workspace':'Demo workspace'}</strong>${state.cloud?'Schedule, attendance, leave and staff records are synced with Supabase.':'Changes in demo mode are saved in this browser only. Create or join a cloud workspace for shared data.'}</div></section></div></div></section>`}
function schedulePage(){const dates=Array.from({length:7},(_,i)=>iso(plusDays(new Date(weekRange()[0]+'T12:00:00'),i)));const first=dates[0],last=dates[6];const date=state.selectedDate&&dates.includes(state.selectedDate)?state.selectedDate:dates[0];state.selectedDate=date;const rows=state.shifts.filter(s=>s.date===date&&(isManager()||s.status==='published')).sort((a,b)=>a.start.localeCompare(b.start));const weekRows=state.shifts.filter(s=>dates.includes(s.date)&&(isManager()||s.status==='published'));const viewSwitch=`<div class="segmented"><button class="${state.scheduleView==='week'?'active':''}" data-action="schedule-view" data-value="week">Week</button><button class="${state.scheduleView==='day'?'active':''}" data-action="schedule-view" data-value="day">Day</button></div>`;return `<section class="page">${pageHead('Schedule','Plan shifts, spot gaps and keep the whole team aligned.',isManager()?`<button class="btn btn-outline" data-action="export-csv">${icon('file')} Export</button><button class="btn btn-outline" data-action="publish-week">${icon('checkCircle')} Publish week</button><button class="btn btn-primary" data-action="create-shift">${icon('plus')} Add shift</button>`:`<button class="btn btn-primary" data-action="create-request">${icon('plus')} Request coverage</button>`) }<section class="card"><div class="toolbar"><button class="btn btn-outline btn-sm btn-icon" data-action="week-back" aria-label="Previous week">${icon('left')}</button><strong class="small">${fmtDateRange(first,last)}</strong><button class="btn btn-outline btn-sm btn-icon" data-action="week-forward" aria-label="Next week">${icon('right')}</button><button class="btn btn-outline btn-sm" data-action="week-today">This week</button><span class="toolbar-spacer"></span>${viewSwitch}<select class="field select-inline" id="filterRole"><option>All roles</option>${['Barista','Cashier','Service'].map(r=>`<option ${state.filterRole===r?'selected':''}>${r}</option>`).join('')}</select></div><div class="week-strip">${dates.map(d=>`<button class="day-card ${date===d?'active':''}" data-action="select-date" data-value="${d}"><span>${fmtDay(d,{weekday:'short'})}</span><strong>${fmtDay(d,{day:'numeric'})}</strong><em>${dateShifts(d).filter(s=>isManager()||s.status==='published').length} shifts</em></button>`).join('')}</div>${state.scheduleView==='day'?`<div class="card-header"><div><h2>${fmtDay(date,{weekday:'long',month:'long',day:'numeric'})}</h2><p>${rows.length} scheduled shifts</p></div>${rows.filter(s=>!s.employee).length?status('open'):status('published')}</div><div>${rows.filter(s=>state.filterRole==='All roles'||s.role===state.filterRole).map(s=>`<div class="shift-row"><span class="shift-line ${s.role==='Service'?'teal':s.role==='Cashier'?'amber':''}"></span><div class="detail"><strong>${escapeHTML(s.role)} · ${escapeHTML(s.employee||'Unassigned')}</strong><span>${escapeHTML(s.location||state.workspace.name)} ${s.employee?'· Assigned':'· Open shift'}</span></div>${s.status==='draft'?status('draft'):''}<span class="time">${time12(s.start)} – ${time12(s.end)}</span><button class="btn btn-outline btn-sm" data-action="shift-detail" data-id="${s.id}">View</button></div>`).join('')||empty('No shifts for this day','Select another date or create a shift.','calendar',isManager()?'<button class="btn btn-primary btn-sm" data-action="create-shift">Add a shift</button>':'')}</div>`:`<div class="table-wrap"><table class="data-table"><thead><tr><th>Team member</th>${dates.map(d=>`<th>${fmtDay(d,{weekday:'short'})}<br>${fmtDay(d,{month:'short',day:'numeric'})}</th>`).join('')}</tr></thead><tbody>${state.staff.filter(p=>p.active&&(isManager()||p.name===currentName())).map(p=>`<tr><td><div class="schedule-person">${avatar(p,'small')}<div><div class="name">${escapeHTML(p.name)}</div><div class="role">${escapeHTML(p.role)}</div></div></div></td>${dates.map(d=>`<td>${dateShifts(d).filter(s=>(isManager()||s.status==='published')&&s.employee===p.name&&(state.filterRole==='All roles'||s.role===state.filterRole)).map(s=>`<button class="btn btn-sm" style="display:block;width:100%;height:auto;min-height:38px;margin:2px 0;padding:5px 7px;background:${s.role==='Service'?'#eaf6f3':s.role==='Cashier'?'#fff5e5':'#edf2ff'};color:#425878;text-align:left;white-space:normal" data-action="shift-detail" data-id="${s.id}"><strong style="display:block;font-size:9px">${time12(s.start)}</strong><span style="font-size:8px">${s.role}${s.status==='draft'?' · Draft':''}</span></button>`).join('')||'<span class="muted tiny">—</span>'}</td>`).join('')}</tr>`).join('')}${isManager()?`<tr><td><strong>Unassigned</strong></td>${dates.map(d=>`<td>${dateShifts(d).filter(s=>!s.employee).map(s=>`<button class="btn btn-sm" style="display:block;width:100%;height:auto;min-height:38px;margin:2px 0;background:#fff0f1;color:#ad4d59;text-align:left;white-space:normal" data-action="shift-detail" data-id="${s.id}"><strong style="display:block;font-size:9px">${time12(s.start)}</strong><span style="font-size:8px">${s.role}</span></button>`).join('')||'<span class="muted tiny">—</span>'}</td>`).join('')}</tr>`:''}</tbody></table></div>`}</section><p class="muted tiny" style="margin:11px 2px">Select a shift to review its details. ${state.cloud?'Schedule data syncs with your Supabase workspace.':'Schedule data shown here is local demo data.'}</p></section>`}
function requestCard(r){const s=shift(r.shiftId),claim=person(r.claimant),req=person(r.requester);return `<article class="request-card"><div class="request-main"><div class="request-top"><span class="request-title">${r.type==='exchange'?'Shift exchange':r.type==='open'?'Open shift':'Shift coverage'}</span>${status(r.status)}</div><div class="request-meta">${s?`${fmtDay(s.date,{weekday:'short',month:'short',day:'numeric'})} · ${time12(s.start)} – ${time12(s.end)} · ${escapeHTML(s.role)}`:'Shift details unavailable'}</div>${r.note?`<div class="request-note">“${escapeHTML(r.note)}”</div>`:''}<div class="request-persons">${avatar(req||r.requester,'small')}<span class="person-text">Requested by <strong>${escapeHTML(r.requester)}</strong></span>${claim?`${icon('repeat',13)}${avatar(claim,'small')}<span class="person-text">Claimed by <strong>${escapeHTML(r.claimant)}</strong></span>`:''}</div>${r.reason?`<div class="request-note">Decision note: ${escapeHTML(r.reason)}</div>`:''}</div><div class="request-actions">${isManager()&&r.status==='claimed'?`<button class="btn btn-success btn-sm" data-action="approve" data-id="${r.id}">Approve</button><button class="btn btn-outline btn-sm" data-action="decline" data-id="${r.id}">Decline</button>`:!isManager()&&r.status==='open'&&r.requester!==currentName()?`<button class="btn btn-primary btn-sm" data-action="claim" data-id="${r.id}">Claim shift</button>`:r.status==='open'&&r.requester===currentName()?`<button class="btn btn-outline btn-sm" data-action="cancel-request" data-id="${r.id}">Cancel</button>`:`<button class="btn btn-outline btn-sm" data-action="request-detail" data-id="${r.id}">Details</button>`}</div></article>`}
function swapsPage(approvalOnly=false){const list=state.requests.filter(r=>approvalOnly?r.status==='claimed':true).filter(r=>isManager()||r.requester===currentName()||r.claimant===currentName()||r.status==='open');const tabs=[['all','All'],['open','Open'],['claimed','Claimed'],['approved','Approved'],['declined','Closed']];const filtered=list.filter(r=>state.requestFilter==='all'||(state.requestFilter==='declined'?['declined','cancelled'].includes(r.status):r.status===state.requestFilter));return `<section class="page">${pageHead(approvalOnly?'Approvals':'Shift swaps',approvalOnly?'Review claims and confirm schedule changes.':'Offer a shift, request coverage or exchange shifts with a teammate.',!approvalOnly?`<button class="btn btn-primary" data-action="create-request">${icon('plus')} New request</button>`:'') }${approvalOnly?`<div class="banner" style="margin-bottom:13px">${icon('shield')}<div><strong>Manager review</strong>Approving a request updates the demo schedule and records the decision locally.</div></div>`:''}<div class="toolbar"><div class="segmented">${tabs.map(([v,l])=>`<button class="${(state.requestFilter||'all')===v?'active':''}" data-action="request-filter" data-value="${v}">${l}</button>`).join('')}</div><span class="toolbar-spacer"></span><span class="muted tiny">${filtered.length} requests</span></div><div class="request-list">${filtered.length?filtered.map(requestCard).join(''):empty('Nothing to show','Requests matching this filter will appear here.','repeat')}</div></section>`}
function teamPage(){const people=state.staff.filter(p=>!p.removed&&(p.active||isManager()));const removed=state.staff.filter(p=>p.removed);return `<section class="page">${pageHead('Team','Manage employee profiles, roles, access and pay rates.',isManager()?`<button class="btn btn-primary" data-action="invite">${icon('plus')} Add staff member</button>`:'')}<div class="toolbar"><div class="search-box" style="width:240px"><span>${icon('search')}</span><input id="teamSearch" placeholder="Find a teammate..." aria-label="Find a teammate"></div><span class="toolbar-spacer"></span><span class="muted tiny">${people.filter(p=>p.active).length} active · ${people.filter(p=>!p.active).length} inactive</span></div><div class="team-grid" id="teamGrid">${people.map(p=>`<article class="card team-card" data-team-name="${escapeHTML(p.name.toLowerCase())}"><div class="team-card-head">${avatar(p,'large')}<div class="person-copy"><strong>${escapeHTML(p.name)}</strong><span>${escapeHTML(p.email)}</span></div>${status(p.active?'approved':'inactive')}</div><div style="margin-top:12px"><span class="eyebrow">${escapeHTML(p.role)}</span><div class="muted tiny" style="margin-top:4px">${escapeHTML(p.department)} · ${Number(p.hourlyRate||0).toFixed(2)}/hr</div></div><div class="team-card-foot"><span>${state.shifts.filter(s=>s.employee===p.name&&s.date>=weekRange()[0]&&s.date<=weekRange()[1]).length} shifts this week</span><button class="link-btn" data-action="person-detail" data-id="${p.id}">Manage →</button></div></article>`).join('')}</div>${removed.length?`<section class="card section-space"><div class="card-header"><h2>Removed from workspace</h2><span class="eyebrow">Historical records retained</span></div>${removed.map(p=>`<div class="setting-row"><div><strong>${escapeHTML(p.name)}</strong><span>${escapeHTML(p.email)} · ${escapeHTML(p.role)}</span></div><button class="btn btn-outline btn-sm" data-action="restore-staff" data-id="${p.id}">Restore access</button></div>`).join('')}</section>`:''}</section>`}
function taskDateLabel(value){if(!value)return 'No deadline';const d=new Date(value);if(Number.isNaN(d.getTime()))return 'No deadline';try{return new Intl.DateTimeFormat('en-US',{timeZone:state.workspace?.timezone||'UTC',month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'}).format(d)}catch(_){return d.toLocaleString()}}

function inventoryOnHand(itemId,branchId){
 if(Array.isArray(state.inventoryBalances)){const row=state.inventoryBalances.find(x=>x.itemId===itemId&&x.branchId===branchId);return Number(row?.onHandQuantity)||0;}
 return (state.inventoryMovements||[]).filter(m=>m.itemId===itemId&&m.branchId===branchId).reduce((sum,m)=>sum+Number(m.quantityDelta||0),0);
}
function inventoryNumber(value){return new Intl.NumberFormat('en-US',{maximumFractionDigits:3}).format(Number(value)||0)}
function inventoryStockLevels(item){
 return (state.branches||[]).filter(b=>b.active).map(branch=>({branch,quantity:inventoryOnHand(item.id,branch.id)}));
}
function inventoryLowStock(){
 const levels=[];
 (state.inventoryItems||[]).filter(i=>i.isActive!==false).forEach(item=>{
  inventoryStockLevels(item).forEach(x=>{if(x.quantity<=Number(item.lowStockThreshold||0))levels.push({item,branch:x.branch,quantity:x.quantity})});
 });
 return levels;
}
function inventoryPage(){
 const q=String(state.inventorySearch||'').trim().toLowerCase();
 const branchFilter=state.inventoryBranchFilter||'all';
 const branches=(state.branches||[]).filter(b=>b.active);
 const items=(state.inventoryItems||[]).filter(i=>(isManager()||i.isActive!==false)&&(!q||[i.name,i.sku,i.category,i.unit].some(v=>String(v||'').toLowerCase().includes(q)))).sort((a,b)=>a.name.localeCompare(b.name));
 const rows=items.map(item=>{
  const levels=inventoryStockLevels(item);
  const selected=branchFilter==='all'?null:levels.find(x=>x.branch.id===branchFilter);
  const qty=selected?selected.quantity:levels.reduce((n,x)=>n+x.quantity,0);
  const low=branchFilter==='all'?levels.filter(x=>x.quantity<=Number(item.lowStockThreshold||0)).length:(selected&&qty<=Number(item.lowStockThreshold||0)?1:0);
  return {item,qty,low,selected};
 });
 const lows=inventoryLowStock().filter(x=>branchFilter==='all'||x.branch.id===branchFilter);
 const total=rows.reduce((n,x)=>n+x.qty,0);
 const moves=(state.inventoryMovements||[]).slice().sort((a,b)=>new Date(b.createdAt||0)-new Date(a.createdAt||0)).slice(0,8);
 const itemRows=rows.map(x=>{
  const item=x.item;
  return '<tr><td><strong>'+escapeHTML(item.name)+'</strong><small>'+escapeHTML(item.category||'Uncategorized')+'</small></td><td><code>'+escapeHTML(item.sku)+'</code></td><td>'+escapeHTML(item.unit)+'</td><td><strong>'+inventoryNumber(x.qty)+'</strong><small>'+(branchFilter==='all'?'Across active locations':escapeHTML(x.selected?.branch.name||'Selected location'))+'</small></td><td>'+(x.low?'<span class="inventory-low-pill">'+x.low+' low-stock location'+(x.low===1?'':'s')+'</span>':'<span class="inventory-ok-pill">In range</span>')+'</td><td>'+(item.isActive===false?'<span class="status inactive">Inactive</span>':'<span class="status approved">Active</span>')+'</td><td>'+(isManager()?'<button class="btn btn-outline btn-sm" data-action="inventory-edit-item" data-id="'+item.id+'">Edit</button>':'')+'</td></tr>';
 }).join('');
 const lowRows=lows.slice(0,6).map(x=>'<div class="inventory-alert-row"><span class="inventory-alert-icon">'+icon('alert',15)+'</span><div><strong>'+escapeHTML(x.item.name)+'</strong><small>'+escapeHTML(x.branch.name)+' · '+inventoryNumber(x.quantity)+' '+escapeHTML(x.item.unit)+' on hand; threshold '+inventoryNumber(x.item.lowStockThreshold)+'</small></div></div>').join('');
 const moveRows=moves.map(m=>{
  const item=(state.inventoryItems||[]).find(i=>i.id===m.itemId);
  const branch=(state.branches||[]).find(b=>b.id===m.branchId);
  return '<div class="inventory-movement-row"><span class="inventory-move-kind">'+escapeHTML(String(m.movementType||'movement').replace('_',' '))+'</span><div><strong>'+escapeHTML(item?.name||'Inventory item')+'</strong><small>'+escapeHTML(branch?.name||'Location')+' · '+escapeHTML(m.reason||'')+'</small></div><b class="'+(Number(m.quantityDelta)<0?'inventory-negative':'inventory-positive')+'">'+(Number(m.quantityDelta)>0?'+':'')+inventoryNumber(m.quantityDelta)+' '+escapeHTML(item?.unit||'')+'</b></div>';
 }).join('');
 const actions=isManager()?'<div class="head-actions"><button class="btn btn-outline" data-action="inventory-transfer">'+icon('repeat')+' Transfer</button><button class="btn btn-outline" data-action="inventory-record-stock">'+icon('plus')+' Record stock</button><button class="btn btn-primary" data-action="inventory-add-item">'+icon('plus')+' Add item</button></div>':'';
 const alerts=lows.length?lowRows:'<p class="muted small">No low-stock alerts for this view.</p>';
 const history=moveRows||'<p class="muted small">No stock movements recorded yet.</p>';
 const table=itemRows||'<tr><td colspan="7">'+empty('No inventory items','Add an item to start tracking branch stock.','package',isManager()?'<button class="btn btn-primary" data-action="inventory-add-item">Add first item</button>':'')+'</td></tr>';
 return '<section class="page">'+pageHead('Inventory','Track item catalog, branch-level stock and auditable inventory movements.',actions)+
 '<div class="inventory-summary"><article class="card"><span class="eyebrow">Active items</span><strong>'+(state.inventoryItems||[]).filter(i=>i.isActive!==false).length+'</strong><span>Catalog items</span></article><article class="card"><span class="eyebrow">Active locations</span><strong>'+branches.length+'</strong><span>Stock-tracked branches</span></article><article class="card"><span class="eyebrow">Low-stock alerts</span><strong class="'+(lows.length?'inventory-alert-number':'')+'">'+lows.length+'</strong><span>Item and location combinations</span></article><article class="card"><span class="eyebrow">Recent entries</span><strong>'+(state.inventoryMovements||[]).length+'</strong><span>Latest 1,000 ledger rows</span></article></div>'+
 '<div class="inventory-toolbar"><input id="inventorySearch" class="field" type="search" value="'+escapeHTML(state.inventorySearch||'')+'" placeholder="Search item, SKU or category"><select id="inventoryBranchFilter" class="field"><option value="all" '+(branchFilter==='all'?'selected':'')+'>All locations</option>'+branches.map(b=>'<option value="'+b.id+'" '+(branchFilter===b.id?'selected':'')+'>'+escapeHTML(b.name)+'</option>').join('')+'</select></div>'+
 '<div class="inventory-layout"><section class="card inventory-table-card"><div class="card-header"><div><h2>Stock catalogue</h2><p>On-hand quantities are calculated from the stock movement ledger.</p></div><span class="eyebrow">'+rows.length+' ITEMS</span></div><div class="inventory-table-wrap"><table class="inventory-table"><thead><tr><th>Item</th><th>SKU</th><th>Unit</th><th>On hand</th><th>Stock status</th><th>State</th><th></th></tr></thead><tbody>'+table+'</tbody></table></div></section>'+
 '<div class="inventory-side"><section class="card"><div class="card-header"><div><h2>Low-stock alerts</h2><p>Based on each item’s threshold at each branch.</p></div><span class="eyebrow">'+lows.length+' ALERTS</span></div><div class="inventory-alert-list">'+alerts+'</div></section><section class="card"><div class="card-header"><div><h2>Recent movements</h2><p>Latest stock ledger activity.</p></div></div><div class="inventory-movement-list">'+history+'</div></section></div></div></section>';
}

function tasksPage(){
 const all=state.tasks||[];
 const visible=isManager()?all:all.filter(t=>t.assignedToId===state.cloud?.userId||t.assignedToId===currentAccount()?.personId);
 const open=visible.filter(t=>t.status!=='done').length;
 const overdue=visible.filter(t=>t.status!=='done'&&t.dueAt&&new Date(t.dueAt).getTime()<Date.now()).length;
 const completed=visible.filter(t=>t.status==='done').length;
 const cards=visible.map(t=>{
  const late=t.status!=='done'&&t.dueAt&&new Date(t.dueAt).getTime()<Date.now();
  const action=t.status==='todo'?['in_progress','Start task']:t.status==='blocked'?['in_progress','Resume task']:t.status==='in_progress'?['done','Mark complete']:null;
  return `<article class="card task-card"><div class="task-card-top"><span class="task-priority priority-${escapeHTML(t.priority)}">${escapeHTML(t.priority)}</span><span class="status ${t.status==='done'?'approved':t.status==='blocked'?'declined':t.status==='in_progress'?'claimed':'pending'}">${escapeHTML(t.status.replace('_',' '))}</span></div><h3>${escapeHTML(t.title)}</h3>${t.description?`<p class="task-description">${escapeHTML(t.description)}</p>`:''}<div class="task-meta"><span>${icon('user',14)} ${escapeHTML(t.assignee||'Unassigned')}</span><span>${icon('building',14)} ${escapeHTML(t.location||'All locations')}</span><span class="${late?'task-overdue':''}">${icon('calendar',14)} ${late?'Overdue · ':''}${escapeHTML(taskDateLabel(t.dueAt))}</span></div><div class="task-card-actions">${isManager()? `<button class="btn btn-outline btn-sm" data-action="edit-task" data-id="${t.id}">${icon('edit')} Edit</button>`:''}${action&& (isManager()||t.assignedToId===state.cloud?.userId||t.assignedToId===currentAccount()?.personId)?`<button class="btn btn-primary btn-sm" data-action="task-status" data-id="${t.id}" data-status="${action[0]}">${action[1]}</button>`:''}</div></article>`;
 }).join('');
 return `<section class="page">${pageHead('Tasks & operations','Assign work, track progress and keep daily operations moving.',isManager()?`<button class="btn btn-primary" data-action="create-task">${icon('plus')} Create task</button>`:'')}<div class="task-summary"><article class="card"><span class="eyebrow">Open tasks</span><strong>${open}</strong><span>Still in progress</span></article><article class="card"><span class="eyebrow">Overdue</span><strong>${overdue}</strong><span>Past their deadline</span></article><article class="card"><span class="eyebrow">Completed</span><strong>${completed}</strong><span>Finished tasks</span></article></div><div class="task-list-head"><div><h2>${isManager()?'Workspace tasks':'My assigned tasks'}</h2><p>${isManager()?'Tasks are visible to managers and only the assigned employee.':'Tasks assigned to your account appear here.'}</p></div><span class="eyebrow">${visible.length} TOTAL</span></div><div class="task-grid">${cards||empty('No tasks yet',isManager()?'Create a task and assign it to an active team member.':'You do not have any assigned tasks yet.','clipboard-list',isManager()?`<button class="btn btn-primary" data-action="create-task">${icon('plus')} Create first task</button>`:'' )}</div></section>`;
}
function availabilityPage(){const people=state.staff.filter(p=>p.active&&!p.removed);const name=isManager()?(state.availabilityPerson||people[0]?.name||currentName()):currentName();const vals=state.availability[name]||{};return `<section class="page">${pageHead('Availability','Tell the manager which days each team member can work.',isManager()?`<select class="field select-inline" id="availabilityPerson">${people.map(p=>`<option ${p.name===name?'selected':''}>${escapeHTML(p.name)}</option>`).join('')}</select>`:'')}<div class="module-two"><div class="card"><div class="card-header"><div><h2>${escapeHTML(name)}</h2><p>${isManager()?'Review or update this team member’s weekly availability.':'Set your weekly working preferences.'}</p></div><span class="eyebrow">Weekly pattern</span></div>${days.map((d,i)=>{const v=vals[i]||'available';return `<div class="setting-row"><div><strong>${d}</strong><span>${v==='available'?'Available':v==='unavailable'?'Unavailable':'Limited availability'}</span></div><select class="field" style="width:185px" data-availability-day="${i}" data-person="${escapeHTML(name)}"><option value="available" ${v==='available'?'selected':''}>Available</option><option value="limited" ${v==='limited'?'selected':''}>Limited hours</option><option value="unavailable" ${v==='unavailable'?'selected':''}>Unavailable</option></select></div>`}).join('')}<p class="muted tiny" style="margin:13px 0 0">A manager should confirm availability changes before publishing the rota. Assigning shifts on unavailable days is blocked; limited availability triggers a warning.</p></div><div class="stack"><section class="card"><div class="card-header"><h2>Scheduling rules</h2></div><div class="activity-list"><div class="activity"><span class="activity-icon">${icon('checkCircle')}</span><div class="activity-copy"><strong>Unavailable day</strong><span>New shifts are blocked for that employee.</span></div></div><div class="activity"><span class="activity-icon">${icon('alert')}</span><div class="activity-copy"><strong>Limited availability</strong><span>Manager sees a warning before assigning a shift.</span></div></div><div class="activity"><span class="activity-icon">${icon('calendar')}</span><div class="activity-copy"><strong>Weekly pattern</strong><span>Preferences repeat each week until changed.</span></div></div></div></section></div></div></section>`}
function notificationsPage(){return `<section class="page">${pageHead('Notifications','Keep up with schedule changes, requests and team updates.',`<button class="btn btn-outline" data-action="mark-read">Mark all as read</button>`)}<div class="notification-list">${state.notifications.length?state.notifications.map(n=>`<article class="notification-row ${n.unread?'unread':''}"><span class="activity-icon">${icon(n.kind==='swap'?'repeat':n.kind==='calendar'?'calendar':n.kind==='team'?'users':'info')}</span><div class="copy"><strong>${escapeHTML(n.title)}</strong><p>${escapeHTML(n.body)}</p><time>${escapeHTML(n.time)}</time></div>${n.unread?'<span class="status open">New</span>':''}</article>`).join(''):empty('You’re all caught up','New updates will appear here.','bell')}</div></section>`}
function profilePage(){const p=currentPerson();const profile=state.role==='manager'?state.profile:{name:p.name,title:p.title||p.role,email:p.email,phone:p.phone||'',timezone:p.timezone||state.profile.timezone};return `<section class="page">${pageHead('My profile','Manage your personal details and account preferences.')}<div class="profile-layout"><div class="stack"><section class="card" style="padding:0;overflow:hidden"><div class="profile-cover"></div><div class="profile-summary">${avatar(p,'xlarge')}<div class="profile-title"><strong>${escapeHTML(profile.name)}</strong><span>${escapeHTML(profile.title)} · ${escapeHTML(state.workspace.name)}</span></div><div class="profile-actions"><button class="btn btn-outline btn-sm" data-action="upload-avatar">${icon('upload')} Change photo</button></div></div><form id="profileForm" class="profile-form" style="padding:0 17px 17px"><div class="form-grid"><div class="form-field"><label for="profileName">Full name</label><input class="field" id="profileName" name="name" value="${escapeHTML(profile.name)}" required></div><div class="form-field"><label for="profileTitle">Job title</label><input class="field" id="profileTitle" name="title" value="${escapeHTML(profile.title)}" ${state.cloud?'disabled':''}></div><div class="form-field"><label for="profileEmail">Email address</label><input class="field" id="profileEmail" type="email" name="email" value="${escapeHTML(profile.email)}" disabled><div class="field-help">Email changes require account verification.</div></div><div class="form-field"><label for="profilePhone">Phone</label><input class="field" id="profilePhone" name="phone" value="${escapeHTML(profile.phone)}"></div><div class="form-field"><label for="profileTimezone">Time zone</label><select id="profileTimezone" name="timezone" class="field">${['America/New_York','Europe/London','Europe/Berlin','Asia/Dhaka','Asia/Kolkata','Asia/Singapore','Australia/Sydney','UTC'].map(z=>`<option ${profile.timezone===z?'selected':''}>${z}</option>`).join('')}</select></div></div><div style="display:flex;justify-content:flex-end;margin-top:15px"><button class="btn btn-primary" type="submit">Save changes</button></div></form></section><section class="card"><div class="card-header"><div><h2>Account security</h2><p>Keep your account protected.</p></div>${icon('shield',18)}</div><div class="setting-row"><div><strong>Password</strong><span>Change your password securely.</span></div><button class="btn btn-outline btn-sm" data-action="backend-required">Manage</button></div><div class="setting-row"><div><strong>Two-step verification</strong><span>Add another layer of account protection.</span></div><span class="status draft">Not configured</span></div></section></div><div class="stack"><section class="card"><div class="card-header"><h2>Profile photo</h2></div><div class="photo-settings">${avatar(p,'xlarge')}<div class="photo-actions"><button class="btn btn-outline btn-sm" data-action="upload-avatar">${icon('upload')} Upload photo</button><button class="btn btn-quiet btn-sm" data-action="remove-avatar">Remove photo</button></div></div><p class="photo-hint">JPG, PNG or WebP · Up to 5 MB. Your photo is visible to members of this workspace.</p></section><section class="card"><div class="card-header"><h2>Notification preferences</h2></div><div class="settings-list">${[['schedule','Schedule updates','When your schedule changes.'],['requests','Shift request updates','When a teammate claims or reviews a request.'],['reminders','Shift reminders','Before an upcoming shift.'],['summary','Weekly summary','A weekly email summary.']].map(([k,t,d])=>`<div class="setting-row"><div><strong>${t}</strong><span>${d}</span></div><button class="toggle ${state.prefs[k]?'on':''}" data-action="toggle-pref" data-value="${k}" aria-label="Toggle ${t}" aria-pressed="${!!state.prefs[k]}"></button></div>`).join('')}</div></section></div></div><input id="avatarFile" type="file" accept="image/png,image/jpeg,image/webp" hidden></section>`}
function settingsPage(){return `<section class="page">${pageHead('Workspace settings','Configure the team workspace and scheduling defaults.')}<div class="stack workspace-form"><section class="card"><div class="card-header"><div><h2>Workspace profile</h2><p>Basic information used across your team.</p></div>${icon('building',18)}</div><form id="workspaceForm"><label for="workspaceName">Workspace name</label><input class="field" id="workspaceName" name="name" value="${escapeHTML(state.workspace.name)}" required><label for="workspaceIndustry">Industry</label><select class="field" id="workspaceIndustry" name="industry">${[['Retail','Retail store'],['Supermarket','Supermarket / grocery'],['Restaurant','Restaurant / café'],['Hospitality','Hospitality / hotel'],['Warehouse','Warehouse / logistics'],['Services','Service business']].map(([v,l])=>`<option value="${v}" ${state.workspace.industry===v?'selected':''}>${l}</option>`).join('')}</select><label for="workspaceCurrency">Business currency</label><select class="field" id="workspaceCurrency" name="currencyCode">${[['USD','USD — US Dollar'],['GBP','GBP — British Pound'],['EUR','EUR — Euro'],['BDT','BDT — Bangladeshi Taka'],['INR','INR — Indian Rupee'],['PKR','PKR — Pakistani Rupee']].map(([v,l])=>`<option value="${v}" ${(state.workspace.currencyCode||'USD')===v?'selected':''}>${l}</option>`).join('')}</select><label for="workspaceTimezone">Workspace time zone</label><select class="field" id="workspaceTimezone" name="timezone">${['America/New_York','Europe/London','Europe/Berlin','Asia/Dhaka','Asia/Kolkata','Asia/Singapore','Australia/Sydney','UTC'].map(z=>`<option ${state.workspace.timezone===z?'selected':''}>${z}</option>`).join('')}</select><label for="weekStarts">Week starts on</label><select class="field" id="weekStarts" name="weekStarts"><option ${state.workspace.weekStarts==='Monday'?'selected':''}>Monday</option><option ${state.workspace.weekStarts==='Sunday'?'selected':''}>Sunday</option></select><div style="display:flex;justify-content:flex-end;margin-top:15px"><button class="btn btn-primary" type="submit">Save workspace</button></div></form></section><section class="card"><div class="card-header"><div><h2>Team permissions</h2><p>Overview of roles in this demo workspace.</p></div></div><div class="table-wrap"><table class="data-table"><thead><tr><th>Role</th><th>Permissions</th></tr></thead><tbody><tr><td><strong>Owner</strong></td><td>All workspace settings, members and schedule access</td></tr><tr><td><strong>Manager</strong></td><td>Manage shifts, invite staff and approve swaps</td></tr><tr><td><strong>Staff</strong></td><td>View own schedule, availability and request swaps</td></tr></tbody></table></div></section><section class="card"><div class="card-header"><div><h2>Notification preferences</h2><p>Choose which channels you want enabled when the production service is connected.</p></div>${icon('bell',18)}</div><div class="setting-row"><div><strong>Email notifications</strong><span>Schedule publication, leave decisions and shift changes · backend delivery required</span></div><button class="toggle ${state.prefs.email?'on':''}" data-action="toggle-pref" data-value="email" aria-label="Toggle email notifications"></button></div><div class="setting-row"><div><strong>Push notifications</strong><span>Browser/device alerts · service worker and push credentials required</span></div><button class="toggle ${state.prefs.push?'on':''}" data-action="toggle-pref" data-value="push" aria-label="Toggle push notifications"></button></div><div class="inline-note">In-app notifications work in this demo. Email and push delivery are preferences only until a backend and provider are connected.</div></section><section class="banner">${icon('lock')}<div><strong>Security note</strong>This prototype stores demo settings in your browser. Production workspaces need server-side authorization and database-level tenant isolation.</div></section></div></section>`}

function timeClockPage(){const me=currentName(),now=new Date(),today=state.cloud?rbWorkspaceDate(now):iso(now),open=(state.attendance||[]).find(a=>a.employee===me&&!a.clockOut);const mine=employeeEntries(me).slice().sort((a,b)=>b.clockIn.localeCompare(a.clockIn));const todayShift=state.shifts.find(s=>s.employee===me&&s.date===today&&s.status==='published');const rows=isManager()?(state.attendance||[]).slice().sort((a,b)=>b.clockIn.localeCompare(a.clockIn)).slice(0,40):mine.slice(0,20);const hours=totalWorkedHours(me,weekRange()[0],weekRange()[1]);return `<section class="page">${pageHead('Attendance & time clock','Record real clock-in and clock-out times, then review worked hours.',!isManager()?`<span class="pill">Your time records</span>`:`<span class="pill">Manager view · all employees</span>`)}<div class="module-grid"><div class="module-stat"><span class="eyebrow">Your hours this week</span><strong>${hours.toFixed(2)}h</strong><span>Completed time entries</span></div><div class="module-stat"><span class="eyebrow">Current status</span><strong style="font-size:18px">${open?'Clocked in':'Clocked out'}</strong><span>${open?`Since ${stampLabel(open.clockIn)}`:'No active time entry'}</span></div><div class="module-stat"><span class="eyebrow">Today’s scheduled shift</span><strong style="font-size:18px">${todayShift?`${time12(todayShift.start)}–${time12(todayShift.end)}`:'No published shift'}</strong><span>${todayShift?escapeHTML(todayShift.role):'Clock entries can still be recorded'}</span></div></div><div class="module-two"><section class="card"><div class="card-header"><div><h2>My time clock</h2><p>${fmtDay(today,{weekday:'long',month:'long',day:'numeric',year:'numeric'})}</p></div><span class="clock-indicator ${open?'on':''}"></span></div><div class="clock-face"><div><div class="clock-time" id="clockNow">${now.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit',second:'2-digit'})}</div><div class="clock-meta">Local device time · ${escapeHTML(state.workspace.timezone||'local time')}</div></div><div class="toolbar-spacer"></div><div class="pill-row">${open?`<span class="status approved">Clocked in</span>`:`<span class="status draft">Not clocked in</span>`}</div></div><div class="setting-row"><div><strong>Clock-in</strong><span>${open?stampLabel(open.clockIn):'No active session'}</span></div><div><strong>Clock-out</strong><span>${open?'Pending':mine[0]?.clockOut?stampLabel(mine[0].clockOut):'—'}</span></div></div><div class="table-actions" style="margin-top:14px">${open?`<button class="btn btn-danger" data-action="clock-out" data-id="${open.id}">${icon('logout')} Clock out</button>`:`<button class="btn btn-primary" data-action="clock-in">${icon('clock')} Clock in</button>`}</div><p class="field-help">${state.cloud?'Clock-in and clock-out timestamps are recorded by the Supabase server.':'This demo records timestamps on this device. Production clock records should be verified server-side.'}</p></section><section class="card"><div class="card-header"><div><h2>${isManager()?'Attendance snapshot':'Attendance guidance'}</h2><p>${isManager()?'Latest recorded time entries':'A clear record of your work hours'}</p></div></div>${isManager()?`<div class="module-stat"><span class="eyebrow">Entries today</span><strong>${(state.attendance||[]).filter(a=>a.date===today).length}</strong><span>Across all team members</span></div><div class="inline-note" style="margin-top:12px">Review incomplete entries and compare actual time with each published shift. The app does not silently round hours.</div>`:`<div class="activity-list"><div class="activity"><span class="activity-icon">${icon('clock')}</span><div class="activity-copy"><strong>Clock in when your shift begins</strong><span>One open session at a time.</span></div></div><div class="activity"><span class="activity-icon">${icon('logout')}</span><div class="activity-copy"><strong>Clock out when your shift ends</strong><span>Worked time is calculated from the recorded timestamps.</span></div></div><div class="activity"><span class="activity-icon">${icon('chart')}</span><div class="activity-copy"><strong>Overtime</strong><span>Weekly worked hours above the configured threshold appear in Reports.</span></div></div></div>`}</section></div><section class="card section-space"><div class="card-header"><div><h2>${isManager()?'Recent team attendance':'My recent time entries'}</h2><p>${isManager()?'Manager can review all employees’ clock records.':'Completed and active time-clock records.'}</p></div></div><div class="table-wrap"><table class="data-table"><thead><tr><th>Employee</th><th>Date</th><th>Clock in</th><th>Clock out</th><th>Worked</th><th>Status</th></tr></thead><tbody>${rows.length?rows.map(a=>`<tr><td><strong>${escapeHTML(a.employee)}</strong></td><td>${fmtDay(a.date,{month:'short',day:'numeric',year:'numeric'})}</td><td>${stampLabel(a.clockIn)}</td><td>${stampLabel(a.clockOut)}</td><td>${a.clockOut?hoursBetween(a.clockIn,a.clockOut).toFixed(2)+'h':'—'}</td><td>${a.clockOut?status('approved'):status('pending')}</td></tr>`).join(''):`<tr><td colspan="6">No attendance records yet.</td></tr>`}</tbody></table></div></section></section>`}
function leavePage(){const mine=(state.leaves||[]).filter(l=>isManager()||l.employee===currentName()).slice().sort((a,b)=>b.createdAt-a.createdAt);const pending=mine.filter(l=>l.status==='pending').length;return `<section class="page">${pageHead('Leave management','Submit time-off requests and review approvals.',!isManager()?`<button class="btn btn-primary" data-action="request-leave">${icon('plus')} Request leave</button>`:`<span class="pill">${pending} pending requests</span>`)}<div class="module-grid"><div class="module-stat"><span class="eyebrow">Pending requests</span><strong>${mine.filter(l=>l.status==='pending').length}</strong><span>Awaiting a manager decision</span></div><div class="module-stat"><span class="eyebrow">Approved requests</span><strong>${mine.filter(l=>l.status==='approved').length}</strong><span>Confirmed time off</span></div><div class="module-stat"><span class="eyebrow">Declined requests</span><strong>${mine.filter(l=>l.status==='declined').length}</strong><span>Decision recorded</span></div></div><section class="card"><div class="card-header"><div><h2>${isManager()?'Team leave requests':'My leave requests'}</h2><p>${isManager()?'Approve or decline employee requests. Approved leave blocks shift assignment.':'Your requests and their current status.'}</p></div></div><div class="request-list">${mine.length?mine.map(l=>`<article class="request-card"><div class="request-main"><div class="request-top"><span class="request-title">${escapeHTML(l.employee)} · ${escapeHTML(l.type)}</span>${status(l.status)}</div><div class="request-meta">${fmtDay(l.startDate,{month:'short',day:'numeric',year:'numeric'})} – ${fmtDay(l.endDate,{month:'short',day:'numeric',year:'numeric'})} · Submitted ${stampLabel(l.createdAt)}</div>${l.reason?`<div class="request-note">${escapeHTML(l.reason)}</div>`:''}${l.status!=='declined'&&isManager()&&state.shifts.filter(s=>s.employee===l.employee&&s.date>=l.startDate&&s.date<=l.endDate).length?`<div class="request-note" style="color:#a8670a">${state.shifts.filter(s=>s.employee===l.employee&&s.date>=l.startDate&&s.date<=l.endDate).length} assigned shift(s) overlap this request</div>`:''}${l.decisionNote?`<div class="request-note muted">Decision: ${escapeHTML(l.decisionNote)}</div>`:''}</div>${isManager()&&l.status==='pending'?`<div class="request-actions"><button class="btn btn-success btn-sm" data-action="leave-approve" data-id="${l.id}">Approve</button><button class="btn btn-outline btn-sm" data-action="leave-decline" data-id="${l.id}">Decline</button></div>`:''}</article>`).join(''):empty('No leave requests','Submitted requests will appear here.','calendar')}</div></section></section>`}
function reportsPage(){const [from,to]=weekRange();const team=state.staff.filter(p=>p.active&&!p.removed);const worked=team.reduce((n,p)=>n+totalWorkedHours(p.name,from,to),0);const overtime=team.reduce((n,p)=>n+Math.max(0,totalWorkedHours(p.name,from,to)-(state.overtimeThreshold||40)),0);const planned=state.shifts.filter(s=>s.date>=from&&s.date<=to&&s.status==='published');const plannedCost=planned.reduce((n,s)=>n+shiftHours(s)*(Number(person(s.employee)?.hourlyRate)||0),0);const payroll=team.map(p=>({p,...estimatedPayroll(p.name,from,to)}));const completed=(state.attendance||[]).filter(a=>a.date>=from&&a.date<=to&&a.clockOut);const onTime=completed.filter(a=>{const s=state.shifts.find(x=>x.employee===a.employee&&x.date===a.date);return s&&new Date(a.clockIn).getTime()<=new Date(`${a.date}T${s.start}:00`).getTime()+5*60000}).length;const reportDays=Array.from({length:7},(_,i)=>{const date=iso(plusDays(new Date(from+'T12:00:00'),i));const shifts=planned.filter(x=>x.date===date);const hours=completed.filter(x=>x.date===date).reduce((n,x)=>n+Math.max(0,(x.clockOut?new Date(x.clockOut).getTime():Date.now())-new Date(x.clockIn).getTime())/3600000,0);const cost=shifts.reduce((n,x)=>n+shiftHours(x)*(Number(person(x.employee)?.hourlyRate)||0),0);return {date,shifts:shifts.length,hours,cost,label:fmtDay(date,{weekday:'short'})}});const maxCost=Math.max(1,...reportDays.map(x=>x.cost));const maxHours=Math.max(1,...reportDays.map(x=>x.hours));return `<section class="page">${pageHead('Reports & payroll','Review labour cost, worked hours, overtime and staff attendance.',`<button class="btn btn-outline" data-action="payroll-export">${icon('file')} Export payroll CSV</button>`)}<div class="toolbar"><span class="pill">${fmtDateRange(from,to)}</span><span class="toolbar-spacer"></span><span class="muted tiny">Overtime threshold: ${state.overtimeThreshold||40}h / week</span></div><div class="module-grid"><div class="module-stat"><span class="eyebrow">Planned labour cost</span><strong>${plannedCost.toFixed(2)}</strong><span>Published shifts × hourly rates · estimate</span></div><div class="module-stat"><span class="eyebrow">Recorded hours</span><strong>${worked.toFixed(2)}h</strong><span>Completed clock entries</span></div><div class="module-stat"><span class="eyebrow">Overtime hours</span><strong>${overtime.toFixed(2)}h</strong><span>Hours over ${state.overtimeThreshold||40} per employee</span></div></div><div class="rb-analytics-grid section-space"><section class="card rb-chart-card"><div class="card-header"><div><h2>Labour cost trend</h2><p>Published shift cost by day · estimated from hourly rates</p></div><span class="rb-chart-chip">This week</span></div><div class="rb-chart-total"><strong>${plannedCost.toFixed(2)}</strong><span>total planned cost</span></div><div class="rb-bars" role="img" aria-label="Daily planned labour cost chart">${reportDays.map(d=>`<div class="rb-bar-col"><div class="rb-bar-value">${d.cost?d.cost.toFixed(0):'—'}</div><div class="rb-bar-track"><span style="height:${Math.max(3,d.cost/maxCost*100)}%"></span></div><small>${escapeHTML(d.label)}</small></div>`).join('')}</div><div class="rb-chart-foot"><span><i class="rb-legend-dot gold"></i>Planned labour cost</span><span>Currency follows workspace configuration</span></div></section><section class="card rb-chart-card"><div class="card-header"><div><h2>Worked hours</h2><p>Completed clock entries by day</p></div><span class="rb-chart-chip sage">Live records</span></div><div class="rb-chart-total"><strong>${worked.toFixed(1)}h</strong><span>recorded this week</span></div><div class="rb-bars sage-bars" role="img" aria-label="Daily completed work hours chart">${reportDays.map(d=>`<div class="rb-bar-col"><div class="rb-bar-value">${d.hours?d.hours.toFixed(1):'—'}</div><div class="rb-bar-track"><span style="height:${Math.max(3,d.hours/maxHours*100)}%"></span></div><small>${escapeHTML(d.label)}</small></div>`).join('')}</div><div class="rb-chart-foot"><span><i class="rb-legend-dot sage"></i>Completed hours</span><span>Unclocked shifts are excluded</span></div></section></div><div class="module-two"><section class="card"><div class="card-header"><div><h2>Payroll summary</h2><p>Worked hours, regular hours and estimated gross pay</p></div></div><div class="table-wrap"><table class="data-table"><thead><tr><th>Employee</th><th>Regular</th><th>Overtime</th><th>Rate</th><th>Estimated gross</th></tr></thead><tbody>${payroll.map(x=>`<tr><td><strong>${escapeHTML(x.p.name)}</strong></td><td>${x.regular.toFixed(2)}h</td><td>${x.overtime.toFixed(2)}h</td><td>${x.rate.toFixed(2)}</td><td><strong>${x.gross.toFixed(2)}</strong></td></tr>`).join('')}</tbody></table></div><p class="field-help">This is a configurable estimate, not a statutory payroll calculation. Tax, deductions, breaks, local overtime rules and currency must be configured before production use.</p></section><section class="card"><div class="card-header"><div><h2>Staff performance overview</h2><p>Operational indicators only — not an employee rating</p></div></div><div class="setting-row"><div><strong>Completed time entries</strong><span>Entries with both clock-in and clock-out</span></div><strong>${completed.length}</strong></div><div class="setting-row"><div><strong>On-time clock-ins</strong><span>Within 5 minutes of a matching scheduled shift</span></div><strong>${completed.filter(a=>state.shifts.some(s=>s.employee===a.employee&&s.date===a.date)).length?Math.round(onTime/completed.filter(a=>state.shifts.some(s=>s.employee===a.employee&&s.date===a.date)).length*100):0}%</strong></div><div class="setting-row"><div><strong>Active employees</strong><span>Current workspace membership</span></div><strong>${team.length}</strong></div><p class="field-help">Attendance and punctuality are incomplete if a clock entry or matching shift is missing.</p></section></div><section class="card section-space"><div class="card-header"><div><h2>Payroll assumptions</h2><p>Set the overtime threshold and multiplier used for estimates. In a cloud workspace these assumptions are currently saved on this device only.</p></div></div><form id="overtimeForm"><div class="form-grid"><div class="form-field"><label for="overtimeThreshold">Regular hours per week</label><input class="field" id="overtimeThreshold" name="threshold" type="number" min="1" max="168" step="0.5" value="${state.overtimeThreshold||40}" required></div><div class="form-field"><label for="overtimeMultiplier">Overtime pay multiplier</label><input class="field" id="overtimeMultiplier" name="multiplier" type="number" min="1" max="5" step="0.05" value="${state.overtimeMultiplier||1.5}" required></div></div><div class="table-actions" style="margin-top:12px"><button class="btn btn-primary btn-sm" type="submit">Save assumptions</button><span class="muted tiny">${state.cloud?'These two assumptions are stored on this device only; the current cloud schema does not include workspace-wide payroll rules.':'Currency and legal payroll rules are not configured in this demo.'}</span></div></form></section><section class="card section-space"><div class="card-header"><div><h2>Performance by team member</h2><p>Individual attendance and overtime indicators for the selected week</p></div></div><div class="table-wrap"><table class="data-table"><thead><tr><th>Employee</th><th>Scheduled shifts</th><th>Completed entries</th><th>Worked hours</th><th>On-time clock-ins</th><th>Overtime</th></tr></thead><tbody>${team.map(p=>{const entries=employeeEntries(p.name,from,to).filter(a=>a.clockOut);const matched=entries.filter(a=>planned.some(s=>s.employee===p.name&&s.date===a.date));const punctual=matched.filter(a=>{const sh=planned.find(s=>s.employee===p.name&&s.date===a.date);return sh&&new Date(a.clockIn).getTime()<=new Date(`${a.date}T${sh.start}:00`).getTime()+5*60000}).length;const h=totalWorkedHours(p.name,from,to);return `<tr><td><strong>${escapeHTML(p.name)}</strong><div class="muted tiny">${escapeHTML(p.role)}</div></td><td>${planned.filter(s=>s.employee===p.name).length}</td><td>${entries.length}</td><td>${h.toFixed(2)}h</td><td>${matched.length?Math.round(punctual/matched.length*100)+'%':'—'}</td><td>${Math.max(0,h-(state.overtimeThreshold||40)).toFixed(2)}h</td></tr>`}).join('')}</tbody></table></div></section><section class="card section-space"><div class="card-header"><div><h2>Labour cost by branch</h2><p>Scheduled shift cost using each employee’s hourly rate</p></div></div>${(state.branches||[]).map(b=>{const ss=planned.filter(s=>(s.location||state.workspace.name)===b.name);const cost=ss.reduce((n,s)=>n+shiftHours(s)*(Number(person(s.employee)?.hourlyRate)||0),0);return `<div class="setting-row"><div><strong>${escapeHTML(b.name)}</strong><span>${ss.length} published shifts · ${ss.reduce((n,s)=>n+shiftHours(s),0).toFixed(1)} scheduled hours</span></div><strong>${cost.toFixed(2)}</strong></div>`}).join('')}</section></section>`}
function branchesPage(){return `<section class="page">${pageHead('Locations','Manage business locations and assign shifts to the right location.',`<button class="btn btn-primary" data-action="add-branch">${icon('plus')} Add branch</button>`)}<div class="module-grid"><div class="module-stat"><span class="eyebrow">Total branches</span><strong>${(state.branches||[]).filter(b=>b.active).length}</strong><span>Active locations</span></div><div class="module-stat"><span class="eyebrow">Published shifts this week</span><strong>${state.shifts.filter(s=>{const [a,b]=weekRange();return s.date>=a&&s.date<=b&&s.status==='published'}).length}</strong><span>Across all branches</span></div><div class="module-stat"><span class="eyebrow">Workspace</span><strong style="font-size:18px">${escapeHTML(state.workspace.name)}</strong><span>Shared team workspace</span></div></div><div class="team-grid">${(state.branches||[]).map(b=>`<article class="branch-card"><span class="activity-icon">${icon('building')}</span><div class="branch-copy"><strong>${escapeHTML(b.name)}</strong><p>${escapeHTML(b.address||'Address not set')}</p><span class="pill">${b.active?'Active':'Inactive'}</span><p>${state.shifts.filter(s=>s.location===b.name).length} total shifts assigned</p></div></article>`).join('')}</div><p class="field-help">${state.cloud?'Branches are stored in the shared workspace and access is controlled by Supabase.':'Branches share the same demo data store. In production, branch access and employee membership should be scoped by the backend.'}</p></section>`}
function auditPage(){const entries=state.audit||[];return `<section class="page">${pageHead('Audit log','A chronological record of important workspace changes.',`<span class="pill">${entries.length} recorded events</span>`)}<section class="card"><div class="card-header"><div><h2>Workspace activity history</h2><p>Who changed what and when</p></div><button class="btn btn-outline btn-sm" data-action="audit-export">Export log</button></div>${entries.length?entries.map(a=>`<div class="audit-entry"><span class="activity-icon">${icon('shield')}</span><div class="audit-copy"><strong>${escapeHTML(a.action)}</strong><span>${escapeHTML(a.actor)} · ${escapeHTML(a.role)} · ${escapeHTML(a.detail)}</span></div><time class="audit-time">${stampLabel(a.time)}</time></div>`).join(''):empty('No changes recorded yet','Schedule, attendance, leave and team changes will be listed here.','shield')}</section><p class="field-help">${state.cloud?'Audit events are generated by database triggers and cannot be edited from the browser.':'Audit events are stored in this browser only. Production audit logs must be append-only, server-generated and protected from client-side editing.'}</p></section>`}
function brandLogo(type){if(type==='google')return `<svg viewBox="0 0 24 24"><path fill="#4285F4" d="M21.6 12.23c0-.72-.06-1.42-.18-2.09H12v3.95h5.38a4.6 4.6 0 0 1-2 3.02v2.48h3.25c1.9-1.75 2.97-4.32 2.97-7.36Z"/><path fill="#34A853" d="M12 22c2.7 0 4.97-.9 6.63-2.42l-3.25-2.48c-.9.6-2.05.96-3.38.96-2.6 0-4.8-1.76-5.58-4.12H3.06v2.56A10 10 0 0 0 12 22Z"/><path fill="#FBBC05" d="M6.42 13.94A6 6 0 0 1 6.1 12c0-.67.12-1.32.32-1.94V7.5H3.06A10 10 0 0 0 2 12c0 1.62.39 3.15 1.06 4.5l3.36-2.56Z"/><path fill="#EA4335" d="M12 5.94c1.47 0 2.78.5 3.82 1.5l2.87-2.87C16.96 2.97 14.7 2 12 2a10 10 0 0 0-8.94 5.5l3.36 2.56C7.2 7.7 9.4 5.94 12 5.94Z"/></svg>`;if(type==='microsoft')return `<svg viewBox="0 0 24 24"><path fill="#F35325" d="M2 2h9.4v9.4H2z"/><path fill="#81BC06" d="M12.6 2H22v9.4h-9.4z"/><path fill="#05A6F0" d="M2 12.6h9.4V22H2z"/><path fill="#FFBA08" d="M12.6 12.6H22V22h-9.4z"/></svg>`;if(type==='apple')return `<svg viewBox="0 0 24 24" fill="#151515"><path d="M16.7 12.8c0-2 1.6-3 1.7-3.1a3.8 3.8 0 0 0-3-1.6c-1.2-.1-2.4.7-3.1.7-.7 0-1.7-.7-2.8-.7a4.2 4.2 0 0 0-3.5 2.1c-1.5 2.6-.4 6.5 1.1 8.6.7 1 1.5 2.1 2.6 2.1 1 0 1.4-.7 2.7-.7s1.7.7 2.8.7 1.8-1 2.5-2c.8-1.1 1.1-2.2 1.1-2.3-.1 0-2.1-.8-2.1-3.8ZM14.7 6.8c.6-.7 1-1.7.9-2.7-.9 0-2 .6-2.6 1.3-.6.7-1 1.7-.9 2.6 1 .1 2-.5 2.6-1.2Z"/></svg>`;if(type==='slack')return `<svg viewBox="0 0 24 24"><path fill="#36C5F0" d="M9.2 2.2a1.8 1.8 0 0 0-1.7 1.8v4.2h1.8a1.8 1.8 0 1 0 0-3.6h-.1V2.2Z"/><path fill="#2EB67D" d="M21.8 9.2a1.8 1.8 0 0 0-1.8-1.7h-4.2v1.8a1.8 1.8 0 1 0 3.6 0v-.1h2.4Z"/><path fill="#E01E5A" d="M14.8 21.8a1.8 1.8 0 0 0 1.7-1.8v-4.2h-1.8a1.8 1.8 0 1 0 0 3.6h.1v2.4Z"/><path fill="#ECB22E" d="M2.2 14.8a1.8 1.8 0 0 0 1.8 1.7h4.2v-1.8a1.8 1.8 0 1 0-3.6 0v.1H2.2Z"/><path fill="#36C5F0" d="M7.5 9.2v4.1h1.8a1.8 1.8 0 1 0 0-3.6h-.1V9.2Z"/><path fill="#2EB67D" d="M14.8 7.5h-4.1v1.8a1.8 1.8 0 1 0 3.6 0v-.1h.5V7.5Z"/><path fill="#E01E5A" d="M16.5 14.8v-4.1h-1.8a1.8 1.8 0 1 0 0 3.6h.1v.5h1.7Z"/><path fill="#ECB22E" d="M9.2 16.5h4.1v-1.8a1.8 1.8 0 1 0-3.6 0v.1h-.5v1.7Z"/></svg>`;return `<svg viewBox="0 0 24 24" fill="none" stroke="#22a765" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M8 7c2 5 5 8 9 10l2-2-3-2-2 1c-2-1-3-2-4-4l1-2-2-3Z"/></svg>`}
function integrationsPage(){const items=[['google','Google Calendar','Automatic two-way sync and reminders','Calendar sync'],['microsoft','Microsoft Outlook','Automatic Outlook calendar sync','Calendar sync'],['apple','Apple','Sign in with Apple','Identity'],['slack','Slack','Team notifications in Slack','Notifications'],['whatsapp','WhatsApp Business','Business messaging notifications','Notifications']];return `<section class="page">${pageHead('Integrations','Connect the tools your team already uses.')}<div class="banner" style="margin-bottom:14px">${icon('info')}<div><strong>Calendar export is available now; automatic sync is not.</strong>You can download a standards-based .ics file and import it into Google Calendar, Outlook or Apple Calendar. Live OAuth sync and automatic updates are not connected in this release.</div></div><div class="integration-grid">${items.map(([id,name,desc,group])=>`<article class="integration-card"><span class="brand-logo">${brandLogo(id)}</span><div class="integration-copy"><strong>${name}</strong><span>${desc}</span><span class="tiny">${group}</span></div><span class="integration-status" aria-label="Not available yet">Coming soon</span></article>`).join('')}</div><section class="card section-space"><div class="card-header"><div><h2>Calendar & data export</h2><p>Take your published shifts to the calendar app your team already uses.</p></div>${icon('calendar',18)}</div><div class="setting-row"><div><strong>Google Calendar / Outlook / Apple Calendar</strong><span>Download the selected week's published shifts as an .ics calendar file. Import it once in your calendar app.</span></div><button class="btn btn-primary btn-sm" data-action="export-ics">${icon('download')} Download .ics</button></div><div class="setting-row"><div><strong>CSV schedule export</strong><span>Export shifts for the selected week for spreadsheet workflows.</span></div><button class="btn btn-outline btn-sm" data-action="export-csv">Export CSV</button></div><div class="setting-row"><div><strong>Google Calendar import</strong><span>Google Calendar → Settings → Import & export → Select file from your computer → Import.</span></div><a class="link-btn" href="https://calendar.google.com/calendar/u/0/r/settings/export" target="_blank" rel="noopener">Open Google Calendar ↗</a></div><div class="setting-row"><div><strong>Outlook import</strong><span>Outlook Calendar → Add calendar → Upload from file → choose the .ics file.</span></div><a class="link-btn" href="https://outlook.live.com/calendar/" target="_blank" rel="noopener">Open Outlook ↗</a></div></section></section>`}

function authScreen(){
 const mode=state.authMode||'login';
 const brand=`<div class="auth-brand"><span class="brand-mark">${brandMark}</span><div><strong>Rotaboard</strong><small>WORKFORCE COORDINATION</small></div></div>`;
 const note=`<div class="auth-notice"><strong>Secure sign-in (Supabase)</strong><span>Your account, workspace, schedule, attendance, leave and team data are stored in your secured Supabase workspace. Demo accounts remain local-only.</span></div>`;
 let panel='';
 if(mode==='verify'){
  const challenge=readOtpChallenge()||{};const verifyEmail=String(challenge.email||'');
  panel='<div class="auth-heading"><span class="eyebrow">EMAIL VERIFICATION</span><h1>Check your inbox</h1><p>Enter the 6-digit confirmation code sent to <strong>'+escapeHTML(verifyEmail)+'</strong>.</p></div><form id="otpForm" class="auth-form"><input type="hidden" name="email" value="'+escapeHTML(verifyEmail)+'"><label>Verification code</label><input class="field code-input otp-code-input" name="token" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" minlength="6" maxlength="6" required placeholder="000000"><button class="btn btn-primary auth-submit" type="submit">Verify email '+icon('arrowUpRight')+'</button></form><button class="auth-link" data-action="resend-signup-otp">Resend verification code</button><button class="auth-link" data-action="auth-mode" data-value="login">Back to sign in</button>';
 }
 else if(mode==='forgot-password'){
  panel='<div class="auth-heading"><span class="eyebrow">ACCOUNT RECOVERY</span><h1>Reset your password</h1><p>Enter the email address on your Rotaboard account. If it exists, Supabase will send a secure recovery email.</p></div><form id="resetRequestForm" class="auth-form"><label>Email address</label><input class="field" name="email" type="email" autocomplete="email" required placeholder="you@example.com"><button class="btn btn-primary auth-submit" type="submit">Send reset email '+icon('arrowUpRight')+'</button></form><button class="auth-link" data-action="auth-mode" data-value="login">Back to sign in</button>';
 }
 else if(mode==='reset-password'){
  panel='<div class="auth-heading"><span class="eyebrow">SECURE ACCOUNT RECOVERY</span><h1>Choose a new password</h1><p>Enter a new password for your Rotaboard account.</p></div><form id="newPasswordForm" class="auth-form"><label>New password</label><input class="field" name="password" type="password" minlength="8" autocomplete="new-password" required placeholder="At least 8 characters"><label>Confirm new password</label><input class="field" name="confirmPassword" type="password" minlength="8" autocomplete="new-password" required placeholder="Enter it again"><button class="btn btn-primary auth-submit" type="submit">Update password '+icon('arrowUpRight')+'</button></form>';
 } else if(mode==='register') panel=`<div class="auth-heading"><span class="eyebrow">NEW WORKSPACE</span><h1>Set up your business</h1><p>Create your owner account and choose the industry and regional settings for your workspace.</p></div><form id="registerForm" class="auth-form"><label>Owner name</label><input class="field" name="name" required maxlength="70" placeholder="Your full name"><label>Business name</label><input class="field" name="workspace" required maxlength="80" placeholder="e.g. Northstar Market"><label>Industry</label><select class="field" name="industry" required><option value="Retail">Retail store</option><option value="Supermarket">Supermarket / grocery</option><option value="Restaurant">Restaurant / café</option><option value="Hospitality">Hospitality / hotel</option><option value="Warehouse">Warehouse / logistics</option><option value="Services">Service business</option></select><label>Business time zone</label><select class="field" name="timezone"><option>Asia/Dhaka</option><option>Asia/Kolkata</option><option>Asia/Karachi</option><option>Europe/London</option><option>Europe/Berlin</option><option>America/New_York</option><option>America/Chicago</option><option>America/Los_Angeles</option><option>UTC</option></select><label>Business currency</label><select class="field" name="currencyCode"><option value="USD">USD — US Dollar</option><option value="GBP">GBP — British Pound</option><option value="EUR">EUR — Euro</option><option value="BDT">BDT — Bangladeshi Taka</option><option value="INR">INR — Indian Rupee</option><option value="PKR">PKR — Pakistani Rupee</option></select><label>Email address</label><input class="field" name="email" type="email" required placeholder="you@example.com"><label>Password</label><input class="field" name="password" type="password" minlength="8" required placeholder="At least 8 characters"><button class="btn btn-primary auth-submit" type="submit">Create workspace ${icon('arrowUpRight')}</button></form><button class="auth-link" data-action="auth-mode" data-value="login">Already set up? Sign in</button>`;
 else if(mode==='join') panel=`<div class="auth-heading"><span class="eyebrow">TEAM INVITATION</span><h1>Join your team</h1><p>Enter the full invitation code shared by your manager. Paste the complete code, including all characters after ROTA-.</p></div><form id="joinForm" class="auth-form"><label>Invitation code</label><input class="field code-input" name="code" required maxlength="64" placeholder="ROTA-PASTE-THE-FULL-CODE"><label>Your full name</label><input class="field" name="name" required maxlength="70" placeholder="Your full name"><label>Email address</label><input class="field" name="email" type="email" required placeholder="The invited email address"><label>Create a password</label><input class="field" name="password" type="password" minlength="8" required placeholder="At least 8 characters"><button class="btn btn-primary auth-submit" type="submit">Join workspace ${icon('arrowUpRight')}</button></form><button class="auth-link" data-action="auth-mode" data-value="login">Back to sign in</button>`;
 else panel=`<div class="auth-heading"><span class="eyebrow">WELCOME BACK</span><h1>Sign in to Rotaboard</h1><p>Manage shifts and keep your team in sync.</p></div><form id="loginForm" class="auth-form"><label>Email address</label><input class="field" name="email" type="email" autocomplete="email" required placeholder="you@example.com"><label>Password</label><input class="field" name="password" type="password" autocomplete="current-password" required placeholder="Your password"><button class="btn btn-primary auth-submit" type="submit">Sign in ${icon('arrowUpRight')}</button></form><button class="auth-link" data-action="auth-mode" data-value="forgot-password">Forgot password?</button><div class="auth-separator"><span>OR TRY THE DEMO</span></div><div class="demo-login-grid"><button class="btn btn-outline" data-action="demo-login" data-value="acc-demo-manager"><strong>Manager demo</strong><small>Alex Johnson</small></button><button class="btn btn-outline" data-action="demo-login" data-value="acc-demo-emma"><strong>Staff demo</strong><small>Emma Wilson</small></button></div><div class="auth-bottom"><button class="auth-link" data-action="auth-mode" data-value="register">Create a business workspace</button><button class="auth-link" data-action="auth-mode" data-value="join">Join with invite code</button></div>`;
 return `<main class="auth-screen"><section class="auth-left"><div class="auth-left-inner">${brand}<div class="auth-pitch"><span class="eyebrow">BETTER SHIFTS. BETTER TEAMWORK.</span><h2>Your team,<br><em>on the same page.</em></h2><p>Build a rota, share shift changes and give every team member a clear view of the week.</p><div class="auth-feature-list"><span>${icon('calendar')} Clear weekly schedules</span><span>${icon('users')} Manager and staff access</span><span>${icon('repeat')} Shift cover and swaps</span></div><div class="auth-side-note"><span class="auth-note-mark">✳</span><div><strong>Built around the rhythm of service.</strong><small>Schedules, people and handovers — thoughtfully in sync.</small></div></div></div><small class="auth-copyright">ROTABOARD · WORKFORCE COORDINATION</small></div></section><section class="auth-right"><div class="auth-panel">${panel}${note}</div></section></main>`;
}
function localPasswordHash(value){let h=2166136261;for(let i=0;i<value.length;i++){h^=value.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(16).padStart(8,'0')}
function setSession(account){state.sessionUserId=account.id;state.role=account.role==='manager'?'manager':'staff';state.staffViewUserId=account.personId;state.page='overview';persist();render()}
async function beginEmailOtpVerification(email){
 saveOtpChallenge(email,{lastResendAt:Date.now()});state.authMode='verify';render();toast('Signup confirmation requested. Check your inbox for the 6-digit code.');
}
async function handleOtpSubmit(form){
 const data=Object.fromEntries(new FormData(form).entries());const challenge=readOtpChallenge()||{};
 const email=String(data.email||'').trim().toLowerCase();const token=String(data.token||'').replace(/\s+/g,'');
 if(!sb){toast('Supabase could not load. Check your internet connection and reload.','error');return}
 if(!challenge.email||challenge.email!==email){toast('This verification request is no longer available. Start signup again.','error');return}
 if(!/^\d{6}$/.test(token)){toast('Enter the 6-digit code from your email.','error');return}
 const btn=form.querySelector('button[type="submit"]');if(btn)btn.disabled=true;
 try{const {data:r,error}=await sb.auth.verifyOtp({email,token,type:'signup'});if(error){toast(friendlyAuthError(error),'error');return}clearOtpChallenge();if(r&&r.user){await enterCloud(r.user);return}toast('Email verified. Please sign in.');state.authMode='login';render();}
 catch(e){toast(friendlyAuthError(e),'error')}
 finally{if(btn&&btn.isConnected)btn.disabled=false}
}
async function resendSignupOtp(){
 const challenge=readOtpChallenge();const email=String(challenge?.email||'').trim().toLowerCase();
 if(!email||!sb){toast('Start signup again to request a new verification code.','error');return}
 const waitMs=60000-(Date.now()-Number(challenge.lastResendAt||0));if(challenge.lastResendAt&&waitMs>0){toast('Please wait '+Math.ceil(waitMs/1000)+' seconds before requesting another code.','warning');return}
 try{const {error}=await sb.auth.resend({type:'signup',email});if(error)throw error;saveOtpChallenge(email,{lastResendAt:Date.now()});toast('A new signup confirmation email has been requested.')}catch(e){toast(friendlyAuthError(e),'error')}
}
async function requestPasswordReset(form){
 const data=Object.fromEntries(new FormData(form).entries());const email=String(data.email||'').trim().toLowerCase();
 if(!sb){toast('Supabase could not load. Check your internet connection and reload.','error');return}
 const btn=form.querySelector('button[type="submit"]');if(btn)btn.disabled=true;
 try{const redirectTo=window.location.origin+window.location.pathname;const {error}=await sb.auth.resetPasswordForEmail(email,{redirectTo});if(error)throw error;toast('If an account exists for that email, a password reset email has been sent.');state.authMode='login';render();}
 catch(e){toast(friendlyAuthError(e),'error')}
 finally{if(btn&&btn.isConnected)btn.disabled=false}
}
async function submitNewPassword(form){
 const data=Object.fromEntries(new FormData(form).entries());const password=String(data.password||'');const confirmPassword=String(data.confirmPassword||'');
 if(!sb){toast('Supabase could not load. Check your internet connection and reload.','error');return}
 if(password.length<8){toast('Use at least 8 characters for your new password.','error');return}if(password!==confirmPassword){toast('The passwords do not match.','error');return}
 const btn=form.querySelector('button[type="submit"]');if(btn)btn.disabled=true;
 try{const {data:r,error}=await sb.auth.updateUser({password});if(error)throw error;state.recoveryPending=false;toast('Password updated successfully.');if(r&&r.user){await enterCloud(r.user);return}state.authMode='login';render();}
 catch(e){toast(friendlyAuthError(e),'error')}
 finally{if(btn&&btn.isConnected)btn.disabled=false}
}
async function handleAuthSubmit(form){
 const data=Object.fromEntries(new FormData(form).entries());const id=form.id;
 if(!sb){toast('Supabase could not load. Check your internet connection and reload.','error');return}
 const btn=form.querySelector('button[type="submit"]');if(btn)btn.disabled=true;
 const email=String(data.email||'').trim().toLowerCase();const password=String(data.password||'');
 const name=String(data.name||'').trim();
 const confirmMsg=()=>{state.authMode='login';render();toast('Account created. Check your email to confirm it, then sign in.')};
 try{
  if(id==='loginForm'){
   const {data:r,error}=await sb.auth.signInWithPassword({email,password});
   if(error){toast(friendlyAuthError(error),'error');return}
   await enterCloud(r.user);return}
  if(id==='registerForm'){
   const ws=String(data.workspace||'').trim();
   savePending(email,{type:'workspace',name:ws,industry:data.industry||'Retail',timezone:data.timezone||'Asia/Dhaka',currencyCode:data.currencyCode||'USD'});
   const {data:r,error}=await sb.auth.signUp({email,password,options:{emailRedirectTo:window.location.origin+window.location.pathname,data:{full_name:name}}});
   if(error){takePending(email);toast(friendlyAuthError(error),'error');return}
   if(r.user&&Array.isArray(r.user.identities)&&r.user.identities.length===0){takePending(email);toast('This email already has an account. Sign in or reset your password.','error');state.authMode='login';render();return}
   if(!r.session){if(AUTH_MODE==='otp'){await beginEmailOtpVerification(email);return}confirmMsg();return}
   await enterCloud(r.user);return}
  if(id==='joinForm'){
   const code=String(data.code||'').trim().toUpperCase();
   savePending(email,{type:'invite',code});
   let r=await sb.auth.signInWithPassword({email,password});
   if(r.error){r=await sb.auth.signUp({email,password,options:{emailRedirectTo:window.location.origin+window.location.pathname,data:{full_name:name}}});if(r.error){takePending(email);toast(friendlyAuthError(r.error),'error');return}}
   if(r.data.user&&Array.isArray(r.data.user.identities)&&r.data.user.identities.length===0){takePending(email);toast('This email already has an account. Sign in or reset your password.','error');state.authMode='login';render();return}
   if(!r.data.session){if(AUTH_MODE==='otp'){await beginEmailOtpVerification(email);return}confirmMsg();return}
   await enterCloud(r.data.user);return}
 }catch(e){toast(friendlyAuthError(e),'error')}
 finally{if(btn&&btn.isConnected)btn.disabled=false}
}
function render(){if(!state.sessionUserId){$('#app').innerHTML=authScreen();return}if(!isManager()&&['approvals','settings','integrations','reports','branches','audit'].includes(state.page))state.page='overview';const pages={overview:overviewPage,schedule:schedulePage,timeclock:timeClockPage,leave:leavePage,tasks:tasksPage,inventory:inventoryPage,swaps:()=>swapsPage(false),approvals:()=>swapsPage(true),team:teamPage,availability:availabilityPage,notifications:notificationsPage,profile:profilePage,settings:settingsPage,integrations:integrationsPage,reports:reportsPage,branches:branchesPage,audit:auditPage};const fn=pages[state.page]||overviewPage;$('#app').innerHTML=`<div class="shell">${sidebar()}<div class="main">${topbar()}<main class="content" id="content">${fn()}</main>${mobileNav()}</div></div><div class="scrim" id="scrim" data-action="close-menu"></div>`;}
function toast(message,kind='success'){const id=uid();const region=$('#toasts');const node=document.createElement('div');node.className='toast';node.dataset.toast=id;node.dataset.kind=kind;node.innerHTML=`${icon(kind==='error'?'alert':kind==='warning'?'info':'checkCircle',17)}<span>${escapeHTML(message)}</span>`;region.append(node);setTimeout(()=>node.remove(),3400)}
function showModal(title,body,opts={}){modal={title,body,wide:!!opts.wide,submit:opts.submit||null,footer:opts.footer??true};const root=document.createElement('div');root.className='modal-backdrop';root.id='modalRoot';root.innerHTML=`<section class="modal ${modal.wide?'wide':''}" role="dialog" aria-modal="true" aria-labelledby="modalTitle"><header class="modal-head"><h2 id="modalTitle">${title}</h2><button class="close-btn" data-action="close-modal" aria-label="Close">${icon('close')}</button></header><div class="modal-body">${body}</div>${modal.footer?`<footer class="modal-foot"><button class="btn btn-outline" data-action="close-modal">Cancel</button>${modal.submit?`<button class="btn btn-primary" data-action="modal-submit">${modal.submit.label||'Save'}</button>`:''}</footer>`:''}</section>`;document.body.append(root);$('#modalRoot').addEventListener('click',e=>{if(e.target.id==='modalRoot')closeModal()});setTimeout(()=>$('#modalRoot input:not([type=hidden]),#modalRoot select')?.focus(),30)}
function closeModal(){modal=null;$('#modalRoot')?.remove()}
function createShiftModal(existing=null){if(!isManager()){toast('Manager permissions are required.','error');return}const s=existing?shift(existing):null;const date=s?.date||state.selectedDate||iso(startWeek);const branches=(state.branches||[]).filter(b=>b.active);const branchOptions=branches.map(b=>`<option ${s?.location===b.name?'selected':''}>${escapeHTML(b.name)}</option>`).join('');const body=`<form id="shiftForm"><div class="form-grid"><div class="form-field full"><label for="shiftRole">Position / role</label><select class="field" id="shiftRole" name="role"><option ${s?.role==='Barista'?'selected':''}>Barista</option><option ${s?.role==='Cashier'?'selected':''}>Cashier</option><option ${s?.role==='Service'?'selected':''}>Service</option></select></div><div class="form-field"><label for="shiftDate">Date</label><input class="field" id="shiftDate" name="date" type="date" value="${date}" required></div><div class="form-field"><label for="shiftEmployee">Assign to</label><select class="field" id="shiftEmployee" name="employee"><option value="">Unassigned</option>${state.staff.filter(p=>p.active&&!p.removed).map(p=>`<option ${s?.employee===p.name?'selected':''}>${escapeHTML(p.name)}</option>`).join('')}</select></div><div class="form-field"><label for="shiftStart">Start time</label><input class="field" id="shiftStart" name="start" type="time" value="${s?.start||'09:00'}" required></div><div class="form-field"><label for="shiftEnd">End time</label><input class="field" id="shiftEnd" name="end" type="time" value="${s?.end||'17:00'}" required></div><div class="form-field full"><label for="shiftLocation">Business location</label><select class="field" id="shiftLocation" name="location">${branchOptions||`<option>${escapeHTML(state.workspace.name)}</option>`}</select></div><div class="form-field full"><label for="shiftStatus">Schedule status</label><select class="field" id="shiftStatus" name="status"><option value="draft" ${!s||s.status==='draft'?'selected':''}>Save as draft — not visible to staff</option><option value="published" ${s?.status==='published'?'selected':''}>Publish immediately</option></select></div></div><p class="field-help">Conflicts with overlapping shifts, approved leave and unavailable days are checked before saving. Draft shifts are visible to managers only until weekly publication.</p><input type="hidden" name="shiftId" value="${s?.id||''}"></form>`;showModal(s?'Edit shift':'Create shift',body,{submit:{label:s?'Save changes':'Save shift'}})}
function createRequestModal(){const choices=state.shifts.filter(s=>s.employee===currentName()&&s.status==='published');const body=`<form id="requestForm"><label for="requestType">Request type</label><select class="field" id="requestType" name="type"><option value="cover">Find someone to cover my shift</option><option value="exchange">Exchange shifts with a teammate</option></select><label for="requestShift">My shift</label><select class="field" id="requestShift" name="shiftId">${choices.map(s=>`<option value="${s.id}">${fmtDay(s.date,{weekday:'short',month:'short',day:'numeric'})} · ${time12(s.start)} – ${time12(s.end)} · ${s.role}</option>`).join('')}</select><div id="exchangeField" hidden><label for="requestedShift">Shift I would like to exchange</label><select class="field" id="requestedShift" name="requestedShiftId"><option value="">Select a teammate shift</option>${state.shifts.filter(s=>s.employee&&s.employee!==currentName()&&s.status==='published').map(s=>`<option value="${s.id}">${escapeHTML(s.employee)} · ${fmtDay(s.date,{weekday:'short',month:'short',day:'numeric'})} · ${time12(s.start)} · ${s.role}</option>`).join('')}</select></div><label for="requestNote">Note (optional)</label><textarea id="requestNote" name="note" placeholder="Add context for your teammates..."></textarea><p class="field-help">Creating a request does not change the published schedule. A manager must approve the claim.</p></form>`;showModal('New shift request',body,{submit:{label:'Create request'}})}
function editStaffModal(id){if(!isManager())return;const p=state.staff.find(x=>x.id===id);if(!p||p.removed)return;const body=`<form id="staffEditForm"><div class="form-grid"><div class="form-field full"><label>Full name</label><input class="field" name="name" value="${escapeHTML(p.name)}" ${state.cloud?'readonly':''} required></div><div class="form-field full"><label>Email</label><input class="field" type="email" name="email" value="${escapeHTML(p.email)}" ${state.cloud?'disabled':''} ${!p.email?'disabled':''} required></div><div class="form-field"><label>Role</label><select class="field" name="role">${['Manager','Barista','Cashier','Service'].map(r=>`<option ${p.role===r?'selected':''}>${r}</option>`).join('')}</select></div><div class="form-field"><label>Department</label><input class="field" name="department" value="${escapeHTML(p.department||'Team')}"></div><div class="form-field"><label>Hourly pay rate</label><input class="field" name="hourlyRate" type="number" min="0" step="0.01" value="${Number(p.hourlyRate)||0}"></div><div class="form-field"><label>Workspace status</label><select class="field" name="active"><option value="true" ${p.active?'selected':''}>Active</option><option value="false" ${!p.active?'selected':''}>Inactive</option></select></div></div><input type="hidden" name="staffId" value="${p.id}"></form>`;showModal('Edit team member',body,{submit:{label:'Save staff details'}})}
function createTaskModal(existing=null){
 if(!isManager()){toast('Manager permissions are required.','error');return}
 const t=existing||null;
 const members=state.staff.filter(p=>p.active&&!p.removed);
 const memberOptions=members.map(p=>`<option value="${p.id}" ${t?.assignedToId===p.id?'selected':''}>${escapeHTML(p.name)} · ${escapeHTML(p.role)}</option>`).join('');
 const branchOptions=(state.branches||[]).filter(b=>b.active).map(b=>`<option value="${b.id}" ${t?.branchId===b.id?'selected':''}>${escapeHTML(b.name)}</option>`).join('');
 const due=t?.dueAt?(()=>{const d=new Date(t.dueAt);return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16)})():'';
 const body=`<form id="taskForm"><label for="taskTitle">Task title</label><input class="field" id="taskTitle" name="title" required minlength="3" maxlength="160" value="${escapeHTML(t?.title||'')}" placeholder="e.g. Prepare the weekly stock count"><label for="taskDescription">Description</label><textarea class="field" id="taskDescription" name="description" rows="3" placeholder="Add instructions or context...">${escapeHTML(t?.description||'')}</textarea><div class="form-grid"><div class="form-field"><label for="taskAssignee">Assign to</label><select class="field" id="taskAssignee" name="assignedTo"><option value="">Unassigned</option>${memberOptions}</select></div><div class="form-field"><label for="taskPriority">Priority</label><select class="field" id="taskPriority" name="priority"><option value="low" ${t?.priority==='low'?'selected':''}>Low</option><option value="normal" ${!t||t.priority==='normal'?'selected':''}>Normal</option><option value="high" ${t?.priority==='high'?'selected':''}>High</option><option value="urgent" ${t?.priority==='urgent'?'selected':''}>Urgent</option></select></div><div class="form-field"><label for="taskDue">Deadline</label><input class="field" id="taskDue" name="dueAt" type="datetime-local" value="${due}"></div><div class="form-field"><label for="taskLocation">Location</label><select class="field" id="taskLocation" name="branchId"><option value="">All locations</option>${branchOptions}</select></div><div class="form-field"><label for="taskStatus">Status</label><select class="field" id="taskStatus" name="status"><option value="todo" ${!t||t.status==='todo'?'selected':''}>To do</option><option value="in_progress" ${t?.status==='in_progress'?'selected':''}>In progress</option><option value="blocked" ${t?.status==='blocked'?'selected':''}>Blocked</option><option value="done" ${t?.status==='done'?'selected':''}>Done</option></select></div></div><input type="hidden" name="taskId" value="${t?.id||''}"><p class="field-help">Only managers can create or reassign tasks. Staff can update the status of tasks assigned to them.</p></form>`;
 showModal(t?'Edit task':'Create task',body,{submit:{label:t?'Save changes':'Create task'}});
}

function inventoryItemModal(existing=null){
 if(!isManager()){toast('Manager permissions are required.','error');return}
 const item=existing||null;
 const body='<form id="inventoryItemForm"><div class="form-grid">'+
 '<div class="form-field full"><label for="inventoryItemName">Item name</label><input class="field" id="inventoryItemName" name="name" minlength="2" maxlength="140" required value="'+escapeHTML(item?.name||'')+'" placeholder="e.g. Arabica coffee beans"></div>'+
 '<div class="form-field"><label for="inventoryItemSku">SKU / code</label><input class="field" id="inventoryItemSku" name="sku" maxlength="50" required value="'+escapeHTML(item?.sku||'')+'" placeholder="e.g. BEANS-001"></div>'+
 '<div class="form-field"><label for="inventoryItemCategory">Category</label><input class="field" id="inventoryItemCategory" name="category" maxlength="80" value="'+escapeHTML(item?.category||'')+'" placeholder="e.g. Ingredients"></div>'+
 '<div class="form-field"><label for="inventoryItemUnit">Unit</label><input class="field" id="inventoryItemUnit" name="unit" maxlength="24" required value="'+escapeHTML(item?.unit||'unit')+'" placeholder="pcs, kg, carton"></div>'+
 '<div class="form-field"><label for="inventoryItemThreshold">Low-stock threshold</label><input class="field" id="inventoryItemThreshold" name="lowStockThreshold" type="number" min="0" step="0.001" required value="'+escapeHTML(item?.lowStockThreshold??0)+'"></div>'+
 (item?'<div class="form-field full"><label for="inventoryItemActive">Item state</label><select class="field" id="inventoryItemActive" name="isActive"><option value="true" '+(item.isActive!==false?'selected':'')+'>Active</option><option value="false" '+(item.isActive===false?'selected':'')+'>Inactive — retain stock history</option></select></div>':'')+
 '</div><input type="hidden" name="itemId" value="'+(item?.id||'')+'"><p class="field-help">SKU is unique within this workspace. Items are deactivated, not deleted, so historical stock movements remain intact.</p></form>';
 showModal(item?'Edit inventory item':'Add inventory item',body,{wide:true,submit:{label:item?'Save changes':'Create item'}});
}
function inventoryMovementModal(){
 if(!isManager()){toast('Manager permissions are required.','error');return}
 const items=(state.inventoryItems||[]).filter(i=>i.isActive!==false);
 const branches=(state.branches||[]).filter(b=>b.active);
 const itemOptions=items.map(i=>'<option value="'+i.id+'">'+escapeHTML(i.name)+' · '+escapeHTML(i.sku)+'</option>').join('');
 const branchOptions=branches.map(b=>'<option value="'+b.id+'">'+escapeHTML(b.name)+'</option>').join('');
 const body='<form id="inventoryMovementForm"><div class="form-grid">'+
 '<div class="form-field full"><label for="inventoryMoveItem">Item</label><select class="field" id="inventoryMoveItem" name="itemId" required>'+itemOptions+'</select></div>'+
 '<div class="form-field"><label for="inventoryMoveBranch">Location</label><select class="field" id="inventoryMoveBranch" name="branchId" required>'+branchOptions+'</select></div>'+
 '<div class="form-field"><label for="inventoryMoveType">Movement</label><select class="field" id="inventoryMoveType" name="movementType"><option value="receive">Receive stock</option><option value="opening">Opening balance (once)</option><option value="adjustment">Stock adjustment (+ or −)</option></select></div>'+
 '<div class="form-field"><label for="inventoryMoveQuantity">Quantity change</label><input class="field" id="inventoryMoveQuantity" name="quantity" type="number" step="0.001" required placeholder="e.g. 12 or -2"></div>'+
 '<div class="form-field full"><label for="inventoryMoveReason">Reason</label><textarea class="field" id="inventoryMoveReason" name="reason" minlength="3" maxlength="300" required placeholder="Delivery reference, stock count or adjustment reason"></textarea></div>'+
 '</div><p class="field-help">Receiving and opening quantities must be positive. For adjustments, use a negative quantity to reduce stock. Stock cannot go below zero.</p></form>';
 showModal('Record stock movement',body,{wide:true,submit:{label:'Record movement'}});
}
function inventoryTransferModal(){
 if(!isManager()){toast('Manager permissions are required.','error');return}
 const items=(state.inventoryItems||[]).filter(i=>i.isActive!==false);
 const branches=(state.branches||[]).filter(b=>b.active);
 const itemOptions=items.map(i=>'<option value="'+i.id+'">'+escapeHTML(i.name)+' · '+escapeHTML(i.sku)+'</option>').join('');
 const fromOptions=branches.map(b=>'<option value="'+b.id+'">'+escapeHTML(b.name)+'</option>').join('');
 const toOptions=branches.map((b,i)=>'<option value="'+b.id+'" '+(i===1?'selected':'')+'>'+escapeHTML(b.name)+'</option>').join('');
 const body='<form id="inventoryTransferForm"><label for="inventoryTransferItem">Item</label><select class="field" id="inventoryTransferItem" name="itemId" required>'+itemOptions+'</select><div class="form-grid">'+
 '<div class="form-field"><label for="inventoryTransferFrom">From location</label><select class="field" id="inventoryTransferFrom" name="fromBranchId" required>'+fromOptions+'</select></div>'+
 '<div class="form-field"><label for="inventoryTransferTo">To location</label><select class="field" id="inventoryTransferTo" name="toBranchId" required>'+toOptions+'</select></div>'+
 '<div class="form-field"><label for="inventoryTransferQuantity">Quantity</label><input class="field" id="inventoryTransferQuantity" name="quantity" type="number" min="0.001" step="0.001" required></div>'+
 '<div class="form-field full"><label for="inventoryTransferReason">Reason</label><textarea class="field" id="inventoryTransferReason" name="reason" minlength="3" maxlength="300" required placeholder="Why is this stock being moved?"></textarea></div></div>'+
 '<p class="field-help">A transfer creates a linked outgoing and incoming ledger entry in one database transaction.</p></form>';
 showModal('Transfer stock between locations',body,{wide:true,submit:{label:'Transfer stock'}});
}

function addBranchModal(){const body=`<form id="branchForm"><label for="branchName">Branch name</label><input class="field" id="branchName" name="name" required placeholder="e.g. Riverside Café — Uptown"><label for="branchAddress">Address / area</label><input class="field" id="branchAddress" name="address" placeholder="Street, neighbourhood or city"></form>`;showModal('Add location',body,{submit:{label:'Add branch'}})}
function leaveRequestModal(){const body=`<form id="leaveForm"><label>Leave type</label><select class="field" name="type"><option>Annual leave</option><option>Sick leave</option><option>Personal leave</option><option>Unpaid leave</option></select><div class="form-grid"><div class="form-field"><label>Start date</label><input class="field" type="date" name="startDate" min="${iso(new Date())}" required></div><div class="form-field"><label>End date</label><input class="field" type="date" name="endDate" min="${iso(new Date())}" required></div></div><label>Reason / note</label><textarea name="reason" class="field" placeholder="Add a note for your manager..."></textarea></form>`;showModal('Request time off',body,{submit:{label:'Submit request'}})}
function inviteModal(){const body=`<form id="inviteForm"><label for="inviteName">Full name</label><input class="field" id="inviteName" name="name" required placeholder="e.g. Jordan Lee"><label for="inviteEmail">Email address</label><input class="field" id="inviteEmail" name="email" type="email" required placeholder="name@example.com"><label for="inviteRole">Role</label><select class="field" id="inviteRole" name="role"><option>Barista</option><option>Cashier</option><option>Service</option><option>Manager</option></select><p class="field-help">${state.cloud?'Creates a secure, one-time invitation code. Share it with the invitee; email delivery is not configured.':'This creates a local demo team member only. Sending a real invitation email requires authentication and an email service.'}</p></form>`;showModal('Invite a teammate',body,{submit:{label:state.cloud?'Create invitation code':'Add demo member'}})}
function handleModalSubmit(form){const data=Object.fromEntries(new FormData(form).entries());const formId=form.getAttribute('id');if(formId==='inventoryItemForm'){const sku=String(data.sku||'').trim().toUpperCase(),name=String(data.name||'').trim(),unit=String(data.unit||'').trim(),threshold=Number(data.lowStockThreshold);if(name.length<2||name.length>140||!sku||sku.length>50||!unit||unit.length>24||!Number.isFinite(threshold)||threshold<0){toast('Enter valid item details and a non-negative low-stock threshold.','error');return}const existing=(state.inventoryItems||[]).find(i=>i.id===data.itemId);if((state.inventoryItems||[]).some(i=>i.id!==data.itemId&&String(i.sku).toLowerCase()===sku.toLowerCase())){toast('That SKU is already used in this workspace.','error');return}const item={id:existing?.id||uid(),sku,name,category:String(data.category||'').trim(),unit,lowStockThreshold:threshold,isActive:data.isActive!=='false',createdAt:existing?.createdAt||new Date().toISOString()};if(existing)Object.assign(existing,item);else state.inventoryItems.unshift(item);logAudit(existing?'Updated inventory item':'Created inventory item',item.sku+' · '+item.name);persist();closeModal();render();toast(existing?'Inventory item updated.':'Inventory item created.');return}if(formId==='inventoryMovementForm'){const itemId=data.itemId,branchId=data.branchId,type=data.movementType,qty=Number(data.quantity),reason=String(data.reason||'').trim();const item=(state.inventoryItems||[]).find(i=>i.id===itemId),branch=(state.branches||[]).find(b=>b.id===branchId);if(!item||!branch||!branch.active||!['opening','receive','adjustment'].includes(type)||!Number.isFinite(qty)||qty===0||reason.length<3||reason.length>300){toast('Check the item, location, quantity and reason.','error');return}if(type!=='adjustment'&&qty<=0){toast('Opening and receiving quantities must be positive.','error');return}if(type==='opening'&&(state.inventoryMovements||[]).some(m=>m.itemId===itemId&&m.branchId===branchId&&m.movementType==='opening')){toast('An opening balance has already been recorded for this item and location.','error');return}if(inventoryOnHand(itemId,branchId)+qty<0){toast('This adjustment would make stock negative.','error');return}state.inventoryMovements.unshift({id:uid(),itemId,branchId,movementType:type,quantityDelta:qty,reason,createdAt:new Date().toISOString()});logAudit('Recorded stock movement',item.sku+' · '+type+' · '+qty+' '+item.unit);persist();closeModal();render();toast('Stock movement recorded.');return}if(formId==='inventoryTransferForm'){const itemId=data.itemId,from=data.fromBranchId,to=data.toBranchId,qty=Number(data.quantity),reason=String(data.reason||'').trim();const item=(state.inventoryItems||[]).find(i=>i.id===itemId),fromBranch=(state.branches||[]).find(b=>b.id===from),toBranch=(state.branches||[]).find(b=>b.id===to);if(!item||!fromBranch?.active||!toBranch?.active||from===to||!Number.isFinite(qty)||qty<=0||reason.length<3||reason.length>300){toast('Choose an item, two active locations, a positive quantity and a valid reason.','error');return}if(inventoryOnHand(itemId,from)<qty){toast('There is not enough stock at the source location.','error');return}const group=uid(),now=new Date().toISOString();state.inventoryMovements.unshift({id:uid(),itemId,branchId:from,movementType:'transfer_out',quantityDelta:-qty,reason,transferGroupId:group,createdAt:now},{id:uid(),itemId,branchId:to,movementType:'transfer_in',quantityDelta:qty,reason,transferGroupId:group,createdAt:now});logAudit('Transferred inventory',item.sku+' · '+qty+' '+item.unit);persist();closeModal();render();toast('Stock transferred between locations.');return}if(formId==='taskForm'){if(state.cloud){rbHandleCloudForm(form).catch(error=>toast(rbCloudError(error),'error'));return}const title=String(data.title||'').trim();if(title.length<3){toast('Task title must be at least 3 characters.','error');return}const assignee=state.staff.find(p=>p.id===data.assignedTo);const branch=state.branches.find(b=>b.id===data.branchId);const existing=(state.tasks||[]).find(t=>t.id===data.taskId);const task={id:existing?.id||uid(),title,description:String(data.description||'').trim(),assignedToId:assignee?.id||null,assignee:assignee?.name||null,branchId:branch?.id||null,location:branch?.name||'',dueAt:data.dueAt?new Date(data.dueAt).toISOString():null,priority:data.priority||'normal',status:data.status||'todo',createdAt:existing?.createdAt||new Date().toISOString()};if(existing)Object.assign(existing,task);else state.tasks.unshift(task);logAudit(existing?'Updated task':'Created task',task.title);persist();closeModal();render();toast(existing?'Task updated.':'Task created.');return}if(formId==='shiftForm'){if(data.end<=data.start){toast('End time must be later than start time. Overnight shifts need a separate shift rule.','error');return}const old=data.shiftId?shift(data.shiftId):null;const conflicts=shiftConflicts(data.date,data.start,data.end,data.employee,data.shiftId);if(conflicts.length){toast(`Cannot assign shift: ${conflicts.join(' · ')}`,'error');return}const warnings=shiftWarnings(data.date,data.employee);if(warnings.length&&!confirm(warnings.join('\n')+'\n\nSave this shift anyway?'))return;if(data.employee&&state.leaves.some(l=>l.employee===data.employee&&l.status==='pending'&&l.startDate<=data.date&&l.endDate>=data.date)){toast('This employee has a pending leave request for that date. Review it before assigning.','error');return}if(old){Object.assign(old,{date:data.date,role:data.role,employee:data.employee||null,start:data.start,end:data.end,location:data.location,status:data.status||old.status});logAudit('Updated shift',`${data.role} · ${data.date} · ${data.employee||'Unassigned'}`);toast('Shift updated in this browser.')}else{state.shifts.push({id:uid(),date:data.date,role:data.role,employee:data.employee||null,start:data.start,end:data.end,location:data.location,status:data.status||'draft'});logAudit('Created shift',`${data.role} · ${data.date} · ${data.employee||'Unassigned'} · ${data.status||'draft'}`);toast(data.status==='published'?'Shift created and published.':'Shift saved as draft.')}state.selectedDate=data.date;persist();closeModal();render();return}if(formId==='requestForm'){if(!data.shiftId){toast('You need an assigned shift before requesting coverage.','error');return}state.requests.unshift({id:uid(),shiftId:data.shiftId,type:data.type==='exchange'?'exchange':'cover',requester:currentName(),claimant:null,requestedShiftId:data.requestedShiftId||null,status:'open',note:data.note||'',createdAt:Date.now()});notify('New shift request created','Your request is now visible to eligible team members.','swap');logAudit('Created shift request',`${currentName()} · ${data.type}`);persist();closeModal();state.page='swaps';render();toast('Shift request created.');return}if(formId==='inviteForm'){if(state.cloud){createCloudInvite(data);return}const email=String(data.email||'').trim().toLowerCase();if(state.staff.some(p=>p.email.toLowerCase()===email&&!p.removed)||state.invites.some(i=>i.email.toLowerCase()===email&&i.status==='pending')){toast('An active account or pending invitation already uses this email.','error');return}const bytes=new Uint8Array(5);crypto.getRandomValues(bytes);const code='ROTA-'+Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('').toUpperCase();const inv={id:uid(),name:data.name.trim(),email,role:data.role,code,status:'pending',createdAt:Date.now()};state.invites.push(inv);logAudit('Created team invitation',`${inv.name} · ${email} · ${inv.role}`);notify('Invitation created',`Share code ${code} with ${inv.name} at ${email}.`,'team');persist();closeModal();render();showModal('Invitation ready',`<div class="invite-code-panel"><strong>${escapeHTML(code)}</strong><p>Share this code with ${escapeHTML(inv.name)}. They must join using the invited email address. This local demo does not send email.</p><button class="btn btn-outline" data-action="copy-invite" data-value="${escapeHTML(code)}">${icon('file')} Copy invitation code</button></div>`,{footer:false});return}if(formId==='staffEditForm'){const p=state.staff.find(x=>x.id===data.staffId);if(!p)return;if(state.staff.some(x=>x.id!==p.id&&!x.removed&&x.email.toLowerCase()===data.email.trim().toLowerCase())){toast('That email is already used by another team member.','error');return}const oldName=p.name;Object.assign(p,{name:data.name.trim(),email:data.email.trim(),role:data.role,department:data.department.trim()||'Team',hourlyRate:Math.max(0,Number(data.hourlyRate)||0),active:data.active==='true'});if(!p.active){state.shifts.forEach(x=>{if(x.employee===p.name&&x.date>=iso(new Date()))x.employee=null})}if(oldName!==p.name){state.shifts.forEach(x=>{if(x.employee===oldName)x.employee=p.name});state.attendance.forEach(x=>{if(x.employee===oldName)x.employee=p.name});state.leaves.forEach(x=>{if(x.employee===oldName)x.employee=p.name});if(state.availability[oldName]){state.availability[p.name]=state.availability[oldName];delete state.availability[oldName]}}logAudit('Updated staff member',`${oldName} → ${p.name} · ${p.role} · ${p.active?'active':'inactive'}`);persist();closeModal();render();toast('Staff profile updated.');return}if(formId==='overtimeForm'){const threshold=Number(data.threshold),multiplier=Number(data.multiplier);if(!Number.isFinite(threshold)||threshold<=0||threshold>168||!Number.isFinite(multiplier)||multiplier<1||multiplier>5){toast('Enter a valid threshold and overtime multiplier.','error');return}state.overtimeThreshold=threshold;state.overtimeMultiplier=multiplier;logAudit('Updated payroll assumptions',`${threshold} hours/week · ${multiplier}x multiplier`);persist();render();toast('Payroll assumptions saved.');return}if(formId==='branchForm'){const name=data.name.trim();if(state.branches.some(b=>b.name.toLowerCase()===name.toLowerCase())){toast('A branch with that name already exists.','error');return}state.branches.push({id:uid(),name,address:data.address.trim(),active:true});logAudit('Added location',name);persist();closeModal();render();toast('Branch added.');return}if(formId==='leaveForm'){if(data.endDate<data.startDate){toast('End date must be on or after start date.','error');return}if(state.leaves.some(l=>l.employee===currentName()&&l.status==='pending'&&l.startDate<=data.endDate&&data.startDate<=l.endDate)){toast('You already have a pending leave request overlapping those dates.','error');return}const leave={id:uid(),employee:currentName(),type:data.type,startDate:data.startDate,endDate:data.endDate,reason:data.reason.trim(),status:'pending',createdAt:Date.now()};state.leaves.unshift(leave);notify('Leave request submitted',`${leave.employee} requested ${leave.type} from ${leave.startDate} to ${leave.endDate}.`,'info');logAudit('Submitted leave request',`${leave.employee} · ${leave.startDate} to ${leave.endDate}`);persist();closeModal();state.page='leave';render();toast('Leave request submitted to your manager.');return}}
function shiftDetail(id){const s=shift(id);if(!s)return;const r=state.requests.find(x=>x.shiftId===id&&['open','claimed'].includes(x.status));const body=`<div class="request-top">${status(s.status||'published')}<span class="eyebrow">${escapeHTML(s.role)}</span></div><div style="margin:13px 0"><strong style="font-size:20px;letter-spacing:-.04em">${fmtDay(s.date,{weekday:'long',month:'long',day:'numeric'})}</strong><p class="muted small" style="margin:4px 0">${time12(s.start)} – ${time12(s.end)}</p></div><div class="setting-row"><div><strong>Assigned employee</strong><span>${escapeHTML(s.employee||'No one assigned')}</span></div>${s.employee?avatar(s.employee):status('open')}</div><div class="setting-row"><div><strong>Location</strong><span>${escapeHTML(s.location||state.workspace.name)}</span></div></div>${r?`<div class="banner" style="margin-top:13px">${icon('repeat')}<div><strong>Active request</strong>${escapeHTML(r.type)} · ${status(r.status)}</div></div>`:''}<p class="field-help">${state.cloud?'This shift is stored in your shared workspace. Changes are permission-checked by Supabase.':'Demo data only. Publishing, time-zone validation and permissions must be enforced by the production backend.'}</p>`;const foot=isManager()?`<button class="btn btn-outline" data-action="edit-shift" data-id="${id}">${icon('edit')} Edit shift</button>`:'';showModal('Shift details',body,{footer:false});if(foot){const f=document.createElement('footer');f.className='modal-foot';f.innerHTML=`<button class="btn btn-outline" data-action="close-modal">Close</button>${foot}`;$('#modalRoot .modal').append(f)}}
function requestDetail(id){const r=state.requests.find(x=>x.id===id);if(!r)return;const s=shift(r.shiftId);showModal('Request details',`<div class="request-top"><strong>${r.type==='exchange'?'Shift exchange':r.type==='open'?'Open shift':'Shift coverage'}</strong>${status(r.status)}</div><p class="small muted">Requested by ${escapeHTML(r.requester)}</p><div class="card" style="box-shadow:none;margin:12px 0"><strong class="small">${s?fmtDay(s.date,{weekday:'long',month:'long',day:'numeric'}):'Shift unavailable'}</strong><p class="small muted">${s?time12(s.start)+' – '+time12(s.end)+' · '+escapeHTML(s.role):''}</p>${r.note?`<p class="small">${escapeHTML(r.note)}</p>`:''}</div>${r.claimant?`<p class="small">Claimed by <strong>${escapeHTML(r.claimant)}</strong></p>`:''}${r.reason?`<p class="small muted">Decision note: ${escapeHTML(r.reason)}</p>`:''}`,{footer:false})}
function approveRequest(id,decision){if(!isManager())return;const r=state.requests.find(x=>x.id===id);if(!r||r.status!=='claimed')return;const original=shift(r.shiftId);const claimant=person(r.claimant);if(decision==='approve'){if(!original||!claimant){toast('The shift or claimant is no longer available.','error');return}if(state.shifts.some(s=>s.employee===r.claimant&&s.date===original.date&&s.id!==original.id&&s.start<original.end&&original.start<s.end)){toast('Approval blocked: the claimant has an overlapping shift.','error');return}if(r.type==='exchange'&&r.requestedShiftId){const other=shift(r.requestedShiftId);if(!other){toast('The requested exchange shift is no longer available.','error');return}const old=original.employee;original.employee=r.claimant;other.employee=old;}else{original.employee=r.claimant}r.status='approved';r.reason='Approved by workspace manager';logAudit('Approved shift request',`${r.requester} · ${r.type}`);toast('Request approved and demo schedule updated.')}else{r.status='declined';r.reason='Declined by workspace manager';logAudit('Declined shift request',`${r.requester} · ${r.type}`);toast('Request declined.')}state.notifications.unshift({id:uid(),title:`Shift request ${r.status}`,body:`The request from ${r.requester} was ${r.status}.`,time:'Just now',kind:'swap',unread:true});persist();render()}
function doClaim(id){const r=state.requests.find(x=>x.id===id);if(!r||r.status!=='open')return;const s=shift(r.shiftId);if(!s){toast('This shift is no longer available.','error');return}if(s.employee===currentName()){toast('You cannot claim your own shift.','error');return}if(person(currentName())?.role!==s.role){toast('This shift requires a different role.','error');return}if(state.shifts.some(x=>x.employee===currentName()&&x.date===s.date&&x.start<s.end&&s.start<x.end)){toast('You have an overlapping shift.','error');return}r.claimant=currentName();r.status='claimed';logAudit('Claimed open shift',`${currentName()} · ${s.date}`);persist();render();toast('Claim submitted for manager approval.')}
function cancelRequest(id){const r=state.requests.find(x=>x.id===id);if(!r||r.requester!==currentName()||!['open','claimed'].includes(r.status))return;r.status='cancelled';logAudit('Cancelled shift request',`${r.requester} · ${r.type}`);persist();render();toast('Request cancelled.')}
function handleAction(action,el){const id=el.dataset.id;if(['invite','approve','decline','edit-shift','export-csv','export-ics','publish-week','leave-approve','leave-decline','edit-staff','remove-staff','restore-staff','add-branch','payroll-export','audit-export'].includes(action)&&!isManager()){toast('Manager permissions are required.','error');return}switch(action){case'sign-out':if(state.cloud){signOutCloud();break}state.sessionUserId=null;state.authMode='login';state.page='overview';persist();render();break;case'auth-mode':state.authMode=el.dataset.value;render();break;case'resend-signup-otp':resendSignupOtp();break;case'demo-login':{const a=state.accounts.find(x=>x.id===el.dataset.value);if(a){setSession(a);toast(`Signed in as ${a.role==='manager'?'manager':'staff'} demo.`)}break}case'copy-invite':{const value=el.dataset.value||'';if(navigator.clipboard?.writeText)navigator.clipboard.writeText(value).then(()=>toast('Invitation code copied.')).catch(()=>toast(`Code: ${value}`));else toast(`Code: ${value}`);break}case'menu':$('#sidebar')?.classList.add('open');$('#scrim')?.classList.add('show');break;case'close-menu':$('#sidebar')?.classList.remove('open');$('#scrim')?.classList.remove('show');break;case'create-shift':createShiftModal();break;case'create-task':createTaskModal();break;case'edit-task':closeModal();createTaskModal((state.tasks||[]).find(t=>t.id===id));break;case'task-status':updateTaskStatus(id,el.dataset.status);break;case'inventory-add-item':inventoryItemModal();break;case'inventory-edit-item':inventoryItemModal((state.inventoryItems||[]).find(item=>item.id===id));break;case'inventory-record-stock':inventoryMovementModal();break;case'inventory-transfer':inventoryTransferModal();break;case'edit-shift':closeModal();createShiftModal(id);break;case'shift-detail':shiftDetail(id);break;case'create-request':createRequestModal();break;case'invite':inviteModal();break;case'approve':approveRequest(id,'approve');break;case'decline':approveRequest(id,'decline');break;case'claim':doClaim(id);break;case'cancel-request':cancelRequest(id);break;case'request-detail':requestDetail(id);break;case'week-back':state.weekOffset--;render();break;case'week-forward':state.weekOffset++;render();break;case'week-today':state.weekOffset=0;state.selectedDate=weekRange()[0];render();break;case'select-date':state.selectedDate=el.dataset.value;state.scheduleView='day';render();break;case'schedule-view':state.scheduleView=el.dataset.value;render();break;case'request-filter':state.requestFilter=el.dataset.value;render();break;case'mark-read':state.notifications.forEach(n=>n.unread=false);persist();render();toast('Notifications marked as read.');break;case'toggle-pref':state.prefs[el.dataset.value]=!state.prefs[el.dataset.value];persist();render();break;case'upload-avatar':$('#avatarFile')?.click();break;case'remove-avatar':if(state.role==='manager')state.profile.avatar=null;const p=person(currentName());if(p)p.avatar=null;persist();render();toast('Profile photo removed.');break;case'person-detail':{const p=state.staff.find(x=>x.id===id);if(!p)break;showModal('Team member',`<div class="team-card-head">${avatar(p,'large')}<div><strong>${escapeHTML(p.name)}</strong><div class="muted tiny">${escapeHTML(p.role)} · ${escapeHTML(p.email)}</div></div></div><div class="setting-row"><div><strong>Department</strong><span>${escapeHTML(p.department)}</span></div></div><div class="setting-row"><div><strong>Account status</strong><span>${p.removed?'Removed from workspace':p.active?'Active':'Inactive'}</span></div></div><div class="setting-row"><div><strong>Hourly pay rate</strong><span>${Number(p.hourlyRate||0).toFixed(2)} per hour</span></div></div>`,{footer:false});if(isManager()&&!p.removed){const f=document.createElement('footer');f.className='modal-foot';f.innerHTML=`<button class="btn btn-outline" data-action="close-modal">Close</button><button class="btn btn-outline" data-action="edit-staff" data-id="${p.id}">Edit details</button>${p.active?`<button class="btn btn-danger" data-action="remove-staff" data-id="${p.id}">Suspend access</button>`:`<button class="btn btn-success" data-action="restore-staff" data-id="${p.id}">Restore access</button>`}`;$('#modalRoot .modal').append(f)}break}case'backend-required':showModal('Backend required',`<div class="banner">${icon('info')}<div><strong>This action is not active in the frontend prototype</strong>Account security changes must be handled by the production authentication provider and a secure server-side flow.</div></div>`,{footer:false});break;case'publish-week':publishWeek();break;case'clock-in':{const me=currentName();if(state.attendance.some(a=>a.employee===me&&!a.clockOut)){toast('You are already clocked in.','error');break}const now=new Date();const record={id:uid(),employee:me,date:iso(now),clockIn:localStamp(),clockOut:null};state.attendance.unshift(record);logAudit('Clocked in',`${me} · ${stampLabel(record.clockIn)}`);notify('Clock-in recorded',`${me} clocked in at ${stampLabel(record.clockIn)}.`,'team');persist();render();toast('Clock-in recorded.');break}case'clock-out':{const a=state.attendance.find(x=>x.id===id);if(!a||a.clockOut){toast('No open time entry found.','error');break}a.clockOut=localStamp();logAudit('Clocked out',`${a.employee} · ${hoursBetween(a.clockIn,a.clockOut).toFixed(2)} hours`);persist();render();toast('Clock-out recorded.');break}case'request-leave':leaveRequestModal();break;case'leave-approve':case'leave-decline':{if(!isManager())break;const l=state.leaves.find(x=>x.id===id);if(!l||l.status!=='pending')break;l.status=action==='leave-approve'?'approved':'declined';l.decisionNote=action==='leave-approve'?'Approved by manager':'Declined by manager';l.decidedAt=localStamp();notify(`Leave request ${l.status}`,`${l.employee} · ${l.startDate} to ${l.endDate}`,'info');logAudit(`${l.status==='approved'?'Approved':'Declined'} leave request`,`${l.employee} · ${l.startDate} to ${l.endDate}`);persist();render();toast(`Leave request ${l.status}.`);break}case'edit-staff':closeModal();editStaffModal(id);break;case'remove-staff':{const p=state.staff.find(x=>x.id===id);if(!p)break;if(p.id==='u1'||p.name===state.profile.name){toast('The workspace owner cannot be removed from this demo.','error');break}p.removed=true;p.active=false;state.shifts.forEach(x=>{if(x.employee===p.name&&x.date>=iso(new Date()))x.employee=null});logAudit('Removed staff member',`${p.name} · historical records retained`);persist();closeModal();render();toast('Staff member removed from the active workspace.');break}case'restore-staff':{const p=state.staff.find(x=>x.id===id);if(p){p.removed=false;p.active=true;logAudit('Restored staff access',p.name);persist();render();toast('Staff access restored.')}break}case'add-branch':addBranchModal();break;case'payroll-export':exportPayrollCSV();break;case'audit-export':exportAuditCSV();break;case'integration-info':{const names={google:'Google',microsoft:'Microsoft',apple:'Apple',slack:'Slack',whatsapp:'WhatsApp Business'};showModal(`${names[el.dataset.value]} integration`, `<div class="banner">${icon('info')}<div><strong>Connection is not configured</strong>To activate this integration, the production version needs verified provider credentials, OAuth redirect URLs, secure token storage and an account connection flow. No account has been connected in this demo.</div></div><p class="small muted" style="margin-top:12px">This card is a design and implementation placeholder, not a live integration.</p>`,{footer:false});break}case'export-csv':exportCSV();break;case'export-ics':exportICS();break;case'help':showModal('Rotaboard help',state.cloud?`<p class="small">You are signed in to a live Supabase workspace. Schedule, attendance, leave requests, availability, staff roles, branches, and profile photos are stored in the shared cloud workspace.</p><p class="small muted">Email and push delivery, OAuth integrations, and company-wide overtime assumptions are not part of the current connected release.</p>`:`<p class="small">This is a local demo with sample data. Changes stay in this browser and are not shared with other devices.</p><p class="small muted">Create a business workspace or join with an invitation code to use the connected Supabase workspace.</p>`,{footer:false});break;case'workspace-menu':showModal('Workspace selector',`<div class="card" style="box-shadow:none"><strong class="small">${escapeHTML(state.workspace.name)}</strong><p class="small muted">${state.cloud?'Connected Supabase workspace · '+state.cloud.memberRole:'Local demo workspace'}</p></div><p class="small muted">${state.cloud?'Your account is currently connected to this workspace. Multi-workspace switching is not enabled yet.':'Sign in or create a workspace to enable cloud collaboration.'}</p>`,{footer:false});break;case'close-modal':closeModal();break;case'modal-submit':{if(modal?.submit?.custom){modal.submit.custom();break}const form=$('#modalRoot form');if(form){form.requestSubmit()}break}}
}
function exportPayrollCSV(){const [from,to]=weekRange();const rows=[['Employee','Period start','Period end','Worked hours','Regular hours','Overtime hours','Hourly rate','Estimated gross']];state.staff.filter(p=>!p.removed).forEach(p=>{const x=estimatedPayroll(p.name,from,to);rows.push([p.name,from,to,x.hours.toFixed(2),x.regular.toFixed(2),x.overtime.toFixed(2),x.rate.toFixed(2),x.gross.toFixed(2)])});const csv=rows.map(r=>r.map(x=>`"${String(x).replace(/"/g,'""')}"`).join(',')).join('\n');download(`rotaboard-payroll-${from}.csv`,csv,'text/csv');logAudit('Exported payroll CSV',`${from} to ${to}`);persist();toast('Payroll CSV exported.');}
function exportAuditCSV(){logAudit('Exported audit log','CSV download');persist();const rows=[['Timestamp','Actor','Role','Action','Detail'],...(state.audit||[]).map(a=>[a.time,a.actor,a.role,a.action,a.detail])];const csv=rows.map(r=>r.map(x=>`"${String(x??'').replace(/"/g,'""')}"`).join(',')).join('\n');download('rotaboard-audit-log.csv',csv,'text/csv');toast('Audit log exported.');}
function exportCSV(){const dates=Array.from({length:7},(_,i)=>iso(plusDays(new Date(weekRange()[0]+'T12:00:00'),i)));const rows=[['Date','Start','End','Role','Employee','Location','Status'],...state.shifts.filter(s=>dates.includes(s.date)).map(s=>[s.date,s.start,s.end,s.role,s.employee||'',s.location||'',s.status])];const csv=rows.map(r=>r.map(x=>`"${String(x).replace(/"/g,'""')}"`).join(',')).join('\n');download(`rotaboard-schedule-${dates[0]}.csv`,csv,'text/csv');toast('CSV exported.')}
function exportICS(){const dates=Array.from({length:7},(_,i)=>iso(plusDays(new Date(weekRange()[0]+'T12:00:00'),i)));const tz=state.workspace?.timezone||state.profile?.timezone||Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';const esc=v=>String(v??'').replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');const utcStamp=(date,time)=>{const [Y,M,D]=date.split('-').map(Number),[h,m]=time.split(':').map(Number);const target=Date.UTC(Y,M-1,D,h,m);let guess=target;for(let i=0;i<3;i++){const parts=new Intl.DateTimeFormat('en-CA',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(new Date(guess));const o={};parts.forEach(x=>o[x.type]=x.value);const represented=Date.UTC(+o.year,+o.month-1,+o.day,+o.hour,+o.minute,+o.second);guess+=target-represented;}const d=new Date(guess);return d.getUTCFullYear()+String(d.getUTCMonth()+1).padStart(2,'0')+String(d.getUTCDate()).padStart(2,'0')+'T'+String(d.getUTCHours()).padStart(2,'0')+String(d.getUTCMinutes()).padStart(2,'0')+String(d.getUTCSeconds()).padStart(2,'0')+'Z'};const now=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');const rows=['BEGIN:VCALENDAR','VERSION:2.0','CALSCALE:GREGORIAN','METHOD:PUBLISH','PRODID:-//Rotaboard//Workforce Schedule//EN',`X-WR-TIMEZONE:${esc(tz)}`,'X-WR-CALNAME:Rotaboard - '+esc(state.workspace.name)];const published=state.shifts.filter(x=>dates.includes(x.date)&&x.status==='published');published.forEach(s=>{const start=utcStamp(s.date,s.start);let endDate=s.date;if(s.end<=s.start)endDate=iso(plusDays(new Date(s.date+'T12:00:00'),1));const end=utcStamp(endDate,s.end);rows.push('BEGIN:VEVENT',`UID:${esc(s.id)}@rotaboard.app`,`DTSTAMP:${now}`,`DTSTART:${start}`,`DTEND:${end}`,`SUMMARY:${esc(s.role+' shift - '+(s.employee||'Unassigned'))}`,`DESCRIPTION:${esc('Rotaboard published shift. Workspace: '+state.workspace.name)}`,`LOCATION:${esc(s.location||state.workspace.name)}`,'STATUS:CONFIRMED','END:VEVENT')});rows.push('END:VCALENDAR');const folded=rows.map(line=>line.length>75?line.match(/.{1,73}/g).join('\r\n '):line).join('\r\n');download(`rotaboard-calendar-${dates[0]}.ics`,folded+'\r\n','text/calendar;charset=utf-8');toast(published.length?`${published.length} published shifts exported. Import the .ics file into Google Calendar or Outlook.`:'No published shifts in the selected week to export.')}
function download(name,content,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function handleProfileSubmit(form){const fd=new FormData(form);const p=currentPerson();const newName=String(fd.get('name')||'').trim();const title=String(fd.get('title')||'').trim();const phone=String(fd.get('phone')||'').trim();const timezone=String(fd.get('timezone')||'');const language=String(fd.get('language')||'English');if(state.role==='manager'){state.profile.name=newName;state.profile.title=title;state.profile.phone=phone;state.profile.timezone=timezone;state.profile.language=language;if(p){p.name=newName;p.role='Owner';p.phone=phone}}else if(p){p.name=newName;p.title=title;p.phone=phone;p.timezone=timezone;p.language=language}logAudit('Updated profile',newName);persist();render();toast('Profile details saved in this browser.')}
function handleWorkspaceSubmit(form){const fd=new FormData(form);state.workspace.name=String(fd.get('name')||'').trim();state.workspace.industry=String(fd.get('industry')||'');state.workspace.timezone=String(fd.get('timezone')||'');state.workspace.weekStarts=String(fd.get('weekStarts')||'Monday');logAudit('Updated workspace settings',state.workspace.name);persist();render();toast('Workspace settings saved locally.')}
function search(q){const el=$('#searchResults');if(!el)return;const term=q.trim().toLowerCase();if(!term){el.classList.remove('show');return}const people=state.staff.filter(p=>!p.removed&&(p.name.toLowerCase().includes(term)||p.role.toLowerCase().includes(term))).slice(0,3);const shifts=state.shifts.filter(s=>(s.employee||'').toLowerCase().includes(term)||s.role.toLowerCase().includes(term)||s.date.includes(term)).slice(0,3);const html=[...people.map(p=>`<button class="search-result" data-action="search-person" data-id="${p.id}">${avatar(p,'small')}<span><strong>${escapeHTML(p.name)}</strong><span class="muted"> · Team member</span></span></button>`),...shifts.map(s=>`<button class="search-result" data-action="search-shift" data-id="${s.id}">${icon('calendar')}<span><strong>${escapeHTML(s.role)} shift</strong><span class="muted"> · ${fmtDay(s.date)} · ${escapeHTML(s.employee||'Unassigned')}</span></span></button>`)];el.innerHTML=html.join('')||'<div class="small muted" style="padding:10px">No matching results</div>';el.classList.add('show')}
document.addEventListener('click',e=>{const nav=e.target.closest('[data-nav]');if(nav){e.preventDefault();state.page=nav.dataset.nav;$('#sidebar')?.classList.remove('open');$('#scrim')?.classList.remove('show');render();return}const action=e.target.closest('[data-action]');if(action){handleAction(action.dataset.action,action);return}if(!e.target.closest('.search-wrap'))$('#searchResults')?.classList.remove('show')});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='requestType'){$('#exchangeField')?.toggleAttribute('hidden',t.value!=='exchange')}if(t.id==='roleSwitch'){state.role=t.value;state.page='overview';persist();render();toast(`Switched to ${t.value} preview.`)}if(t.id==='filterRole'){state.filterRole=t.value;render()}if(t.id==='availabilityPerson'){state.availabilityPerson=t.value;render()}if(t.id==='inventoryBranchFilter'){state.inventoryBranchFilter=t.value;render()}if(t.dataset.availabilityDay!==undefined){const name=t.dataset.person;state.availability[name]=state.availability[name]||{};state.availability[name][t.dataset.availabilityDay]=t.value;logAudit('Updated availability',`${name} · ${days[Number(t.dataset.availabilityDay)]} · ${t.value}`);persist();toast('Availability preference saved.')}if(t.id==='avatarFile'&&t.files?.[0])processAvatar(t.files[0])});
document.addEventListener('input',e=>{if(e.target.id==='globalSearch')search(e.target.value);if(e.target.id==='inventorySearch'){state.inventorySearch=e.target.value;const start=e.target.selectionStart,end=e.target.selectionEnd;render();const next=$('#inventorySearch');if(next){next.focus();next.setSelectionRange(start,end)}}if(e.target.id==='teamSearch'){const q=e.target.value.toLowerCase();$$('[data-team-name]').forEach(el=>el.style.display=el.dataset.teamName.includes(q)?'':'none')}});
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.getAttribute('id')==='otpForm'){handleOtpSubmit(e.target);return}if(e.target.getAttribute('id')==='resetRequestForm'){requestPasswordReset(e.target);return}if(e.target.getAttribute('id')==='newPasswordForm'){submitNewPassword(e.target);return}if(['loginForm','registerForm','joinForm'].includes(e.target.getAttribute('id'))){handleAuthSubmit(e.target);return}if(e.target.getAttribute('id')==='profileForm')handleProfileSubmit(e.target);if(e.target.getAttribute('id')==='workspaceForm')handleWorkspaceSubmit(e.target);if(['shiftForm','requestForm','inviteForm','staffEditForm','branchForm','leaveForm','overtimeForm','inventoryItemForm','inventoryMovementForm','inventoryTransferForm'].includes(e.target.getAttribute('id')))handleModalSubmit(e.target)});
document.addEventListener('click',e=>{const p=e.target.closest('[data-action="search-person"]');if(p){$('#searchResults')?.classList.remove('show');state.page='team';render();setTimeout(()=>$$('[data-team-name]').forEach(el=>{el.style.outline=el.dataset.teamName.includes((person(p.dataset.id)?.name||'').toLowerCase())?'2px solid #91a7f6':''}),20)}const s=e.target.closest('[data-action="search-shift"]');if(s){$('#searchResults')?.classList.remove('show');shiftDetail(s.dataset.id)}});
function processAvatar(file){if(!/^image\/(png|jpeg|webp)$/.test(file.type)){toast('Choose a JPG, PNG or WebP image.','error');return}if(file.size>5*1024*1024){toast('Image must be 5 MB or smaller.','error');return}const reader=new FileReader();reader.onload=()=>{const img=new Image();img.onload=()=>{let zoom=1,rotation=0;const preview=`<div style="display:grid;justify-items:center;gap:12px"><div style="width:190px;height:190px;overflow:hidden;border-radius:50%;border:5px solid #eef2fa;background:#edf1f7"><img id="cropPreview" src="${reader.result}" style="width:100%;height:100%;object-fit:cover;transform:scale(1);" alt="Profile photo preview"></div><div style="width:100%"><label for="cropZoom">Zoom</label><input id="cropZoom" type="range" min="1" max="2.4" step="0.05" value="1" class="field" style="padding:0;height:25px"></div><p class="muted tiny">The image will be center-cropped to a square profile photo.</p></div>`;showModal('Adjust profile photo',preview,{submit:{label:'Use this photo'}});$('#cropZoom').addEventListener('input',e=>{zoom=Number(e.target.value);$('#cropPreview').style.transform=`scale(${zoom})`});modal.submit={label:'Use this photo',custom:()=>{const canvas=document.createElement('canvas');canvas.width=360;canvas.height=360;const ctx=canvas.getContext('2d');const scale=Math.max(360/img.width,360/img.height)*zoom;const w=img.width*scale,h=img.height*scale;ctx.drawImage(img,(360-w)/2,(360-h)/2,w,h);const data=canvas.toDataURL('image/webp',.84);if(state.cloud){rbUploadAvatar(data);return}if(state.role==='manager')state.profile.avatar=data;const p=person(currentName());if(p)p.avatar=data;persist();closeModal();render();toast('Profile photo updated in this browser.')}};};img.onerror=()=>toast('This image could not be opened.','error');img.src=reader.result};reader.onerror=()=>toast('Could not read this image.','error');reader.readAsDataURL(file)}
// Extend modal submit for the crop confirmation action.

// Keyboard support: Escape closes overlays; Cmd/Ctrl+K focuses search.
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeModal();$('#searchResults')?.classList.remove('show');$('#sidebar')?.classList.remove('open');$('#scrim')?.classList.remove('show')}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('#globalSearch')?.focus()}});
// Delegate custom modal confirmation such as profile-photo crop.
document.addEventListener('click',e=>{const btn=e.target.closest('[data-action="modal-submit"]');if(btn&&modal?.submit?.custom){modal.submit.custom()}});
/* =============================================================================
   ROTABOARD — CLOUD DATA LAYER
   The Supabase Phase 1 schema is the source of truth for authenticated users.
   Demo accounts continue to use the original local-only implementation.
   ============================================================================= */
let rbCloudChannel = null;
let rbCloudRefreshTimer = null;
let rbCloudRefreshRunning = false;
let rbCloudUser = null;
let rbCloudBooted = false;

function rbCloudError(error) {
  const message = String(error?.message || error || 'Cloud operation failed.');
  if (/row-level security|permission denied|not allowed/i.test(message)) {
    return 'Supabase blocked this action because your account does not have permission.';
  }
  if (/network|fetch failed|failed to fetch/i.test(message)) {
    return 'Could not reach Supabase. Check your internet connection and try again.';
  }
  return message;
}
function totalWorkedHours(name,from='',to=''){return employeeEntries(name,from,to).reduce((sum,entry)=>sum+(entry.clockOut?Math.max(0,hoursBetween(entry.clockIn,entry.clockOut)-(Number(entry.breakMinutes)||0)/60):0),0)}

function rbNeedCloud() {
  if (!sb || !state.cloud?.workspaceId || !rbCloudUser?.id) throw new Error('Your cloud session is not ready. Sign in again.');
}
function rbUserId() { return rbCloudUser?.id || state.cloud?.userId || null; }
function rbWorkspaceId() { return state.cloud?.workspaceId || null; }
function rbPersonId(name) { return state.staff.find(p => p.name === name)?.id || null; }
function rbTime(value) { return String(value || '').slice(0, 5); }
function rbDateMs(value) { const n = value ? new Date(value).getTime() : Date.now(); return Number.isFinite(n) ? n : Date.now(); }
function rbDisplayTime(value) { return value ? new Date(value).toLocaleString([], {month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}) : '—'; }
function rbMapPreference(row) {
  return {
    schedule: row?.schedule_updates ?? true,
    requests: row?.request_updates ?? true,
    reminders: row?.shift_reminders ?? true,
    summary: row?.weekly_summary ?? false,
    email: row?.email_enabled ?? true,
    push: row?.push_enabled ?? false
  };
}

async function fetchMembership(userId) {
  const { data, error } = await sb.from('workspace_members')
    .select('workspace_id,role,job_title,status,workspaces(id,name,timezone,industry,week_starts,currency_code)')
    .eq('user_id', userId).eq('status', 'active').order('joined_at', {ascending:false}).limit(1);
  if (error) throw error;
  return data?.find(row => row.workspaces) || null;
}

async function enterCloud(user) {
  if (!sb || !user?.id) throw new Error('Supabase session is unavailable.');
  rbCloudUser = user;
  const email = String(user.email || '').trim().toLowerCase();
  const pending = takePending(email);
  if (pending) {
    try {
      if (pending.type === 'workspace') {
        const {data:workspaceId,error} = await sb.rpc('create_workspace', {
          p_name: pending.name,
          p_timezone: pending.timezone || 'Asia/Dhaka',
          p_currency_code: pending.currencyCode || 'USD'
        });
        if (error) throw error;
        const {error:industryError} = await sb.from('workspaces')
          .update({industry:pending.industry || 'Other'}).eq('id',workspaceId);
        if (industryError) throw industryError;
      } else if (pending.type === 'invite') {
        const {error} = await sb.rpc('accept_workspace_invite', {p_code: pending.code});
        if (error) throw error;
      }
    } catch (error) {
      toast(rbCloudError(error), 'error');
    }
  }
  const membership = await fetchMembership(user.id);
  if (!membership) {
    toast('This account has no active workspace. Create a business workspace or join with a valid invitation code.', 'error');
    try { await sb.auth.signOut(); } catch (_) {}
    state.authMode = 'login';
    return;
  }
  await hydrateCloud(user, membership, email);
  rbSubscribeToWorkspace();
}

async function hydrateCloud(user, membership, email, options = {}) {
  if (!user?.id || !membership?.workspace_id) throw new Error('Workspace membership data is incomplete.');
  const workspaceId = membership.workspace_id;
  const isMgr = ['owner','manager'].includes(membership.role);
  let cachedCloudUI = {};
  try {
    const cacheKey = 'rotaboard-cloud-v1-' + user.id;
    const cached = JSON.parse(localStorage.getItem(cacheKey) || 'null') || {};
    localStorage.removeItem(cacheKey); // discard any older full-workspace cache from previous app builds
    cachedCloudUI = {
      page:cached.page, weekOffset:cached.weekOffset, selectedDate:cached.selectedDate,
      scheduleView:cached.scheduleView, requestFilter:cached.requestFilter,
      filterRole:cached.filterRole, availabilityPerson:cached.availabilityPerson,
      overtimeThreshold:cached.overtimeThreshold, overtimeMultiplier:cached.overtimeMultiplier,
      profile:{language:cached.profile?.language || 'English'}
    };
  } catch (_) {}
  const previous = {
    ...(state || {}), ...cachedCloudUI,
    profile:{...(state?.profile || {}), ...(cachedCloudUI.profile || {})}
  };
  const savedUI = {
    page: previous.page || 'overview',
    weekOffset: previous.weekOffset || 0,
    selectedDate: previous.selectedDate || iso(new Date()),
    scheduleView: previous.scheduleView || 'week',
    requestFilter: previous.requestFilter || 'all',
    filterRole: previous.filterRole || 'All roles',
    availabilityPerson: previous.availabilityPerson || null,
    inventoryBranchFilter: previous.inventoryBranchFilter || 'all',
    inventorySearch: previous.inventorySearch || '',
    overtimeThreshold: previous.overtimeThreshold || 40,
    overtimeMultiplier: previous.overtimeMultiplier || 1.5,
    language: previous.profile?.language || 'English'
  };
  const names = ['members','profiles','branches','shifts','requests','attendance','leaves','availability','notifications','preferences','tasks','inventoryItems','inventoryMovements','inventoryBalances'];
  const memberQuery = sb.from('workspace_members').select('workspace_id,user_id,role,job_title,status,joined_at').eq('workspace_id', workspaceId);
  if (!isMgr) memberQuery.eq('status','active');
  const queries = [
    memberQuery,
    sb.from('profiles').select('id,full_name,avatar_path,phone,timezone').in('id', [user.id]),
    sb.from('branches').select('*').eq('workspace_id', workspaceId).order('created_at'),
    sb.from('shifts').select('*').eq('workspace_id', workspaceId).order('work_date').order('starts_at'),
    sb.from('shift_requests').select('*').eq('workspace_id', workspaceId).order('created_at', {ascending:false}),
    sb.from('attendance_records').select('*').eq('workspace_id', workspaceId).order('clock_in', {ascending:false}),
    sb.from('leave_requests').select('*').eq('workspace_id', workspaceId).order('created_at', {ascending:false}),
    sb.from('availability').select('*').eq('workspace_id', workspaceId),
    sb.from('notifications').select('*').eq('workspace_id', workspaceId).order('created_at', {ascending:false}).limit(150),
    sb.from('notification_preferences').select('*').eq('workspace_id', workspaceId).eq('user_id', user.id).maybeSingle(),
    sb.from('tasks').select('*').eq('workspace_id', workspaceId).order('due_at',{ascending:true,nullsFirst:false}).order('created_at',{ascending:false}),
    sb.from('inventory_items').select('*').eq('workspace_id',workspaceId).order('name'),
    sb.from('inventory_stock_movements').select('*').eq('workspace_id',workspaceId).order('created_at',{ascending:false}).limit(1000),
    sb.from('inventory_stock_balances').select('item_id,branch_id,on_hand_quantity').eq('workspace_id',workspaceId)
  ];
  if (isMgr) {
    names.push('payRates','audit','invites','integrations');
    queries.push(
      sb.from('member_pay_rates').select('*').eq('workspace_id', workspaceId),
      sb.from('audit_logs').select('*').eq('workspace_id', workspaceId).order('created_at', {ascending:false}).limit(400),
      sb.from('workspace_invites').select('id,invited_email,invited_role,job_title,expires_at,accepted_at,revoked_at,created_at').eq('workspace_id', workspaceId).order('created_at', {ascending:false}),
      sb.from('integration_connections').select('*').eq('workspace_id', workspaceId)
    );
  }
  const responses = await Promise.all(queries);
  for (let i = 0; i < responses.length; i++) {
    if (responses[i].error) throw new Error(`${names[i]}: ${responses[i].error.message}`);
  }
  const result = Object.fromEntries(names.map((name, i) => [name, responses[i].data]));
  const members = result.members || [];
  const ids = members.map(row => row.user_id);
  const profileResponse = await sb.from('profiles')
    .select('id,full_name,avatar_path,phone,timezone')
    .in('id', ids.length ? ids : [user.id]);
  if (profileResponse.error) throw profileResponse.error;
  const profileRows = profileResponse.data || [];
  const profileMap = Object.fromEntries(profileRows.map(row => [row.id, row]));
  const payRows = result.payRates || [];
  const payMap = Object.fromEntries(payRows.map(row => [row.user_id, row]));
  const avatarRows = await Promise.all(profileRows.filter(row => row.avatar_path).map(async row => {
    const {data, error} = await sb.storage.from('rotaboard-avatars').createSignedUrl(row.avatar_path, 3600);
    return [row.id, error ? null : data?.signedUrl || null];
  }));
  const avatarMap = Object.fromEntries(avatarRows);
  const ws = membership.workspaces;
  if (!ws) throw new Error('Could not load the workspace record.');
  const team = members.map(member => {
    const profile = profileMap[member.user_id] || {};
    const pay = payMap[member.user_id] || {};
    const fullName = profile.full_name || (member.user_id === user.id ? email.split('@')[0] : (member.status === 'suspended' ? 'Suspended member · ' + member.user_id.slice(0,6) : 'Team member'));
    return {
      id: member.user_id,
      name: fullName,
      role: member.job_title || (member.role === 'owner' ? 'Owner' : member.role === 'manager' ? 'Manager' : 'Staff'),
      department: member.role === 'owner' || member.role === 'manager' ? 'Management' : 'Team',
      email: member.user_id === user.id ? email : '',
      active: member.status === 'active',
      canSwap: member.role === 'staff',
      avatar: avatarMap[member.user_id] || null,
      hourlyRate: Number(pay.hourly_rate) || 0,
      removed: false,
      memberRole: member.role,
      phone: profile.phone || '',
      timezone: profile.timezone || 'Asia/Dhaka',
      avatarPath: profile.avatar_path || null
    };
  });
  const personNames = Object.fromEntries(team.map(person => [person.id, person.name]));
  const branchRows = result.branches || [];
  const branches = branchRows.map(row => ({id:row.id,name:row.name,address:row.address || '',active:row.is_active}));
  const branchNames = Object.fromEntries(branches.map(branch => [branch.id, branch.name]));
  const shifts = (result.shifts || []).map(row => ({
    id:row.id, date:row.work_date, role:row.role_title,
    employee:personNames[row.assigned_user_id] || null,
    employeeId:row.assigned_user_id || null,
    start:rbTime(row.starts_at), end:rbTime(row.ends_at),
    location:row.location || branchNames[row.branch_id] || ws.name,
    branchId:row.branch_id || null, status:row.status, notes:row.notes || ''
  }));
  const requests = (result.requests || []).map(row => ({
    id:row.id, shiftId:row.shift_id, type:row.request_type,
    requester:personNames[row.requester_id] || 'Team member',
    requesterId:row.requester_id, claimant:personNames[row.claimant_id] || null,
    claimantId:row.claimant_id || null, requestedShiftId:row.requested_shift_id || null,
    status:row.status, note:row.note || '', reason:row.decision_note || '',
    createdAt:rbDateMs(row.created_at)
  }));
  const attendance = (result.attendance || []).map(row => ({
    id:row.id, employee:personNames[row.user_id] || 'Team member', userId:row.user_id,
    date:row.work_date, clockIn:row.clock_in, clockOut:row.clock_out,
    breakMinutes:Number(row.break_minutes)||0, branchId:row.branch_id || null, shiftId:row.shift_id || null
  }));
  const inventoryItems=(result.inventoryItems||[]).map(row=>({id:row.id,sku:row.sku,name:row.name,category:row.category||'',unit:row.unit,lowStockThreshold:Number(row.low_stock_threshold)||0,isActive:row.is_active!==false,createdAt:row.created_at,updatedAt:row.updated_at}));
  const inventoryMovements=(result.inventoryMovements||[]).map(row=>({id:row.id,itemId:row.item_id,branchId:row.branch_id,movementType:row.movement_type,quantityDelta:Number(row.quantity_delta),reason:row.reason,transferGroupId:row.transfer_group_id||null,createdBy:row.created_by,createdAt:row.created_at}));
  const inventoryBalances=(result.inventoryBalances||[]).map(row=>({itemId:row.item_id,branchId:row.branch_id,onHandQuantity:Number(row.on_hand_quantity)||0}));
  const tasks = (result.tasks || []).map(row => ({
    id:row.id,title:row.title,description:row.description||'',assignedToId:row.assigned_to||null,
    assignee:personNames[row.assigned_to]||null,branchId:row.branch_id||null,
    location:branchNames[row.branch_id]||'',dueAt:row.due_at||null,priority:row.priority||'normal',
    status:row.status||'todo',createdAt:row.created_at
  }));
  const leaves = (result.leaves || []).map(row => ({
    id:row.id, employee:personNames[row.user_id] || 'Team member', userId:row.user_id,
    type:row.leave_type, startDate:row.start_date, endDate:row.end_date,
    reason:row.reason || '', status:row.status, decisionNote:row.decision_note || '',
    decidedAt:row.decided_at, createdAt:rbDateMs(row.created_at)
  }));
  const availability = {};
  (result.availability || []).forEach(row => {
    const name = personNames[row.user_id];
    if (name) { availability[name] = availability[name] || {}; availability[name][row.weekday] = row.preference; }
  });
  const notifications = (result.notifications || []).map(row => ({
    id:row.id, title:row.title, body:row.body, time:rbDisplayTime(row.created_at),
    createdAt:row.created_at, unread:!row.read_at,
    kind:/shift|swap|cover|claim/i.test(row.title+' '+row.body)?'swap':/schedule/i.test(row.title)?'calendar':'info'
  }));
  const audit = (result.audit || []).map(row => ({
    id:String(row.id), actor:row.actor_label || 'System', role:'Workspace',
    action:row.action, detail:row.details && Object.keys(row.details).length ? JSON.stringify(row.details) : row.entity_type,
    time:row.created_at
  }));
  const inviteRows = (result.invites || []).map(row => ({
    id:row.id, email:row.invited_email, name:row.invited_email,
    role:row.invited_role, jobTitle:row.job_title,
    status:row.accepted_at?'accepted':row.revoked_at?'revoked':new Date(row.expires_at)<new Date()?'expired':'pending',
    expiresAt:row.expires_at, createdAt:rbDateMs(row.created_at)
  }));
  const prefRow = result.preferences || null;
  const selfProfile = profileMap[user.id] || {};
  const base = structuredClone(defaults);
  base.page = savedUI.page;
  base.weekOffset = savedUI.weekOffset;
  base.selectedDate = savedUI.selectedDate;
  base.scheduleView = savedUI.scheduleView;
  base.requestFilter = savedUI.requestFilter;
  base.filterRole = savedUI.filterRole;
  base.availabilityPerson = team.some(person => person.name === savedUI.availabilityPerson) ? savedUI.availabilityPerson : (team[0]?.name || null);
  base.overtimeThreshold = savedUI.overtimeThreshold;
  base.overtimeMultiplier = savedUI.overtimeMultiplier;
  base.shifts = shifts;
  base.requests = requests;
  base.attendance = attendance;
  base.leaves = leaves;
  base.tasks = tasks;
  base.inventoryItems = inventoryItems;
  base.inventoryMovements = inventoryMovements;
  base.inventoryBalances = inventoryBalances;
  base.inventoryBranchFilter = previous.inventoryBranchFilter || 'all';
  base.inventorySearch = previous.inventorySearch || '';
  base.availability = availability;
  base.branches = branches;
  base.staff = team;
  base.invites = inviteRows;
  base.notifications = notifications;
  base.audit = audit;
  base.prefs = rbMapPreference(prefRow);
  base.workspace = {
    name:ws.name, industry:ws.industry || 'Other', timezone:ws.timezone || 'Asia/Dhaka',
    weekStarts:ws.week_starts || 'Monday', currencyCode:ws.currency_code || 'USD'
  };
  base.profile = {
    ...base.profile,
    name:selfProfile.full_name || user.user_metadata?.full_name || email.split('@')[0],
    email, phone:selfProfile.phone || '', timezone:selfProfile.timezone || ws.timezone || 'Asia/Dhaka',
    title:membership.job_title || '', language:savedUI.language,
    avatar:avatarMap[user.id] || null, avatarPath:selfProfile.avatar_path || null
  };
  base.accounts = [{id:'sb:'+user.id,email,role:isMgr?'manager':'staff',personId:user.id,demo:false}];
  base.sessionUserId = 'sb:'+user.id;
  base.role = isMgr ? 'manager' : 'staff';
  base.staffViewUserId = user.id;
  base.cloud = {userId:user.id,workspaceId,memberRole:membership.role,avatarPath:selfProfile.avatar_path || null};
  if (!isMgr && ['approvals','settings','integrations','reports','branches','audit'].includes(base.page)) base.page = 'overview';
  state = base;
  rbCloudUser = user;
  persist();
  if (!options.silent) render();
}

function rbSubscribeToWorkspace() {
  if (!sb || !state.cloud?.workspaceId) return;
  if (rbCloudChannel) { try { sb.removeChannel(rbCloudChannel); } catch (_) {} rbCloudChannel = null; }
  const workspaceId = state.cloud.workspaceId;
  const refresh = () => {
    clearTimeout(rbCloudRefreshTimer);
    rbCloudRefreshTimer = setTimeout(() => { rbRefreshCloud(true).catch(error => toast(rbCloudError(error), 'error')); }, 350);
  };
  let channel = sb.channel('rotaboard-live-' + workspaceId);
  for (const table of ['workspace_members','shifts','shift_requests','notifications','availability','branches','attendance_records','leave_requests','weekly_schedule_publications','audit_logs','tasks','inventory_items','inventory_stock_movements']) {
    channel = channel.on('postgres_changes', {event:'*',schema:'public',table,filter:'workspace_id=eq.'+workspaceId}, refresh);
  }
  channel = channel.on('postgres_changes', {event:'*',schema:'public',table:'profiles'}, refresh);
  rbCloudChannel = channel.subscribe(status => {
    if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') console.warn('Rotaboard Realtime connection:', status);
  });
}

async function rbRefreshCloud(silent = true) {
  if (!state.cloud || !sb || rbCloudRefreshRunning) return;
  rbCloudRefreshRunning = true;
  try {
    const sessionResult = await sb.auth.getSession();
    const user = sessionResult.data?.session?.user;
    if (!user) return;
    const membership = await fetchMembership(user.id);
    if (!membership) {
      if (rbCloudChannel) { try { await sb.removeChannel(rbCloudChannel); } catch (_) {} rbCloudChannel = null; }
      state.cloud = null; state.sessionUserId = null; state.authMode = 'login'; render();
      toast('Your workspace access is no longer active.', 'error');
      return;
    }
    await hydrateCloud(user, membership, user.email || state.profile.email, {silent:true});
    if (!silent) toast('Workspace data synced.');
    render();
  } finally { rbCloudRefreshRunning = false; }
}

async function initCloud() {
  if (!sb) { console.error('Supabase JS client did not load.'); return; }
  sb.auth.onAuthStateChange((event, session) => {
    if (event === 'PASSWORD_RECOVERY') { state.recoveryPending = true; state.authMode = 'reset-password'; render(); }
    else if (event === 'SIGNED_OUT' && state.cloud) {
      if (rbCloudChannel) { try { sb.removeChannel(rbCloudChannel); } catch (_) {} rbCloudChannel = null; }
      rbCloudUser = null; state.cloud = null; state.sessionUserId = null; state.authMode = 'login'; render();
    } else if (event === 'TOKEN_REFRESHED' && session?.user) rbCloudUser = session.user;
  });
  const {data,error} = await sb.auth.getSession();
  if (error) { toast(rbCloudError(error), 'error'); return; }
  if (state.recoveryPending) { render(); return; }
  if (data?.session?.user) {
    try { await enterCloud(data.session.user); }
    catch (error) { toast(rbCloudError(error), 'error'); }
  }
}

function resetToDemo() {
  if (rbCloudChannel && sb) { try { sb.removeChannel(rbCloudChannel); } catch (_) {} rbCloudChannel = null; }
  rbCloudUser = null;
  state = structuredClone(defaults); load(); state.cloud = null;
  state.sessionUserId = null; state.authMode = 'login'; state.page = 'overview'; render();
}

async function rbSaveShift(data) {
  rbNeedCloud();
  if (!isManager()) throw new Error('Manager permission is required to create or edit shifts.');
  const old = data.shiftId ? shift(data.shiftId) : null;
  if (data.end <= data.start) throw new Error('End time must be later than start time.');
  const conflicts = shiftConflicts(data.date,data.start,data.end,data.employee,data.shiftId);
  if (conflicts.length) throw new Error('Cannot assign shift: ' + conflicts.join(' · '));
  const warnings = shiftWarnings(data.date,data.employee);
  if (warnings.length && !confirm(warnings.join('\n')+'\n\nSave this shift anyway?')) return false;
  if (data.employee && state.leaves.some(leave => leave.employee === data.employee && leave.status === 'pending' && leave.startDate <= data.date && leave.endDate >= data.date)) {
    throw new Error('This employee has a pending leave request for that date. Review it before assigning.');
  }
  const assigneeId = data.employee ? rbPersonId(data.employee) : null;
  if (data.employee && !assigneeId) throw new Error('Select an active workspace member.');
  const branch = state.branches.find(item => item.name === data.location);
  const row = {
    workspace_id:rbWorkspaceId(), branch_id:branch?.id || null, assigned_user_id:assigneeId,
    role_title:data.role, work_date:data.date, starts_at:data.start, ends_at:data.end,
    location:data.location || null, status:data.status || old?.status || 'draft',
    notes:data.notes || null
  };
  let response;
  if (old) response = await sb.from('shifts').update(row).eq('workspace_id',rbWorkspaceId()).eq('id',old.id).select('id').single();
  else response = await sb.from('shifts').insert(row).select('id').single();
  if (response.error) throw response.error;
  state.selectedDate = data.date;
  closeModal();
  await rbRefreshCloud(true);
  toast(old ? 'Shift updated in the shared workspace.' : 'Shift saved to the shared workspace.');
  return true;
}

async function rbSaveRequest(data) {
  rbNeedCloud();
  if (!data.shiftId) throw new Error('You need an assigned shift before requesting coverage.');
  if (data.type === 'exchange' && !data.requestedShiftId) throw new Error('Select a teammate’s published shift to exchange.');
  if (data.type === 'exchange' && data.requestedShiftId === data.shiftId) throw new Error('Choose a different shift for the exchange.');
  const row = {
    workspace_id:rbWorkspaceId(), shift_id:data.shiftId,
    request_type:data.type === 'exchange' ? 'exchange' : 'cover',
    requested_shift_id:data.type === 'exchange' ? data.requestedShiftId : null,
    note:String(data.note || '').trim() || null
  };
  const {error} = await sb.from('shift_requests').insert(row);
  if (error) throw error;
  closeModal(); state.page = 'swaps'; await rbRefreshCloud(true); toast('Shift request submitted to your team.');
}

async function rbSaveLeave(data) {
  rbNeedCloud();
  if (data.endDate < data.startDate) throw new Error('End date must be on or after start date.');
  if (state.leaves.some(l => l.userId === rbUserId() && l.status === 'pending' && l.startDate <= data.endDate && data.startDate <= l.endDate)) {
    throw new Error('You already have a pending leave request overlapping those dates.');
  }
  const {error} = await sb.from('leave_requests').insert({
    workspace_id:rbWorkspaceId(), leave_type:data.type,
    start_date:data.startDate, end_date:data.endDate, reason:String(data.reason || '').trim() || null
  });
  if (error) throw error;
  closeModal(); state.page = 'leave'; await rbRefreshCloud(true); toast('Leave request submitted to your manager.');
}

async function rbSaveTask(data){
 rbNeedCloud();
 if(!isManager())throw new Error('Manager permission is required to manage tasks.');
 const title=String(data.title||'').trim();
 if(title.length<3||title.length>160)throw new Error('Task title must be 3 to 160 characters.');
 const assignedTo=data.assignedTo||null, branchId=data.branchId||null;
 const dueDate=data.dueAt?new Date(data.dueAt):null;
 if(dueDate&&!Number.isFinite(dueDate.getTime()))throw new Error('Choose a valid deadline.');
 const dueAt=dueDate?dueDate.toISOString():null;
 const args={p_title:title,p_description:String(data.description||'').trim(),p_assigned_to:assignedTo,p_branch_id:branchId,p_due_at:dueAt,p_priority:data.priority||'normal'};
 let response;
 if(data.taskId){
  response=await sb.rpc('update_workspace_task',{p_task_id:data.taskId,...args,p_status:data.status||'todo'});
 }else{
  response=await sb.rpc('create_workspace_task',{p_workspace_id:rbWorkspaceId(),...args});
 }
 if(response.error)throw response.error;
 closeModal();await rbRefreshCloud(true);state.page='tasks';render();
 toast(data.taskId?'Task updated in the shared workspace.':'Task created in the shared workspace.');
}
async function updateTaskStatus(id,nextStatus){
 const task=(state.tasks||[]).find(t=>t.id===id);if(!task)return;
 if(!['todo','in_progress','blocked','done'].includes(nextStatus))return;
 if(state.cloud){
  try{const {error}=await sb.rpc('update_my_task_status',{p_task_id:id,p_status:nextStatus});if(error)throw error;await rbRefreshCloud(true);state.page='tasks';render();toast('Task status updated.')}
  catch(error){toast(rbCloudError(error),'error')}return;
 }
 if(!isManager()&&task.assignedToId!==currentAccount()?.personId){toast('You can update only tasks assigned to you.','error');return}
 task.status=nextStatus;logAudit('Updated task status',task.title+' · '+nextStatus);persist();render();toast('Task status updated.');
}
async function rbHandleCloudForm(form) {
  const data = Object.fromEntries(new FormData(form).entries());
  const id = form.id;
  if (id === 'shiftForm') return rbSaveShift(data);
  if (id === 'taskForm') return rbSaveTask(data);

  if (id === 'inventoryItemForm') {
    rbNeedCloud(); if (!isManager()) throw new Error('Manager permission is required.');
    const row={workspace_id:rbWorkspaceId(),sku:String(data.sku||'').trim().toUpperCase(),name:String(data.name||'').trim(),category:String(data.category||'').trim()||null,unit:String(data.unit||'').trim(),low_stock_threshold:Number(data.lowStockThreshold)};
    if(data.itemId) row.is_active=data.isActive==='true';
    if(!row.name||!row.sku||!row.unit||!Number.isFinite(row.low_stock_threshold)||row.low_stock_threshold<0) throw new Error('Enter valid item details and a non-negative threshold.');
    const response=data.itemId
      ? await sb.from('inventory_items').update(row).eq('workspace_id',rbWorkspaceId()).eq('id',data.itemId).select('id').single()
      : await sb.from('inventory_items').insert(row).select('id').single();
    if(response.error) throw response.error;
    closeModal(); await rbRefreshCloud(true); state.page='inventory'; render(); toast(data.itemId?'Inventory item updated.':'Inventory item created.'); return;
  }
  if (id === 'inventoryMovementForm') {
    rbNeedCloud(); if (!isManager()) throw new Error('Manager permission is required.');
    const qty=Number(data.quantity),type=data.movementType;
    if(!Number.isFinite(qty)||qty===0||!data.reason||String(data.reason).trim().length<3) throw new Error('Enter a non-zero quantity and movement reason.');
    const {error}=await sb.rpc('record_inventory_movement',{p_workspace_id:rbWorkspaceId(),p_item_id:data.itemId,p_branch_id:data.branchId,p_movement_type:type,p_quantity:qty,p_reason:String(data.reason).trim()});
    if(error) throw error;
    closeModal(); await rbRefreshCloud(true); state.page='inventory'; render(); toast('Stock movement recorded.'); return;
  }
  if (id === 'inventoryTransferForm') {
    rbNeedCloud(); if (!isManager()) throw new Error('Manager permission is required.');
    const qty=Number(data.quantity);
    if(!Number.isFinite(qty)||qty<=0||data.fromBranchId===data.toBranchId||!data.reason||String(data.reason).trim().length<3) throw new Error('Choose different branches, a positive quantity and a reason.');
    const {error}=await sb.rpc('transfer_inventory_stock',{p_workspace_id:rbWorkspaceId(),p_item_id:data.itemId,p_from_branch_id:data.fromBranchId,p_to_branch_id:data.toBranchId,p_quantity:qty,p_reason:String(data.reason).trim()});
    if(error) throw error;
    closeModal(); await rbRefreshCloud(true); state.page='inventory'; render(); toast('Stock transfer recorded atomically.'); return;
  }

  if (id === 'requestForm') return rbSaveRequest(data);
  if (id === 'leaveForm') return rbSaveLeave(data);
  if (id === 'branchForm') {
    rbNeedCloud();
    if (!isManager()) throw new Error('Manager permission is required to manage branches.');
    const name = String(data.name || '').trim();
    if (name.length < 2) throw new Error('Branch name must contain at least 2 characters.');
    const {error} = await sb.from('branches').insert({workspace_id:rbWorkspaceId(),name,address:String(data.address||'').trim()||null});
    if (error) throw error;
    closeModal(); await rbRefreshCloud(true); toast('Branch added to the shared workspace.'); return;
  }
  if (id === 'profileForm') {
    rbNeedCloud();
    const name = String(data.name || '').trim();
    if (name.length < 1) throw new Error('Enter your name.');
    const {error} = await sb.from('profiles').update({full_name:name,phone:String(data.phone||'').trim()||null,timezone:data.timezone||state.profile.timezone}).eq('id',rbUserId());
    if (error) throw error;
    await rbRefreshCloud(true); toast('Your profile was updated.'); return;
  }
  if (id === 'workspaceForm') {
    rbNeedCloud();
    if (!isManager()) throw new Error('Manager permission is required.');
    const name = String(data.name || '').trim();
    const {error} = await sb.from('workspaces').update({name,industry:data.industry||'Other',currency_code:data.currencyCode||state.workspace.currencyCode||'USD',timezone:data.timezone||'Asia/Dhaka',week_starts:data.weekStarts||'Monday'}).eq('id',rbWorkspaceId());
    if (error) throw error;
    await rbRefreshCloud(true); toast('Workspace settings saved for the whole team.'); return;
  }
  if (id === 'staffEditForm') {
    rbNeedCloud();
    if (!isManager()) throw new Error('Manager permission is required.');
    const member = state.staff.find(person => person.id === data.staffId);
    if (!member) throw new Error('Team member was not found.');
    if (member.memberRole === 'owner') throw new Error('The workspace owner cannot be edited or deactivated from this screen.');
    if (member.memberRole === 'manager' && state.cloud.memberRole !== 'owner') throw new Error('Only the workspace owner can manage another manager.');
    if (member.id === rbUserId() && data.active !== 'true') throw new Error('You cannot deactivate your own account here.');
    const {error:memberError} = await sb.from('workspace_members').update({job_title:String(data.role||'Staff'),status:data.active==='true'?'active':'suspended'}).eq('workspace_id',rbWorkspaceId()).eq('user_id',member.id);
    if (memberError) throw memberError;
    const rate = Math.max(0,Number(data.hourlyRate)||0);
    const payRateQuery = await sb.from('member_pay_rates').select('user_id')
      .eq('workspace_id',rbWorkspaceId()).eq('user_id',member.id).maybeSingle();
    if (payRateQuery.error) throw payRateQuery.error;
    const payRateValues = {hourly_rate:rate,currency_code:state.workspace.currencyCode||'BDT'};
    const payRateWrite = payRateQuery.data
      ? await sb.from('member_pay_rates').update(payRateValues).eq('workspace_id',rbWorkspaceId()).eq('user_id',member.id)
      : await sb.from('member_pay_rates').insert({workspace_id:rbWorkspaceId(),user_id:member.id,...payRateValues});
    if (payRateWrite.error) throw payRateWrite.error;
    closeModal(); await rbRefreshCloud(true);
    toast('Team role, workspace status and pay rate were saved. Names and email addresses are managed by each account holder.'); return;
  }
  throw new Error('This form is not connected to the cloud yet.');
}

async function rbHandleCloudClick(action, element) {
  rbNeedCloud();
  const id = element.dataset.id;
  if (action === 'publish-week') {
    if (!isManager()) throw new Error('Manager permission is required.');
    const [weekStart] = weekRange();
    const {data,error} = await sb.rpc('publish_week',{p_workspace_id:rbWorkspaceId(),p_week_start:weekStart});
    if (error) throw error;
    await rbRefreshCloud(true); toast(`${Number(data)||0} draft shifts were published to the team.`); return;
  }
  if (action === 'claim') {
    const {error} = await sb.rpc('claim_shift_request',{p_request_id:id});
    if (error) throw error;
    await rbRefreshCloud(true); toast('Your claim was sent to the manager.'); return;
  }
  if (action === 'approve' || action === 'decline') {
    if (!isManager()) throw new Error('Manager permission is required.');
    const {error} = await sb.rpc('decide_shift_request',{p_request_id:id,p_approve:action==='approve',p_note:null});
    if (error) throw error;
    await rbRefreshCloud(true); toast(action==='approve'?'Shift request approved.':'Shift request declined.'); return;
  }
  if (action === 'cancel-request') {
    const {error} = await sb.rpc('cancel_shift_request',{p_request_id:id});
    if (error) throw error;
    await rbRefreshCloud(true); toast('Shift request cancelled.'); return;
  }
  if (action === 'clock-in') {
    const today = rbWorkspaceDate();
    const scheduled = state.shifts.find(s => s.employeeId === rbUserId() && s.date === today && s.status === 'published');
    const branch = scheduled ? state.branches.find(b => b.name === scheduled.location) : null;
    const {error} = await sb.rpc('clock_in',{p_workspace_id:rbWorkspaceId(),p_branch_id:branch?.id||null,p_shift_id:scheduled?.id||null,p_note:null});
    if (error) throw error;
    await rbRefreshCloud(true); toast('Clock-in recorded by the server.'); return;
  }
  if (action === 'clock-out') {
    const {error} = await sb.rpc('clock_out',{p_entry_id:id});
    if (error) throw error;
    await rbRefreshCloud(true); toast('Clock-out recorded by the server.'); return;
  }
  if (action === 'leave-approve' || action === 'leave-decline') {
    if (!isManager()) throw new Error('Manager permission is required.');
    const {error} = await sb.rpc('decide_leave_request',{p_request_id:id,p_approve:action==='leave-approve',p_decision_note:null});
    if (error) throw error;
    await rbRefreshCloud(true); toast(action==='leave-approve'?'Leave request approved.':'Leave request declined.'); return;
  }
  if (action === 'mark-read') {
    const {error} = await sb.from('notifications').update({read_at:new Date().toISOString()}).eq('workspace_id',rbWorkspaceId()).eq('user_id',rbUserId()).is('read_at',null);
    if (error) throw error;
    await rbRefreshCloud(true); toast('Notifications marked as read.'); return;
  }
  if (action === 'toggle-pref') {
    const map = {schedule:'schedule_updates',requests:'request_updates',reminders:'shift_reminders',summary:'weekly_summary',email:'email_enabled',push:'push_enabled'};
    const column = map[element.dataset.value];
    if (!column) return;
    const row = {workspace_id:rbWorkspaceId(),schedule_updates:state.prefs.schedule,request_updates:state.prefs.requests,shift_reminders:state.prefs.reminders,weekly_summary:state.prefs.summary,email_enabled:state.prefs.email,push_enabled:state.prefs.push,updated_at:new Date().toISOString()};
    row[column] = !state.prefs[element.dataset.value];
    const {error} = await sb.from('notification_preferences').upsert(row,{onConflict:'workspace_id,user_id'});
    if (error) throw error;
    await rbRefreshCloud(true); return;
  }
  if (action === 'remove-staff' || action === 'restore-staff') {
    if (!isManager()) throw new Error('Manager permission is required.');
    if (id === rbUserId()) throw new Error('You cannot deactivate your own workspace access.');
    const targetMember = state.staff.find(person => person.id === id);
    if (targetMember?.memberRole === 'owner') throw new Error('The workspace owner cannot be deactivated.');
    if (targetMember?.memberRole === 'manager' && state.cloud.memberRole !== 'owner') throw new Error('Only the workspace owner can manage another manager.');
    const {error} = await sb.from('workspace_members').update({status:action==='remove-staff'?'suspended':'active'}).eq('workspace_id',rbWorkspaceId()).eq('user_id',id);
    if (error) throw error;
    if (action === 'remove-staff') {
      const {error:shiftError} = await sb.from('shifts').update({assigned_user_id:null}).eq('workspace_id',rbWorkspaceId()).eq('assigned_user_id',id).gte('work_date',iso(new Date())).neq('status','cancelled');
      if (shiftError) console.warn('Could not unassign future shifts for suspended member:',shiftError.message);
    }
    closeModal(); await rbRefreshCloud(true); toast(action==='remove-staff'?'Team member access suspended.':'Team member access restored.'); return;
  }
  if (action === 'remove-avatar') {
    const path = state.profile.avatarPath;
    if (path) { const {error} = await sb.storage.from('rotaboard-avatars').remove([path]); if (error) throw error; }
    const {error} = await sb.from('profiles').update({avatar_path:null}).eq('id',rbUserId());
    if (error) throw error;
    await rbRefreshCloud(true); toast('Profile photo removed from cloud storage.'); return;
  }
}

async function rbUploadAvatar(dataUrl) {
  try {
    rbNeedCloud();
    const blob = await (await fetch(dataUrl)).blob();
    if (blob.size > 2 * 1024 * 1024) throw new Error('The cropped photo is larger than the 2 MB storage limit.');
    const path = rbUserId() + '/avatar.webp';
    const {error:uploadError} = await sb.storage.from('rotaboard-avatars').upload(path,blob,{upsert:true,contentType:'image/webp',cacheControl:'3600'});
    if (uploadError) throw uploadError;
    const {error:profileError} = await sb.from('profiles').update({avatar_path:path}).eq('id',rbUserId());
    if (profileError) throw profileError;
    await rbRefreshCloud(true); closeModal(); toast('Profile photo uploaded securely.');
  } catch (error) { toast(rbCloudError(error),'error'); }
}

/* Capture handlers run before the prototype's local-state handlers. Only cloud
   sessions are intercepted; demo mode remains unchanged. */
document.addEventListener('submit', event => {
  if (!state.cloud) return;
  const form = event.target;
  if (form?.id === 'overtimeForm') {
    event.preventDefault(); event.stopImmediatePropagation();
    const values = Object.fromEntries(new FormData(form).entries());
    const threshold = Number(values.threshold), multiplier = Number(values.multiplier);
    if (!Number.isFinite(threshold) || threshold <= 0 || threshold > 168 || !Number.isFinite(multiplier) || multiplier < 1 || multiplier > 5) { toast('Enter a valid overtime threshold and multiplier.','error'); return; }
    state.overtimeThreshold = threshold; state.overtimeMultiplier = multiplier; persist(); render();
    toast('Payroll assumptions saved on this device only; they are not yet shared workspace settings.'); return;
  }
  if (!['shiftForm','requestForm','leaveForm','branchForm','profileForm','workspaceForm','staffEditForm','inventoryItemForm','inventoryMovementForm','inventoryTransferForm'].includes(form?.id)) return;
  event.preventDefault(); event.stopImmediatePropagation();
  const button = form.querySelector('button[type="submit"]');
  if (button) button.disabled = true;
  rbHandleCloudForm(form).catch(error => toast(rbCloudError(error),'error')).finally(() => { if (button?.isConnected) button.disabled = false; });
}, true);

document.addEventListener('click', event => {
  if (!state.cloud) return;
  const action = event.target.closest('[data-action]');
  if (!action) return;
  const name = action.dataset.action;
  if (!['publish-week','claim','approve','decline','cancel-request','clock-in','clock-out','leave-approve','leave-decline','mark-read','toggle-pref','remove-staff','restore-staff','remove-avatar'].includes(name)) return;
  event.preventDefault(); event.stopImmediatePropagation();
  action.disabled = true;
  rbHandleCloudClick(name,action).catch(error => toast(rbCloudError(error),'error')).finally(() => { if (action.isConnected) action.disabled = false; });
}, true);

document.addEventListener('change', event => {
  if (!state.cloud) return;
  const target = event.target;
  if (target.id === 'roleSwitch') {
    event.preventDefault(); event.stopImmediatePropagation();
    target.value = state.role; toast('Role preview is disabled for real accounts. Use a separate staff account to test staff access.','error'); return;
  }
  if (target.dataset.availabilityDay !== undefined) {
    event.preventDefault(); event.stopImmediatePropagation();
    if (target.dataset.person !== currentName()) {
      toast('Each employee must update their own availability. You can view other team members’ preferences.','error');
      rbRefreshCloud(true).catch(error => toast(rbCloudError(error),'error')); return;
    }
    const weekday = Number(target.dataset.availabilityDay);
    const value = target.value;
    sb.from('availability').upsert({workspace_id:rbWorkspaceId(),weekday,preference:value},{onConflict:'workspace_id,user_id,weekday'})
      .then(({error}) => { if (error) throw error; return rbRefreshCloud(true); })
      .then(() => toast('Availability saved to your shared workspace.'))
      .catch(error => toast(rbCloudError(error),'error'));
  }
}, true);


// Show the experience as a prototype and persist every local interaction.
render();
initCloud();
})();
});
