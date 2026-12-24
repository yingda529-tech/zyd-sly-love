/* 极光圣诞 · 个性化回忆（老婆专属） */
(function () {
  var NAME = "老婆";
  var MESSAGE = "陪你的第四年，还会有更久";
  var VIDEO = "./assets/love.mp4";
  var MEDALS = [
    './assets/photos/m01.jpg',
    './assets/photos/m02.jpg',
    './assets/photos/m03.jpg',
    './assets/photos/m04.jpg',
    './assets/photos/m05.jpg',
    './assets/photos/m06.jpg',
    './assets/photos/m07.jpg',
    './assets/photos/m08.jpg',
    './assets/photos/m09.jpg',
    './assets/photos/m10.jpg',
    './assets/photos/m11.jpg'
  ];
  var NOTES = [
    './assets/photos/n01.jpg',
    './assets/photos/n02.jpg',
    './assets/photos/n03.jpg',
    './assets/photos/n04.jpg',
    './assets/photos/n05.jpg',
    './assets/photos/n06.jpg',
    './assets/photos/n07.jpg',
    './assets/photos/n08.jpg',
    './assets/photos/n09.jpg',
    './assets/photos/n10.jpg',
    './assets/photos/n11.jpg'
  ];

  /* ---- 1. 预置祝福语（强制覆盖，避免同域名下旧版残留） ---- */
  try {
    localStorage.setItem('aurora-noel:name', JSON.stringify(NAME));
    localStorage.setItem('aurora-noel:message', JSON.stringify(MESSAGE));
    try { localStorage.setItem('ct_removed_defaults', JSON.stringify(['default-1','default-2','default-3','default-4','default-5','default-6','default-7','default-8'])); } catch (e) {}
  } catch (e) {}

  /* ---- 2. 把圆章照片写进相册（树上圆章来源） ---- */
  function loadBlob(url) {
    return fetch(url).then(function (r) { if (!r.ok) throw new Error("img " + r.status); return r.blob(); });
  }

  window.__seedPromise = new Promise(function (resolve) {
    var done = false;
    function finish() { if (done) return; done = true; try { resolve(true); } catch (e) {} }
    setTimeout(finish, 4000);

    var req;
    try { req = indexedDB.open('christmas-tree', 1); } catch (e) { finish(); return; }
    req.onupgradeneeded = function () {
      if (!req.result.objectStoreNames.contains('gallery')) {
        req.result.createObjectStore('gallery', { keyPath: 'id' });
      }
    };
    req.onerror = function () { finish(); };
    req.onsuccess = async function () {
      var db = req.result;
      if (!db.objectStoreNames.contains('gallery')) { db.close(); finish(); return; }

      // 先并行取完所有圆章 blob，再开事务一次性写入，避免异步过程中事务被回收
      var blobs = [];
      try {
        for (var i = 0; i < MEDALS.length; i++) blobs.push(await loadBlob(MEDALS[i]));
      } catch (e) {}

      var tx = db.transaction('gallery', 'readwrite');
      var st = tx.objectStore('gallery');
      st.clear();
      blobs.forEach(function (blob, idx) {
        try { st.put({ id: 'xmas-seed-' + idx, name: '回忆 ' + (idx + 1), blob: blob }); } catch (e) {}
      });
      tx.oncomplete = function () { db.close(); finish(); };
      tx.onerror = function () { db.close(); finish(); };
      tx.onabort = function () { db.close(); finish(); };
    };
  });

  /* ---- 3. 回忆查看器 ---- */
  function mountNotes() {
    if (document.getElementById('__notes_btn')) return;

    var style = document.createElement('style');
    style.textContent = [
      '#__notes_btn{position:fixed;left:32px;bottom:92px;z-index:80;display:inline-flex;align-items:center;gap:8px;',
      'padding:10px 17px;border-radius:999px;border:1px solid rgba(226,189,125,.55);background:rgba(8,20,28,.62);',
      'color:#efd9ad;font:13px/1 -apple-system,"Microsoft YaHei",sans-serif;letter-spacing:.06em;cursor:pointer;',
      'backdrop-filter:blur(8px);box-shadow:0 8px 26px rgba(0,0,0,.35);transition:all .22s}',
      '#__notes_btn:hover{border-color:#efd9ad;background:rgba(226,189,125,.2);box-shadow:0 0 26px rgba(226,189,125,.3)}',
      '#__notes_mask{position:fixed;inset:0;z-index:90;background:rgba(3,8,12,.95);display:none;overflow-y:auto;',
      'padding:clamp(20px,5vh,54px) 16px 40px;-webkit-overflow-scrolling:touch}',
      '#__notes_mask.on{display:block}',
      '#__notes_mask .inner{max-width:720px;margin:0 auto;display:flex;flex-direction:column;gap:18px}',
      '#__notes_mask video{width:100%;max-width:320px;margin:0 auto;border-radius:12px;display:block;',
      'box-shadow:0 0 0 1px rgba(236,209,155,.5),0 18px 50px rgba(0,0,0,.6);background:#000}',
      '#__notes_mask img{width:100%;border-radius:6px;display:block;',
      'box-shadow:0 0 0 1px rgba(236,209,155,.5),0 0 0 8px rgba(236,209,155,.07),0 18px 50px rgba(0,0,0,.6)}',
      '#__notes_mask .cap{text-align:center;color:#a9bcc8;font:12px/1.8 -apple-system,"Microsoft YaHei",sans-serif;letter-spacing:.12em;margin-top:4px}',
      '#__notes_close{position:fixed;top:14px;right:20px;z-index:95;width:40px;height:40px;border-radius:50%;',
      'border:1px solid rgba(236,209,155,.4);background:rgba(8,20,28,.7);color:#ecd19b;font-size:22px;line-height:1;cursor:pointer}'
    ].join('');
    document.head.appendChild(style);

    var btn = document.createElement('button');
    btn.id = '__notes_btn';
    btn.type = 'button';
    btn.innerHTML = '<span>✉</span><span>我们的回忆</span>';
    document.body.appendChild(btn);

    var mask = document.createElement('div');
    mask.id = '__notes_mask';
    var inner = document.createElement('div');
    inner.className = 'inner';

    if (VIDEO) {
      var v = document.createElement('video');
      v.src = VIDEO;
      v.controls = true;
      v.playsInline = true;
      v.preload = 'metadata';
      inner.appendChild(v);
    }

    for (var i = 0; i < NOTES.length; i++) {
      var im = document.createElement('img');
      im.src = NOTES[i];
      im.alt = '回忆 ' + (i + 1);
      inner.appendChild(im);
    }
    var cap = document.createElement('p');
    cap.className = 'cap';
    cap.textContent = '点任意处关闭，回到圣诞树';
    inner.appendChild(cap);
    mask.appendChild(inner);

    var close = document.createElement('button');
    close.id = '__notes_close';
    close.type = 'button';
    close.textContent = '×';
    mask.appendChild(close);

    document.body.appendChild(mask);

    function shut() { mask.classList.remove('on'); var vv = mask.querySelector('video'); if (vv) vv.pause(); }
    function open() { mask.classList.add('on'); }
    btn.addEventListener('click', function (e) { e.stopPropagation(); open(); });
    mask.addEventListener('click', function (e) { if (e.target.tagName !== 'IMG' && e.target.tagName !== 'VIDEO') shut(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') shut(); });

    if (/[?&]open=1/.test(location.search)) { setTimeout(open, 600); }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountNotes);
  else mountNotes();
})();
