const DEMO_USERS = [
  {email:"student@binus.ac.id",password:"student123",name:"Alex Student",role:"Student",id:"S240001"},
  {email:"lecturer@binus.ac.id",password:"lecturer123",name:"Taylor Lecturer",role:"Lecturer",id:"L100021"},
  {email:"staff@binus.ac.id",password:"staff123",name:"Jordan Staff",role:"Staff",id:"ST0081"},
  {email:"admin@binus.ac.id",password:"admin123",name:"Morgan Admin",role:"Administrator",id:"A0001"}
];
const DEFAULT_FACILITIES = [
  {id:"FAC-001",name:"Basketball Court",description:"Indoor court · Basketball",icon:"🏀",art:"basketball",status:"Available"},
  {id:"FAC-002",name:"Futsal Court",description:"Outdoor court · Futsal",icon:"⚽",art:"futsal",status:"Available"},
  {id:"FAC-003",name:"Volleyball Court",description:"Indoor court · Volleyball",icon:"🏐",art:"volleyball",status:"Available"},
  {id:"FAC-004",name:"Badminton Court",description:"Indoor court · Badminton",icon:"🏸",art:"badminton",status:"Available"}
];
const $ = id => document.getElementById(id);
let currentUser = null;
let facilities = load("bsfs_facilities", DEFAULT_FACILITIES);
let bookings = load("bsfs_bookings", []);
let toastTimer;

