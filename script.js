const students = [];

function toggleSidebar(){
  document.getElementById("sidebar").classList.toggle("open");
}

function showToast(message){
  const toast=document.getElementById("toast");
  toast.textContent=message;
  toast.classList.add("show");
  clearTimeout(window.toastTimer);
  window.toastTimer=setTimeout(()=>toast.classList.remove("show"),2200);
}

function openStudentModal(){ document.getElementById("studentModal").classList.add("show"); }
function closeStudentModal(){ document.getElementById("studentModal").classList.remove("show"); }

function addStudent(e){
  e.preventDefault();
  const name=document.getElementById("name").value;
  const id=document.getElementById("id").value;
  const dept=document.getElementById("department").value;
  const email=document.getElementById("email").value;
  const initials=name.split(" ").map(x=>x[0]).slice(0,2).join("").toUpperCase();
  const row=document.createElement("tr");
  row.innerHTML=`<td><div class="student"><div class="mini-avatar a2">${initials}</div><div><strong>${name}</strong><small>${email}</small></div></div></td>
  <td>${id}</td><td>${dept}</td><td><b class="green-text">--</b></td><td>--</td><td><span class="badge active-badge">Active</span></td>`;
  document.getElementById("studentTable").prepend(row);
  const total=document.getElementById("totalStudents");
  total.textContent=Number(total.textContent)+1;
  closeStudentModal();
  e.target.reset();
  showToast(`${name} added successfully`);
}

function searchStudents(){
  const q=document.getElementById("globalSearch").value.toLowerCase();
  document.querySelectorAll("#studentTable tr").forEach(row=>{
    row.style.display=row.innerText.toLowerCase().includes(q) ? "" : "none";
  });
}

function updateChart(){
  const short=document.getElementById("chartRange").value==="Last 3 months";
  const points=short ? "0,80 300,45 600,38" : "0,70 120,55 240,80 360,45 480,60 600,38";
  document.getElementById("linePath").setAttribute("points",points);
  const path=short ? "M0 80 L300 45 L600 38 L600 230 L0 230 Z" : "M0 70 L120 55 L240 80 L360 45 L480 60 L600 38 L600 230 L0 230 Z";
  document.getElementById("areaPath").setAttribute("d",path);
}

document.querySelectorAll(".nav-link").forEach(link=>{
  link.addEventListener("click",()=>{
    document.querySelectorAll(".nav-link").forEach(x=>x.classList.remove("active"));
    link.classList.add("active");
    document.getElementById("sidebar").classList.remove("open");
  });
});

document.getElementById("studentModal").addEventListener("click",e=>{
  if(e.target.id==="studentModal") closeStudentModal();
});
