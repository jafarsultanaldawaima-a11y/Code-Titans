
// main site JS: handles splash, theme, progress, chart, search, form storage
document.addEventListener('DOMContentLoaded', ()=>{

  // Splash screen hide after 1.2s
  const splash = document.getElementById('splash');
  setTimeout(()=>{ if(splash){ splash.classList.add('hidden'); splash.style.display='none' } }, 1200);

  // Theme toggle
  const themeToggle = document.getElementById('theme-toggle');
  const root = document.documentElement;
  const saved = localStorage.getItem('theme');
  if(saved) root.setAttribute('data-theme', saved);
  if(themeToggle){
    themeToggle.addEventListener('click', ()=>{
      const cur = root.getAttribute('data-theme');
      const next = cur==='dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      localStorage.setItem('theme', next);
    });
  }

  // Scroll progress
  const prog = document.getElementById('progress');
  function updateProgress(){
    const h = document.documentElement.scrollHeight - window.innerHeight;
    const p = h>0 ? (window.scrollY/h)*100 : 0;
    if(prog) prog.style.width = p + '%';
  }
  window.addEventListener('scroll', updateProgress);
  updateProgress();

  // Load data.json for pages that need it
  fetch('data.json').then(r=>r.json()).then(data=>{
    window.APP_DATA = data;
    // build charts if canvas present
    const statCanvas = document.getElementById('chart-stats');
    if(statCanvas){
      const ctx = statCanvas.getContext('2d');
      // Chart.js is loaded via CDN script in pages
      const labels = Object.keys(data.stats.areas);
      const values = Object.values(data.stats.areas);
      new Chart(ctx, {
        type:'doughnut',
        data:{labels:labels, datasets:[{data:values, backgroundColor:['#2f855a','#0ea5e9','#f6ad55']}]},
        options:{plugins:{legend:{position:'bottom'}}}
      });
    }

    // populate crop list if present
    const listWrap = document.getElementById('crops-list');
    if(listWrap){
      renderCropsList(data.crops);
    }

    const searchInput = document.getElementById('search');
    const typeSelect = document.getElementById('type-filter');
    const raritySelect = document.getElementById('rarity-filter');

    function filterAndRender(){
      const q = searchInput ? searchInput.value.trim().toLowerCase() : '';
      const type = typeSelect ? typeSelect.value : 'all';
      const rarity = raritySelect ? raritySelect.value : 'all';
      let filtered = data.crops.filter(c=>{
        const matchQ = q === '' || c.name.toLowerCase().includes(q) || c.description.toLowerCase().includes(q);
        const matchType = (type === 'all') || (c.type === type);
        const matchR = (rarity === 'all') || (c.rarity === rarity);
        return matchQ && matchType && matchR;
      });
      renderCropsList(filtered);
    }
    if(searchInput) searchInput.addEventListener('input', filterAndRender);
    if(typeSelect) typeSelect.addEventListener('change', filterAndRender);
    if(raritySelect) raritySelect.addEventListener('change', filterAndRender);
  });

  // form submit (suggestions) store to localStorage
  const sugForm = document.getElementById('suggestion-form');
  if(sugForm){
    sugForm.addEventListener('submit', (e)=>{
      e.preventDefault();
      const name = document.getElementById('s-name').value.trim();
      const note = document.getElementById('s-note').value.trim();
      const arr = JSON.parse(localStorage.getItem('suggestions') || '[]');
      arr.push({name, note, date:new Date().toISOString()});
      localStorage.setItem('suggestions', JSON.stringify(arr));
      alert('تم حفظ اقتراحك محليًا. شكراً! (هذا مثال بدون خادم)');
      sugForm.reset();
    });
  }

});

// helper to render crops list
function renderCropsList(list){
  const wrap = document.getElementById('crops-list');
  if(!wrap) return;
  wrap.innerHTML = '';
  if(list.length===0){ wrap.innerHTML = '<div class="card small">لا توجد نتائج.</div>'; return; }
  list.forEach(item=>{
    const el = document.createElement('div');
    el.className = 'card list-item';
    el.innerHTML = `<div style="width:56px;height:56px;border-radius:8px;background:linear-gradient(135deg,#2f855a,#0ea5e9);display:flex;align-items:center;justify-content:center;color:white;font-weight:700">${item.name[0]}</div>
      <div style="flex:1">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <strong>${item.name}</strong><span class="small">${item.type} • ${item.rarity}</span>
        </div>
        <div class="small">${item.description}</div>
      </div>`;
    wrap.appendChild(el);
  });
}