function load(key,fallback){try{const value=localStorage.getItem(key);return value?JSON.parse(value):JSON.parse(JSON.stringify(fallback))}catch{return JSON.parse(JSON.stringify(fallback))}}
function save(){localStorage.setItem("bsfs_facilities",JSON.stringify(facilities));localStorage.setItem("bsfs_bookings",JSON.stringify(bookings))}
function escapeHTML(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function showToast(message){const t=$("toast");t.textContent=message;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2600)}
function initials(name){return name.split(" ").map(x=>x[0]).slice(0,2).join("").toUpperCase()}
function formatDate(date){return new Date(date+"T00:00:00").toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"})}
function statusBadge(status){return `<span class="status ${status==="Maintenance"?"maintenance":""}">${escapeHTML(status)}</span>`}
function activeBookings(){return bookings.filter(b=>b.status==="Confirmed"||b.status==="Checked-In")}
function isAdmin(){return currentUser?.role==="Administrator"}

function login(email,password){
  const user=DEMO_USERS.find(u=>u.email.toLowerCase()===email.toLowerCase()&&u.password===password);
  if(!user){$("loginError").textContent="Email or password is incorrect. Try one of the demo accounts.";return}
  currentUser=user;
  $("loginScreen").classList.add("hidden");$("app").classList.remove("hidden");
  $("sideName").textContent=user.name;$("sideRole").textContent=user.role;$("sideAvatar").textContent=initials(user.name);$("topAvatar").textContent=initials(user.name);$("welcomeName").textContent=user.name.split(" ")[0];
  $("adminNav").classList.toggle("hidden",!isAdmin());
  $("loginError").textContent="";
  navigate("dashboard");renderAll();
}
function logout(){currentUser=null;$("app").classList.add("hidden");$("loginScreen").classList.remove("hidden");$("loginPassword").value="student123"}
function navigate(page){
  if(["manage","schedules","reports"].includes(page)&&!isAdmin()){showToast("Administrator access only.");page="dashboard"}
  document.querySelectorAll(".page").forEach(p=>p.classList.remove("active"));
  $("page-"+page)?.classList.add("active");
  document.querySelectorAll(".nav-link[data-page]").forEach(b=>b.classList.toggle("active",b.dataset.page===page));
  const label=({dashboard:"Dashboard",facilities:"Sports Facilities",booking:"Book a Facility",mybookings:"My Bookings",history:"Booking History",manage:"Manage Facilities",schedules:"Manage Schedules",reports:"Reports"})[page]||"Dashboard";
  $("breadcrumbPage").textContent=label;$("sidebar").classList.remove("open");
  renderAll();
}
function facilityCard(f){return `<article class="facility-card"><div class="facility-art art-${f.art}">${f.icon}</div><div class="facility-info"><h3>${escapeHTML(f.name)}</h3><p>${escapeHTML(f.description)}</p><div class="facility-bottom">${statusBadge(f.status)}<button class="small-btn" data-book="${f.id}" ${f.status!=="Available"?"disabled":""}>Book now</button></div></div></article>`}
function bookingRows(items,showOwner=false,allowCancel=false){
  if(!items.length)return `<div class="empty-state">No booking records found yet.</div>`;
  return `<table class="data-table"><thead><tr><th>Booking ID</th>${showOwner?"<th>User</th>":""}<th>Facility</th><th>Date</th><th>Time</th><th>Status</th>${allowCancel?"<th>Action</th>":""}</tr></thead><tbody>${items.map(b=>`<tr><td><strong>${escapeHTML(b.id)}</strong></td>${showOwner?`<td>${escapeHTML(b.userName)}</td>`:""}<td>${escapeHTML(b.facilityName)}</td><td>${formatDate(b.date)}</td><td>${b.start}–${b.end}</td><td>${statusBadge(b.status)}</td>${allowCancel?`<td>${b.status==="Confirmed"?`<button class="small-btn cancel-booking" data-id="${b.id}">Cancel</button>`:"—"}</td>`:""}</tr>`).join("")}</tbody></table>`
}
function renderAll(){
  if(!currentUser)return;
  const mine=bookings.filter(b=>b.userEmail===currentUser.email);
  $("statBookings").textContent=mine.length;$("statConfirmed").textContent=mine.filter(b=>b.status==="Confirmed").length;
  $("dashboardFacilities").innerHTML=facilities.slice(0,4).map(facilityCard).join("");
  $("allFacilities").innerHTML=facilities.filter(f=>(f.name.toLowerCase().includes(($("facilitySearch")?.value||"").toLowerCase()))&&(($("facilityFilter")?.value||"all")==="all"||f.status===$("facilityFilter").value)).map(facilityCard).join("")||`<div class="empty-state">No matching facilities.</div>`;
  $("dashboardBookings").innerHTML=bookingRows(mine.filter(b=>b.status==="Confirmed").sort((a,b)=>a.date.localeCompare(b.date)).slice(0,5));
  $("myBookingsTable").innerHTML=bookingRows(mine.filter(b=>["Confirmed","Checked-In"].includes(b.status)).sort((a,b)=>a.date.localeCompare(b.date)),false,true);
  $("historyTable").innerHTML=bookingRows(mine.slice().sort((a,b)=>b.createdAt.localeCompare(a.createdAt)));
  $("facilitySelect").innerHTML=facilities.map(f=>`<option value="${f.id}" ${f.status!=="Available"?"disabled":""}>${escapeHTML(f.name)}${f.status!=="Available"?" (Maintenance)":""}</option>`).join("");
  renderAdmin();
}
function renderAdmin(){
  if(!isAdmin())return;
  $("manageFacilities").innerHTML=facilities.map(f=>`<div class="manage-row"><div><strong>${f.icon} ${escapeHTML(f.name)}</strong><small>${escapeHTML(f.id)} · ${escapeHTML(f.description)}</small></div><select class="facility-status" data-id="${f.id}"><option ${f.status==="Available"?"selected":""}>Available</option><option ${f.status==="Maintenance"?"selected":""}>Maintenance</option></select></div>`).join("");
  $("allSchedules").innerHTML=bookingRows(bookings.slice().sort((a,b)=>a.date.localeCompare(b.date)),true);
  renderReports();
}
function populateTimes(){
  const times=[];for(let h=6;h<=19;h++){times.push(`${String(h).padStart(2,"0")}:00`);if(h<19)times.push(`${String(h).padStart(2,"0")}:30`)}
  $("startTime").innerHTML=times.slice(0,-1).map(t=>`<option>${t}</option>`).join("");
  $("endTime").innerHTML=times.slice(1).map(t=>`<option>${t}</option>`).join("");$("startTime").value="09:00";$("endTime").value="10:00";
}
function overlaps(aStart,aEnd,bStart,bEnd){return aStart<bEnd&&bStart<aEnd}
function createBooking(event){
  event.preventDefault();const facility=facilities.find(f=>f.id===$("facilitySelect").value),date=$("bookingDate").value,start=$("startTime").value,end=$("endTime").value;
  const message=$("bookingMessage");message.textContent="";message.style.color="#c34242";
  if(!facility||facility.status!=="Available"){message.textContent="This facility is not currently available.";return}
  if(!date){message.textContent="Please choose a booking date.";return}
  if(date<new Date().toISOString().slice(0,10)){message.textContent="Booking date cannot be in the past.";return}
  if(start>=end){message.textContent="End time must be later than start time.";return}
  if(start<"06:00"||end>"19:00"){message.textContent="Bookings must be within operating hours (06:00–19:00).";return}
  const conflict=bookings.some(b=>b.facilityId===facility.id&&b.date===date&&["Confirmed","Checked-In"].includes(b.status)&&overlaps(start,end,b.start,b.end));
  if(conflict){message.textContent="Sorry, this time overlaps with an existing reservation. Please choose another time.";return}
  const booking={id:"BSF-"+Date.now().toString().slice(-8),facilityId:facility.id,facilityName:facility.name,date,start,end,players:$("participantCount").value,notes:$("bookingNotes").value.trim(),userEmail:currentUser.email,userName:currentUser.name,status:"Confirmed",createdAt:new Date().toISOString()};
  bookings.push(booking);save();message.style.color="var(--green)";message.textContent="Availability confirmed. Booking created!";
  $("confirmationDetails").innerHTML=`Booking ID <b>${booking.id}</b><br>Facility <b>${escapeHTML(facility.name)}</b><br>Date <b>${formatDate(date)}</b><br>Time <b>${start}–${end}</b><br>Status <b>Confirmed</b>`;
  $("confirmModal").classList.remove("hidden");$("bookingForm").reset();$("bookingDate").min=new Date().toISOString().slice(0,10);populateTimes();renderAll();
}
function cancelBooking(id){
  const booking=bookings.find(b=>b.id===id);if(!booking||booking.userEmail!==currentUser.email||booking.status!=="Confirmed")return;
  if(!confirm(`Cancel booking ${id}?`))return;booking.status="Cancelled";booking.cancelledAt=new Date().toISOString();save();renderAll();showToast("Booking successfully cancelled.");
}
function renderReports(){
  const month=$("reportMonth").value||new Date().toISOString().slice(0,7);const rows=bookings.filter(b=>b.date.startsWith(month));const confirmed=rows.filter(b=>b.status==="Confirmed").length;
  $("reportSummary").innerHTML=`<article class="stat-card"><p>Total reservations</p><strong>${rows.length}</strong><small>Selected month</small></article><article class="stat-card"><p>Confirmed</p><strong>${confirmed}</strong><small>Active reservations</small></article><article class="stat-card"><p>Cancelled</p><strong>${rows.filter(b=>b.status==="Cancelled").length}</strong><small>Cancelled reservations</small></article><article class="stat-card"><p>Facilities used</p><strong>${new Set(rows.map(b=>b.facilityId)).size}</strong><small>Unique facility types</small></article>`;
  $("utilizationBars").innerHTML=facilities.map(f=>{const count=rows.filter(b=>b.facilityId===f.id&&b.status!=="Cancelled").length;const max=Math.max(1,...facilities.map(x=>rows.filter(b=>b.facilityId===x.id&&b.status!=="Cancelled").length));return `<div class="bar-row"><span>${escapeHTML(f.name)}</span><div class="bar-track"><div class="bar-fill" style="width:${count/max*100}%"></div></div><b>${count}</b></div>`}).join("");
  $("reportTable").innerHTML=bookingRows(rows.slice().sort((a,b)=>a.date.localeCompare(b.date)),true);
}
function exportCSV(){
  const month=$("reportMonth").value||new Date().toISOString().slice(0,7);const rows=bookings.filter(b=>b.date.startsWith(month));
  const csv=[["Booking ID","User","Email","Facility","Date","Start","End","Status"],...rows.map(b=>[b.id,b.userName,b.userEmail,b.facilityName,b.date,b.start,b.end,b.status])].map(row=>row.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(",")).join("\n");
  const blob=new Blob([csv],{type:"text/csv;charset=utf-8;"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=`binus-sports-report-${month}.csv`;a.click();URL.revokeObjectURL(url);
}

$("loginForm").addEventListener("submit",e=>{e.preventDefault();login($("loginEmail").value.trim(),$("loginPassword").value)});
document.querySelectorAll(".demo-account").forEach(btn=>btn.addEventListener("click",()=>{$("loginEmail").value=btn.dataset.email;$("loginPassword").value=btn.dataset.password}));
$("togglePassword").addEventListener("click",()=>{const input=$("loginPassword");input.type=input.type==="password"?"text":"password";$("togglePassword").textContent=input.type==="password"?"Show":"Hide"});
$("logoutBtn").addEventListener("click",logout);
document.querySelectorAll(".nav-link[data-page]").forEach(btn=>btn.addEventListener("click",()=>navigate(btn.dataset.page)));
document.addEventListener("click",e=>{const go=e.target.closest("[data-go]");if(go)navigate(go.dataset.go);const book=e.target.closest("[data-book]");if(book){$("facilitySelect").value=book.dataset.book;navigate("booking")}const cancel=e.target.closest(".cancel-booking");if(cancel)cancelBooking(cancel.dataset.id)});
$("bookingForm").addEventListener("submit",createBooking);
$("closeConfirmation").addEventListener("click",()=>{$("confirmModal").classList.add("hidden");navigate("mybookings")});
$("facilitySearch").addEventListener("input",renderAll);$("facilityFilter").addEventListener("change",renderAll);
$("mobileMenu").addEventListener("click",()=>$("sidebar").classList.toggle("open"));
$("manageFacilities").addEventListener("change",e=>{if(e.target.matches(".facility-status")){const f=facilities.find(x=>x.id===e.target.dataset.id);f.status=e.target.value;save();renderAll();showToast("Facility status updated.")}});
$("reportMonth").value=new Date().toISOString().slice(0,7);$("reportMonth").addEventListener("change",renderReports);$("exportReport").addEventListener("click",exportCSV);
$("bookingDate").min=new Date().toISOString().slice(0,10);populateTimes();
