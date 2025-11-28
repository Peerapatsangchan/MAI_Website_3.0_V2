
// SMART SEARCH – Popup (fuzzy + semantic-lite)

function openSmartSearch(){
  const ov = document.getElementById("smartSearchOverlay");
  if(ov){
    ov.style.display = "flex";
    const inp = document.getElementById("smartSearchInput");
    if(inp) inp.focus();
  }
}
function closeSmartSearch(){
  const ov = document.getElementById("smartSearchOverlay");
  if(ov){
    ov.style.display = "none";
  }
}

// Dataset for MAI website
const smartData = [
  {
    type: "วัตถุประสงค์",
    title: "วัตถุประสงค์ของหลักสูตร MAI",
    content: "พัฒนาบัณฑิตด้าน AI, Machine Learning และ Data ให้พร้อมทำงานจริง",
    keywords: ["วัต","วัตถุ","วัตถุประสงค์","objective","เป้าหมาย","aim"],
    link: "about.html#objectives"
  },
  {
    type: "ลักษณะเด่น",
    title: "ลักษณะเด่นของหลักสูตร MAI",
    content: "เรียนผ่านโครงงานจริง เชื่อมโยงภาคอุตสาหกรรม เน้น Project-Based",
    keywords: ["ลั","ลักษณะเด่น","highlight","feature","เด่น","เอกลักษณ์"],
    link: "about.html#highlights"
  },
  {
    type: "โครงสร้างหลักสูตร",
    title: "โครงสร้างหลักสูตร MAI (Curriculum Journey)",
    content: "โครงสร้างหลักสูตร 2 ปี รวมประมาณ 36 หน่วยกิต แบ่งเป็น 4 ภาคการศึกษา",
    keywords: ["โค","โครง","โครงสร้าง","โครงสร้างหลักสูตร","curriculum","journey","แผนการเรียน"],
    link: "about.html#structure"
  },
  {
    type: "จุดเด่นของหลักสูตร",
    title: "จุดเด่นของหลักสูตร MAI",
    content: "หลักสูตรอัปเดตเทรนด์ AI, เชื่อมโยงอุตสาหกรรม และเหมาะกับคนทำงาน",
    keywords: ["จ","จุด","จุดเด่น","เด่นของหลักสูตร","strength"],
    link: "index.html#highlights"
  },
  {
    type: "ข่าวสาร",
    title: "ข่าวสาร & อัปเดตจากหลักสูตร MAI",
    content: "กิจกรรม โครงการพิเศษ และโปรโมชั่นทุนการศึกษาจากหลักสูตร",
    keywords: ["ข","ข่าว","ข่าวสาร","event","กิจกรรม","อัปเดต"],
    link: "index.html#news"
  },
  {
    type: "บุคลากร",
    title: "ทีมอาจารย์และบุคลากรหลักสูตร MAI",
    content: "อาจารย์ผู้เชี่ยวชาญด้าน AI, Data, Robotics, NLP และสาขาใกล้เคียง",
    keywords: ["บุคลากร","อาจารย์","faculty","ผู้สอน","ทีมสอน"],
    link: "faculty.html"
  }
];

// Simple fuzzy scorer
function fuzzyScore(a,b){
  a = a.toLowerCase();
  b = b.toLowerCase();
  let s = 0, j = 0;
  for(let i=0;i<a.length;i++){
    if(a[i] === b[j]){
      s += 2;
      j++;
    }
  }
  return s;
}

// Calculate score for each item
function scoreItem(item, q){
  q = q.toLowerCase();
  const base = (item.title + " " + item.content + " " + (item.keywords || []).join(" ")).toLowerCase();
  let s = 0;
  if(base.includes(q)) s += 10;           // direct contains
  s += fuzzyScore(base, q);
  (item.keywords || []).forEach(k => {
    s += fuzzyScore(k, q);
  });
  return s;
}

function renderSmartResults(list){
  const box = document.getElementById("smartResults");
  if(!box) return;
  if(!list.length){
    box.innerHTML = "<p style='color:#9ca3af;font-size:0.88rem;'>ไม่พบข้อมูลที่ตรงกับคำค้น ลองพิมพ์คำอื่นหรือให้ยาวขึ้นเล็กน้อย</p>";
    return;
  }
  box.innerHTML = list.map(d => `
    <div class="smart-card">
      <div class="smart-type">${d.type}</div>
      <div class="smart-title">${d.title}</div>
      <div class="smart-content">${d.content}</div>
      <div class="smart-link" onclick="location.href='${d.link}'">ดูเพิ่มเติม →</div>
    </div>
  `).join("");
}

function runSmartSearch(q){
  q = q.trim();
  if(!q){
    const box = document.getElementById("smartResults");
    if(box) box.innerHTML = "";
    return;
  }
  const scored = smartData
    .map(item => ({...item, score: scoreItem(item, q)}))
    .filter(item => item.score > 0)
    .sort((a,b) => b.score - a.score);
  renderSmartResults(scored);
}

document.addEventListener("DOMContentLoaded", () => {
  const input = document.getElementById("smartSearchInput");
  const suggestBox = document.getElementById("suggestBox");

  if(!input || !suggestBox) return;

  input.addEventListener("input", () => {
    const q = input.value.toLowerCase().trim();

    if(!q){
      suggestBox.style.display = "none";
      const box = document.getElementById("smartResults");
      if(box) box.innerHTML = "";
      return;
    }

    const suggestions = smartData
      .filter(item =>
        item.title.toLowerCase().includes(q) ||
        (item.keywords || []).some(k => k.toLowerCase().includes(q))
      )
      .slice(0, 6);

    suggestBox.innerHTML = suggestions.map(s => `
      <div class="suggest-item"
           onclick="document.getElementById('smartSearchInput').value='${s.title}'; runSmartSearch('${s.title}'); document.getElementById('suggestBox').style.display='none';">
        ${s.title}
      </div>
    `).join("");

    suggestBox.style.display = suggestions.length ? "block" : "none";

    runSmartSearch(q);
  });

  input.addEventListener("keydown", (e) => {
    if(e.key === "Enter"){
      runSmartSearch(input.value);
    }
  });
});
