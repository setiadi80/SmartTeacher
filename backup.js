// backup.js - untuk backup & restore CP
function showToast(msg) {
  const t = document.getElementById("toast");
  t.innerText = msg;
  t.style.display = "block";
  setTimeout(() => t.style.display = "none", 2000);
}

// ==== Backup ke HP ====
function backupData() {
  const key = "cpData";
  const data = localStorage.getItem(key);
  if (!data || JSON.parse(data).length === 0) {
    showToast("Tidak ada data CP untuk backup");
    return;
  }
  const blob = new Blob([data], { type: "application/json;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  const now = new Date();
  const tgl = `${now.getDate().toString().padStart(2,"0")}-${(now.getMonth()+1).toString().padStart(2,"0")}-${now.getFullYear()}`;
  a.download = `CP_Backup_${tgl}.json`;
  a.click();
  showToast(`Backup berhasil (${JSON.parse(data).length} CP)`);
}

// ==== Restore dari HP ====
function restoreData() {
  const key = "cpData";
  const input = document.createElement("input");
  input.type = "file";
  input.accept = ".json";
  
  input.onchange = e => {
    const file = e.target.files[0];
    if (!file) { showToast("Tidak ada file dipilih"); return; }
    
    const reader = new FileReader();
    reader.onload = ev => {
      try {
        const cpData = JSON.parse(ev.target.result);
        
        // Verifikasi format CP
        if (!Array.isArray(cpData)) {
          showToast("File backup bukan format CP valid");
          return;
        }
        
        const validKeys = ["id", "siswaId", "mapelId", "kelas", "judul", "isi", "dibuat"];
        const filtered = cpData.filter(c => validKeys.every(k => k in c));
        
        if (filtered.length === 0) {
          showToast("File backup tidak berisi data CP valid");
          return;
        }
        
        localStorage.setItem(key, JSON.stringify(filtered));
        if (typeof tampilkanPreview === "function") tampilkanPreview();
        showToast(`Restore berhasil (${filtered.length} CP)`);
      } catch (err) {
        console.error(err);
        showToast("File backup rusak atau format salah");
      }
    };
    reader.readAsText(file, "UTF-8");
  };
  
  input.click();
}