/* Hai khóa dài hạn: C01 cơ bản 1 tháng, C02 nâng cao 3 tháng.
   Dữ liệu nạp khi học viên mở khóa (hl-c01.js / hl-c02.js). */
window.LN = (function () {
const app = document.getElementById('app');
const DATA = {};
let ENTRY = null;             // mục của khóa trong danh sách ở index.html
const esc = s => String(s).replace(/[<>&]/g, m => ({'<':'&lt;','>':'&gt;','&':'&amp;'}[m]));
const LSK = 'hlvs-ln';
let P = {}; try { P = JSON.parse(localStorage.getItem(LSK) || '{}') } catch (e) {}
const save = () => { try { localStorage.setItem(LSK, JSON.stringify(P)) } catch (e) {} };

function flat(d) {               // [{ch, chName, n, l}] theo thứ tự chương trình
  const out = [];
  d.ch.forEach(c => c.L.forEach((l, i) => out.push({ ch: c.num, chName: c.name, n: i + 1, l })));
  return out;
}
function load(code, cb) {
  if (DATA[code]) return cb(DATA[code]);
  app.innerHTML = '<div class="wrap" style="padding:40px 16px">Đang mở học liệu…</div>';
  const s = document.createElement('script');
  s.src = 'hl-' + code.toLowerCase() + '.js?v=4';
  s.onload = () => { DATA[code] = window['HL_' + code]; cb(DATA[code]) };
  s.onerror = () => { app.innerHTML = '<div class="wrap" style="padding:40px 16px"><p>Chưa tải được học liệu của khóa này. Bạn kiểm tra lại mạng rồi mở lại trang.</p><p><a class="btn ghost" href="#trang-chu">Về thư viện</a></p></div>' };
  document.head.appendChild(s);
}

/* ------------------------------ trang khóa ------------------------------ */
function course(d) {
  const F = flat(d);
  let body = '', k = 0, curCh = '';
  F.forEach(x => {
    k++;
    if (x.ch !== curCh) {
      curCh = x.ch;
      body += `<h2 class="chh">Chương ${x.ch}. ${esc(x.chName)}</h2>`;
    }
    const dn = P[d.code] && P[d.code]['b' + k];
    body += `<a class="les${dn ? ' done' : ''}" href="#${d.code.toLowerCase()}-b${k}"><span class="num">${dn ? '✓' : k}</span><span><small>Chương ${x.ch} · Bài ${x.n}</small><h3>${esc(x.l.t)}</h3></span><span class="score">›</span></a>`;
  });
  const id = d.code.toLowerCase();
  const extra = `<h2 class="chh">Bộ câu hỏi ôn tập</h2>
<a class="les" href="#${id}-dv"><span class="num" style="background:var(--amb);color:#1d1719">?</span><span><small>Tự ôn</small><h3>Bộ câu hỏi đầu vào</h3></span><span class="score">${d.qv.length} câu</span></a>
<a class="les" href="#${id}-dr"><span class="num" style="background:var(--amb);color:#1d1719">?</span><span><small>Tự ôn</small><h3>Bộ câu hỏi đầu ra</h3></span><span class="score">${d.qr.length} câu</span></a>
<p class="note">Bộ câu hỏi chỉ có đề, không có đáp án. Tự trả lời rồi tra lại trong bài học; đáp án do giảng viên giữ.</p>
<h2 class="chh">Bảng kiểm thực hành</h2>` +
  d.bk.map((b, i) => `<a class="les" href="#${id}-k${i + 1}"><span class="num" style="background:var(--ok);color:#fff">✓</span><span><small>Bảng kiểm</small><h3>${esc(b[0])}</h3></span><span class="score">${b[2].length} bước</span></a>`).join('') +
  `<p class="note">Học liệu bám theo chương trình đào tạo QTQL.VS.07-BM04 của khóa. Tiến độ lưu trên chính điện thoại hoặc máy tính đang dùng.</p>`;
  const top = `<a class="les" href="#${id}-ct" style="border:2px solid var(--amb)"><span class="num" style="background:var(--amb);color:#1d1719">CT</span><span><small>Đọc trước khi học</small><h3>Chương trình đào tạo của khóa</h3></span><span class="score">›</span></a>`;
  app.innerHTML = `<section class="chead" style="background:${d.bg}"><div class="wrap"><a class="back" href="#trang-chu">‹ Thư viện</a><h1>${d.code} · ${esc(d.name)}</h1><p>${esc(d.sub)}</p></div></section><div class="wrap">${ENTRY ? window.ghiChuGio(ENTRY) : ''}<div class="lessons">${top}${body}${extra}</div></div>`;
}

/* ------------------------------- một bài -------------------------------- */
function sec2html(items) {
  return items.map(([k, v]) => {
    if (k === 'p') return `<p>${v}</p>`;
    if (k === 'li') return `<ul><li>${v}</li></ul>`;
    if (k === 'ul') return `<ul>${v.map(x => `<li>${x}</li>`).join('')}</ul>`;
    if (k === 'img') return `<figure class="fig"><img loading="lazy" src="${v[0]}" alt="${esc(v[1] || 'Hình trong tài liệu')}">${v[1] ? `<figcaption>${esc(v[1])}</figcaption>` : ''}</figure>`;
    if (k === 'tb') {
      const r = v.slice();
      const hd = r.shift() || [];
      return `<div class="scroll"><table><thead><tr>${hd.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${r.map(row => `<tr>${row.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    }
    return '';
  }).join('');
}
function lesson(d, k) {
  const F = flat(d), x = F[k - 1];
  if (!x) return course(d);
  const l = x.l, id = d.code.toLowerCase();
  let h = `<div class="lhead"><div class="wrap"><a class="back" href="#${id}">‹ ${d.code}</a></div></div><div class="lbody">
<div class="kick">Chương ${x.ch} · Bài ${x.n} — bài ${k}/${F.length} của khóa</div><h1>${esc(l.t)}</h1>`;
  if (l.goal && l.goal.length)
    h += `<div class="goal"><b>Học xong bài này, bạn có thể:</b><ol>${l.goal.map(g => `<li>${esc(g)}</li>`).join('')}</ol></div>`;
  h += l.s.map(([t, items]) => `<div class="sec">${t ? `<h2>${esc(t)}</h2>` : ''}${sec2html(items)}</div>`).join('');
  if (l.lg && l.lg.length)
    h += `<div class="check"><h2>Câu hỏi lượng giá trong tài liệu</h2><ol>${l.lg.map(q => `<li>${esc(q)}</li>`).join('')}</ol></div>`;
  if (l.note) h += `<p class="note" style="border-left:4px solid var(--amb);padding-left:12px">${esc(l.note)}</p>`;
  if (l.ng) h += `<p class="note">Nguồn: ${esc(l.ng)}</p>`;
  const dn = P[d.code] && P[d.code]['b' + k];
  h += `<div class="next"><button class="btn" id="mark">${dn ? '✓ Đã học xong bài này' : 'Đánh dấu đã học xong'}</button>`;
  if (k < F.length) h += `<a class="btn ghost" href="#${id}-b${k + 1}">Bài tiếp theo ›</a>`;
  h += `<a class="btn ghost" href="#${id}">Danh sách bài</a></div></div>`;
  app.innerHTML = h;
  document.getElementById('mark').onclick = function () {
    P[d.code] = P[d.code] || {};
    if (P[d.code]['b' + k]) delete P[d.code]['b' + k]; else P[d.code]['b' + k] = 1;
    save(); this.textContent = P[d.code]['b' + k] ? '✓ Đã học xong bài này' : 'Đánh dấu đã học xong';
  };
}

/* --------------------------- bộ câu hỏi, bảng kiểm --------------------------- */
function de(d, which) {
  const qs = which === 'dv' ? d.qv : d.qr, id = d.code.toLowerCase();
  const ten = which === 'dv' ? 'Bộ câu hỏi đầu vào' : 'Bộ câu hỏi đầu ra';
  app.innerHTML = `<div class="lhead"><div class="wrap"><a class="back" href="#${id}">‹ ${d.code}</a></div></div><div class="lbody">
<div class="kick">${d.code} · tự ôn tập</div><h1>${ten} (${qs.length} câu)</h1>
<p class="note">Đề để tự ôn, không có đáp án. Chọn câu trả lời của mình rồi tra lại trong bài học của khóa.</p>
${qs.map((q, i) => `<div class="q"><p>Câu ${i + 1}. ${esc(q[0])}</p><ol class="opt-list" type="A">${q[1].map(o => `<li>${esc(o)}</li>`).join('')}</ol></div>`).join('')}
<div class="next"><a class="btn ghost" href="#${id}">Về danh sách bài</a></div></div>`;
}
function bangkiem(d, i) {
  const b = d.bk[i - 1], id = d.code.toLowerCase();
  if (!b) return course(d);
  app.innerHTML = `<div class="lhead"><div class="wrap"><a class="back" href="#${id}">‹ ${d.code}</a></div></div><div class="lbody">
<div class="kick">${d.code} · bảng kiểm thực hành</div><h1>${esc(b[0])}</h1>
<p class="note">Căn cứ: ${esc(b[1])}. Giảng viên chấm theo thang 2 - 1 - 0 điểm cho từng bước; học viên dùng bảng này để tự kiểm trước khi thi.</p>
<div class="check">${b[2].map((s, k) => `<label><input type="checkbox" data-k="${k}"><span>${k + 1}. ${esc(s)}</span></label>`).join('')}</div>
<div class="next"><a class="btn ghost" href="#${id}">Về danh sách bài</a></div></div>`;
  const key = d.code + '-k' + i;
  const st = (P[key] || {});
  app.querySelectorAll('.check input').forEach(inp => {
    inp.checked = !!st[inp.dataset.k];
    inp.onchange = () => { st[inp.dataset.k] = inp.checked ? 1 : 0; P[key] = st; save() };
  });
}

/* ------------------------- chương trình đào tạo -------------------------- */
function withCT(d, fn) {
  if (window.HL_CT) return fn(window.HL_CT[d.code] || {});
  const s = document.createElement('script');
  s.src = 'hl-ct.js?v=2'; s.onload = () => fn((window.HL_CT || {})[d.code] || {}); s.onerror = () => course(d);
  document.head.appendChild(s);
}
const br = t => esc(t).replace(/\n/g, '<br>');
function tb2(rows) {
  const hd = rows[0];
  return `<div class="scroll"><table><thead><tr>${hd.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${
    rows.slice(1).map(r => `<tr>${r.map((c, i) => `<td${i === 1 || i === 2 ? ' style="min-width:200px"' : ''}>${br(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function head(d, kick, title) {
  return `<div class="lhead"><div class="wrap"><a class="back" href="#${d.code.toLowerCase()}">‹ ${d.code}</a></div></div><div class="lbody"><div class="kick">${kick}</div><h1>${title}</h1>`;
}
function chuongtrinh(d) {
  withCT(d, C => {
    const c = C.ct, id = d.code.toLowerCase();
    if (!c) return lichhoc(d);
    let h = head(d, 'Chương trình đào tạo liên tục', esc(c.title[1])) + `<p class="note">${esc(c.title[2])}</p>`;
    c.secs.forEach(([t, items]) => {
      h += `<div class="sec"><h2>${esc(t)}</h2>` + items.map(([k, v]) =>
        k === 'p' ? `<p>${esc(v)}</p>` : k === 'li' ? `<ul><li>${esc(v)}</li></ul>` : k === 'tb' ? tb2(v) : '').join('') + `</div>`;
    });
    h += `<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;text-align:center;margin-top:24px"><div><b>${esc(c.sign[0])}</b></div><div><b>${esc(c.sign[1])}</b><br><br>${esc(c.sign[2])}</div></div>
<p class="note" style="margin-top:22px">Nguồn: ${esc(c.src)}.</p>
<div class="next">${C.bm ? `<a class="btn" href="#${id}-lh">Lịch học của lớp (BM04) ›</a>` : ''}<a class="btn ghost" href="#${id}-b1">Vào bài 1</a><a class="btn ghost" href="#${id}">Danh sách bài</a></div></div>`;
    app.innerHTML = h; scrollTo(0, 0);
  });
}
function lichhoc(d) {
  withCT(d, C => {
    const c = C.bm, id = d.code.toLowerCase();
    if (!c) return course(d);
    const tbl = `<div class="scroll"><table><thead><tr><th>STT</th><th>Nội dung đào tạo</th><th>Giờ / ngày</th><th>Giảng viên</th></tr></thead><tbody>${
      c.rows.map(r => r[0] === 'vt'
        ? `<tr><td colspan="4" style="background:var(--vio2);font-weight:700">${br(r[1])}</td></tr>`
        : `<tr>${r.map((x, i) => `<td${i === 1 ? ' style="min-width:220px"' : ''}>${br(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    let h = head(d, 'Chương trình đào tạo nội bộ của lớp · QTQL.VS.07-BM04', esc(c.title)) + `<div class="sec">`;
    c.p.forEach(t => {
      const i = t.indexOf(':');
      h += /^\d\.\s/.test(t) ? `<h2>${esc(i > 0 ? t.slice(0, i) : t)}</h2>${i > 0 && t.slice(i + 1).trim() ? `<p>${esc(t.slice(i + 1).trim())}</p>` : ''}`
         : t.startsWith('- ') ? `<ul><li>${esc(t.slice(2))}</li></ul>` : `<p>${esc(t)}</p>`;
      if (t.startsWith('5.')) h += tbl;
    });
    h += `</div><p style="margin-top:22px">${esc(c.sign[0])}</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;text-align:center;margin-top:8px"><div><b>${esc(c.sign[1])}</b><br><br>${esc(c.sign[2])}</div><div><b>${esc(c.sign[3])}</b><br><br>${esc(c.sign[4])}</div></div>
<p class="note" style="margin-top:22px">Nguồn: ${esc(c.src)}, Khoa Vi sinh, BVĐK Hoà Bình. Danh sách học viên không đưa lên trang.</p>
<div class="next">${C.ct ? `<a class="btn ghost" href="#${id}-ct">‹ Chương trình đào tạo</a>` : ''}<a class="btn" href="#${id}-b1">Vào bài 1 ›</a><a class="btn ghost" href="#${id}">Danh sách bài</a></div></div>`;
    app.innerHTML = h; scrollTo(0, 0);
  });
}

/* -------------------------------- router -------------------------------- */
function go(cEntry, part) {
  ENTRY = cEntry;
  const code = cEntry.id.toUpperCase();
  load(code, d => {
    if (!d) return;
    if (!part) return course(d);
    let m;
    if (part === 'ct') return chuongtrinh(d);
    if (part === 'lh') return lichhoc(d);
    if (part === 'dv' || part === 'dr') return de(d, part);
    if ((m = part.match(/^k(\d+)$/))) return bangkiem(d, +m[1]);
    if ((m = part.match(/^b(\d+)$/))) return lesson(d, +m[1]);
    course(d);
  });
}
return { go: go };
})();
