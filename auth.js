// auth.js – SOP 2 Offline Auth Module
const SESSION_TIME = 30 * 60 * 1000; // 30 menit

async function hashPassword(password){
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2,'0')).join('');
}

async function login(){
    const pass = document.getElementById("password").value.trim();
    const info = document.getElementById("infoLogin");
    if(!pass){ info.innerText="Password wajib diisi"; info.style.color="red"; return; }

    let biodata = JSON.parse(localStorage.getItem("biodataGuru")) || {};
    let nama = (biodata.guru && biodata.guru.nama) ? biodata.guru.nama : "Admin";
    let storedHash = biodata.password || await hashPassword("a"); // default password

    const inputHash = await hashPassword(pass);
    if(inputHash === storedHash){
        const session = {
            username: nama,
            uid: "guru-1",
            loginTime: Date.now(),
            expired: Date.now() + SESSION_TIME
        };
        localStorage.setItem("sessionLogin", JSON.stringify(session));
        window.location.replace("index.html");
    } else {
        info.innerText="Password salah!"; info.style.color="red";
    }
}

function initAuth(){
    const page = window.location.pathname.split("/").pop().toLowerCase();
    if(page !== "login.html") cekSession();
}

function cekSession(){
    let session;
    try{ session=JSON.parse(localStorage.getItem("sessionLogin")); }
    catch(e){ localStorage.removeItem("sessionLogin"); }

    if(!session || Date.now() > session.expired){
        localStorage.removeItem("sessionLogin");
        window.location.href="login.html";
        return;
    }

    session.expired = Date.now() + SESSION_TIME;
    localStorage.setItem("sessionLogin", JSON.stringify(session));

    const el = document.getElementById("namaUser");
    if(el) el.textContent = session.username;
}

function logout(){
    localStorage.removeItem("sessionLogin");
    window.location.href="login.html";
}

document.addEventListener("DOMContentLoaded", initAuth);