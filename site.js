/* Gastronomy Agency. Data i Supabase (tabeller ga_*). Shortlisten ligger i webbläsaren. */
(function () {
  var doc = document, html = doc.documentElement;
  var R = html.dataset.root || '', L = html.lang === 'en' ? 'en' : 'sv';
  var G = window.GA, S = G.t[L];
  var $ = function (s, el) { return (el || doc).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || doc).querySelectorAll(s)); };
  var esc = function (v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var ls = {
    get: function (k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  var uid = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); };
  var chef = function (slug) { return G.chefs.filter(function (c) { return c.slug === slug; })[0]; };
  var chefName = function (slug) { var c = chef(slug); return c ? c.name + ' (' + c.nr + ')' : slug; };

  /* Shortlist */
  function sl() { return ls.get('ga-shortlist', []).filter(chef); }
  function slSet(a) { ls.set('ga-shortlist', a); paintSl(); }
  function paintSl() {
    var a = sl();
    $$('[data-sl-count]').forEach(function (e) { e.textContent = 'Shortlist (' + a.length + ')'; });
    $$('[data-sl-toggle]').forEach(function (b) {
      var on = a.indexOf(b.dataset.slToggle) > -1;
      b.textContent = on ? S.remove : S.add;
      b.setAttribute('aria-pressed', on);
    });
    renderShortlist();
  }
  doc.addEventListener('click', function (e) {
    var b = e.target.closest('[data-sl-toggle]');
    if (!b) return;
    var a = sl(), i = a.indexOf(b.dataset.slToggle);
    if (i > -1) a.splice(i, 1); else a.push(b.dataset.slToggle);
    slSet(a);
  });

  function cardHtml(c, extra) {
    var pic = c.img ? '<img src="' + R + c.img + '" alt="' + esc(S.portrait + ' ' + c.name) + '" loading="lazy">' : '<div class="slot label">' + S.image + '</div>';
    return '<div><a class="card" href="' + R + c.url[L] + '">' + pic + '<h3 class="title">' + esc(c.name) + '</h3><p class="caption">' + esc(c.spec[L]) + ' · ' + esc(c.city) + '</p></a>' + (extra || '') + '</div>';
  }
  function renderShortlist() {
    var box = $('#sl-list');
    if (!box) return;
    var a = sl();
    box.innerHTML = a.map(function (s) {
      return cardHtml(chef(s), '<button class="link label no-print" data-sl-toggle="' + s + '">' + S.remove + '</button>');
    }).join('');
    $('#sl-empty').hidden = a.length > 0;
    $('#sl-actions').hidden = a.length === 0;
    $$('[data-sl-n]').forEach(function (e) { e.textContent = a.length; });
  }

  /* Filter och Visa fler */
  $$('[data-chefs]').forEach(function (sec) {
    var cards = $$('[data-card]', sec), more = $('[data-more]', sec), f = 'all', open = false;
    function paint() {
      cards.forEach(function (c, i) { c.hidden = f === 'all' ? (!open && i >= 4) : c.dataset.spec !== f; });
      if (more) more.hidden = open || f !== 'all' || cards.length <= 4;
      $$('[data-filter]', sec).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.filter === f); });
    }
    $$('[data-filter]', sec).forEach(function (b) { b.addEventListener('click', function () { f = b.dataset.filter; paint(); }); });
    if (more) more.addEventListener('click', function () { open = true; paint(); });
    paint();
  });

  /* Mobilmeny */
  $$('[data-menu-open]').forEach(function (b) { b.addEventListener('click', function () { doc.body.classList.add('menu-open'); var c = $('[data-menu-close]'); if (c) c.focus(); }); });
  $$('[data-menu-close]').forEach(function (b) { b.addEventListener('click', function () { doc.body.classList.remove('menu-open'); }); });
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') doc.body.classList.remove('menu-open'); });

  /* Databas: Supabase */
  var sb = window.supabase ? window.supabase.createClient(G.sb.url, G.sb.key) : null;
  var day = function (v) { return String(v || '').slice(0, 10); };
  function fail(el, err) { console.error(err); if (el) el.innerHTML = '<div class="note" role="alert"><p>' + S.error + '</p></div>'; }

  /* Formulär */
  function subscribe(email) {
    return sb.from('ga_subscribers').insert({ email: email.trim().toLowerCase() }).then(function (r) {
      if (r.error && r.error.code !== '23505') throw r.error;
    });
  }
  $$('form[data-form="newsletter"]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      subscribe(f.elements.email.value).then(function () { f.innerHTML = '<p class="lead" role="status">' + S.subscribed + '</p>'; }, function (err) { fail(f, err); });
    });
  });
  $$('form[data-form="request"]').forEach(function (f) {
    var one = new URLSearchParams(location.search).get(L === 'en' ? 'chef' : 'kock');
    var attached = function () { var a = sl(); if (one && chef(one) && a.indexOf(one) < 0) a.unshift(one); return a; };
    var info = $('[data-attached]', f);
    var a0 = attached();
    if (info) info.textContent = a0.length ? S.attached + ' ' + a0.map(function (s) { return chef(s).name + ' (' + chef(s).nr + ')'; }).join(', ') : S.noAttached;
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = f.elements, btn = $('button', f);
      btn.disabled = true;
      var jobs = [sb.from('ga_requests').insert({ name: v.name.value, company: v.company.value, email: v.email.value, phone: v.phone.value, period: v.when.value, city: v.city.value, message: v.msg.value, type: v.type.value, chefs: attached() }).then(function (r) { if (r.error) throw r.error; })];
      if (v.news.checked) jobs.push(subscribe(v.email.value));
      Promise.all(jobs).then(function () { f.innerHTML = '<div class="note" role="status"><p class="lead">' + S.sent + '</p></div>'; }, function (err) { btn.disabled = false; fail(info, err); });
    });
  });
  $$('[data-print]').forEach(function (b) { b.addEventListener('click', function () { window.print(); }); });

  /* Nyheter */
  var newsBox = $('#news-list');
  if (newsBox) {
    sb.from('ga_news').select('title, body, author_name, created_at').eq('published', true).order('created_at', { ascending: false }).then(function (r) {
      if (r.error) return fail(newsBox, r.error);
      newsBox.innerHTML = r.data.length ? r.data.map(function (n) {
        return '<article><p class="label stone">' + esc(day(n.created_at)) + ' · ' + esc(n.author_name) + '</p><div><h2 class="title">' + esc(n.title) + '</h2><p style="white-space:pre-line">' + esc(n.body) + '</p></div></article>';
      }).join('') : '<p class="lead">' + S.noNews + '</p>';
    });
  }

  /* Inloggning med länk via mejl */
  function me() {
    return sb.auth.getSession().then(function (r) {
      var s = r.data.session;
      if (!s) return null;
      var email = s.user.email.toLowerCase();
      return sb.from('ga_users').select('*').eq('email', email).maybeSingle().then(function (q) { return q.data || { email: email, role: null }; });
    });
  }
  function logout() { return sb.auth.signOut().then(function () { location.href = R + 'logga-in/'; }); }
  $$('[data-logout]').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); logout(); }); });
  var login = $('#login');
  if (login) {
    me().then(function (u) {
      if (u && u.role) { location.href = R + (u.role === 'chef' ? 'min-zon/' : 'admin/'); return; }
      if (u) {
        login.innerHTML = '<div class="note"><p class="lead">Adressen ' + esc(u.email) + ' har ingen åtkomst än. Kontakta agenturen.</p><p style="margin-top:16px"><button class="btn line" data-out>Logga ut</button></p></div>';
        $('[data-out]', login).addEventListener('click', logout);
        return;
      }
      var f = $('form', login);
      f.hidden = false;
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var btn = $('button', f); btn.disabled = true;
        sb.auth.signInWithOtp({ email: f.elements.email.value.trim(), options: { emailRedirectTo: location.origin + location.pathname } }).then(function (r) {
          if (r.error) { btn.disabled = false; return fail($('[data-msg]', f), r.error); }
          f.innerHTML = '<div class="note" role="status"><p class="lead">Kolla mejlen. Vi har skickat en länk som loggar in dig.</p></div>';
        });
      });
    });
  }

  var TYPES = ['Event', 'Samarbete', 'Privat middag', 'Produkt', 'Innehåll'];
  var STATUS = { forfragan: 'Väntar på kocken', bokat: 'Bokat', nej: 'Kocken tackade nej' };
  var CSTATUS = ['Utkast', 'Skickat för signering', 'Signerat'];
  var opts = function (list, sel) { return list.map(function (o) { var v = o.v || o, t = o.t || o; return '<option value="' + esc(v) + '"' + (v === sel ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join(''); };
  var field = function (label, inner) { return '<label class="field label">' + label + inner + '</label>'; };
  var table = function (cls, head, rows, empty) {
    if (!rows.length) return '<p class="body2">' + empty + '</p>';
    return '<div class="scroll"><table class="t ' + cls + '"><thead><tr>' + head.map(function (h) { return '<th scope="col" class="label"' + (h[1] ? ' style="width:' + h[1] + '"' : '') + '>' + (h[0] || '<span class="sr">Åtgärd</span>') + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.join('') + '</tbody></table></div>';
  };
  var ok = function (r) { if (r.error) throw r.error; return r.data; };
  function openFile(path) {
    if (DEMO) return alert('Demoläge: här öppnas avtalets PDF.');
    sb.storage.from('ga-avtal').createSignedUrl(path, 300).then(function (r) { if (r.error) return alert('Filen gick inte att öppna.'); window.open(r.data.signedUrl, '_blank', 'noopener'); });
  }
  doc.addEventListener('click', function (e) { var b = e.target.closest('[data-file]'); if (b) openFile(b.dataset.file); });
  var fileLink = function (c, text) { return c.file_path ? '<button class="link label" data-file="' + esc(c.file_path) + '">' + esc(text) + '</button>' : '<span class="label stone">Ingen fil än</span>'; };

  /* Demoläge: utan inloggning visas admin och kockens zon med påhittade uppgifter. Inget läses från eller sparas i databasen. */
  var DEMO = false;
  function demoClient(slug) {
    var y = new Date().getFullYear() + (new Date().getMonth() > 9 ? 1 : 0), n = 0, at = '2026-12-01T09:00:00Z';
    var J = function (title, type, c, md, city, guests, status, shop, gear) { return { id: 'd' + (++n), created_at: at, title: title, type: type, chef_slug: 'name-surname-' + c, date: y + '-' + md, city: city, guests: guests, brief: 'Brief från agenturen: upplägg, tider och kontaktperson på plats.', status: status, shop: shop || '', gear: gear || '', notes: '' }; };
    var T = {
      ga_jobs: [J('Kundmiddag för [Kund]', 'Event', '02', '02-11', 'Stockholm', '40', 'forfragan'), J('Lansering för [Kund]', 'Event', '02', '03-18', 'Stockholm', '60', 'bokat', 'Piggvar, 6 kg\nSmör, 3 kg\nCitron, 20 st', 'Två induktionshällar\nKonvektionsugn'), J('Receptsamarbete med [Varumärke]', 'Samarbete', '02', '05-06', 'Göteborg', '', 'bokat'), J('Privat middag', 'Privat middag', '01', '04-24', 'Stockholm', '12', 'bokat'), J('Sommarfest för [Kund]', 'Event', '05', '06-12', 'Malmö', '120', 'forfragan'), J('Innehåll för [Varumärke]', 'Innehåll', '07', '09-03', 'Stockholm', '', 'bokat'), J('Julbord för [Kund]', 'Event', '03', '12-04', 'Stockholm', '80', 'forfragan')],
      ga_contracts: [{ id: 'c1', created_at: at, chef_slug: 'name-surname-02', title: 'Agenturavtal', file_path: 'demo', status: 'Signerat' }, { id: 'c2', created_at: at, chef_slug: 'name-surname-02', title: 'Uppdragsavtal, lansering för [Kund]', file_path: 'demo', status: 'Skickat för signering' }, { id: 'c3', created_at: at, chef_slug: 'name-surname-05', title: 'Agenturavtal', file_path: null, status: 'Utkast' }],
      ga_requests: [{ id: 'r1', created_at: '2026-12-17T10:00:00Z', name: '[Namn]', company: '[Företag]', email: 'namn@exempel.se', phone: '', period: 'Mars', city: 'Stockholm', message: 'Kundmiddag för 40 personer.', type: 'Event', chefs: ['name-surname-02', 'name-surname-05'], status: 'ny' }, { id: 'r2', created_at: '2026-12-15T10:00:00Z', name: '[Namn]', company: '', email: 'namn@exempel.se', phone: '', period: 'Maj', city: 'Göteborg', message: 'Privat middag, 50-årsdag.', type: 'Privat middag', chefs: [], status: 'ny' }],
      ga_news: [{ id: 'n1', created_at: '2026-12-16T10:00:00Z', title: '[Rubrik på branschnyhet]', body: '[Text]', author_name: 'Redaktör 1', published: true }, { id: 'n2', created_at: '2026-12-10T10:00:00Z', title: '[Rubrik på utkast]', body: '[Text]', author_name: 'Redaktör 2', published: false }],
      ga_subscribers: [{ email: 'namn@exempel.se', created_at: at }, { email: 'annan@exempel.se', created_at: at }],
      ga_users: [{ email: 'admin@exempel.se', role: 'admin', chef_slug: null, name: 'Redaktör 1', created_at: at }, { email: 'kock@exempel.se', role: 'chef', chef_slug: 'name-surname-02', name: '', created_at: at }]
    };
    if (slug) ['ga_jobs', 'ga_contracts'].forEach(function (t) { T[t] = T[t].filter(function (r) { return r.chef_slug === slug; }); });
    var DEF = { ga_jobs: { status: 'forfragan', shop: '', gear: '', notes: '' }, ga_contracts: { status: 'Utkast' } };
    var res = function (data) { return Promise.resolve({ data: data || null, error: null }); };
    var find = function (id) { return T.ga_jobs.filter(function (j) { return j.id === id; })[0] || {}; };
    return {
      from: function (t) {
        var op = 'select', val, f = [], ord, b = {
          select: function () { return b; }, insert: function (v) { op = 'insert'; val = v; return b; }, update: function (v) { op = 'update'; val = v; return b; }, delete: function () { op = 'delete'; return b; },
          eq: function (k, v) { f.push([k, v]); return b; }, order: function (c, o) { ord = [c, !o || o.ascending !== false]; return b; },
          then: function (a, z) {
            var hit = function (r) { return f.every(function (x) { return r[x[0]] === x[1]; }); }, out = null;
            if (op === 'insert') { var row = { id: 'd' + (++n), created_at: new Date().toISOString() }, d0 = DEF[t] || {}, k; for (k in d0) row[k] = d0[k]; for (k in val) row[k] = val[k]; T[t].push(row); }
            else if (op === 'update') T[t].filter(hit).forEach(function (r) { for (var k in val) r[k] = val[k]; });
            else if (op === 'delete') T[t] = T[t].filter(function (r) { return !hit(r); });
            else { out = T[t].filter(hit); if (ord) out.sort(function (p, q) { return (String(p[ord[0]]) < String(q[ord[0]]) ? -1 : 1) * (ord[1] ? 1 : -1); }); }
            return res(out).then(a, z);
          }
        };
        return b;
      },
      rpc: function (name, a) {
        var j = find(a.job);
        if (name === 'ga_answer_job') j.status = a.answer; else { j.shop = a.p_shop; j.gear = a.p_gear; j.notes = a.p_notes; }
        return res();
      },
      storage: { from: function () { return { upload: function () { return res(); }, remove: function () { return res(); }, createSignedUrl: function () { return res(); } }; } },
      auth: { signOut: function () { return Promise.resolve(); } }
    };
  }

  /* Kockens zon */
  var zone = $('#zone');
  if (zone) {
    me().then(function (user) {
      if (!user) { DEMO = true; user = { email: 'Demoläge, inget sparas', role: 'chef', chef_slug: 'name-surname-02', name: '' }; sb = demoClient(user.chef_slug); }
      if (user.role !== 'chef' || !chef(user.chef_slug)) { location.href = R + 'logga-in/'; return; }
      var c0 = chef(user.chef_slug), jobs = [], docs = [], savedAt = {};
      var load = function () {
        return Promise.all([sb.from('ga_jobs').select('*').order('date').then(ok), sb.from('ga_contracts').select('*').order('created_at').then(ok)])
          .then(function (r) { jobs = r[0]; docs = r[1]; paint(); }, function (err) { fail(zone, err); });
      };
      var paint = function () {
        var asks = jobs.filter(function (j) { return j.status !== 'bokat'; });
        var booked = jobs.filter(function (j) { return j.status === 'bokat'; });
        var open = asks.filter(function (j) { return j.status === 'forfragan'; }).length;
        zone.innerHTML =
          '<div class="top"><p class="label stone">Min zon / ' + esc(user.email) + '</p><h1 class="display-cta">' + esc(user.name || c0.name) + '</h1>' +
          '<p class="ingress">' + (open ? (open === 1 ? 'En ny förfrågan väntar' : open + ' nya förfrågningar väntar') + ' på ditt svar.' : 'Inga förfrågningar väntar på svar just nu.') + ' Du säger alltid ja eller nej till varje uppdrag.</p></div>' +
          '<section class="sec" id="forfragningar"><h2 class="headline">Förfrågningar</h2><div class="sec-in">' +
          table('', [['Datum', '14%'], ['Uppdrag', '32%'], ['Typ', '16%'], ['Ort', '14%'], ['Ditt svar', '24%']], asks.map(function (j) {
            var act = j.status === 'forfragan' ? '<div class="acts"><button class="chip label" aria-pressed="true" data-answer="bokat" data-id="' + j.id + '">Ja</button><button class="chip label" data-answer="nej" data-id="' + j.id + '">Nej</button></div>' : '<span class="label stone">Du tackade nej</span>';
            return '<tr><td>' + esc(j.date) + '</td><th scope="row">' + esc(j.title) + (j.guests ? ', ' + esc(j.guests) + ' gäster' : '') + '</th><td>' + esc(j.type) + '</td><td>' + esc(j.city) + '</td><td>' + act + '</td></tr>';
          }), 'Inga förfrågningar än.') + '</div></section>' +
          '<section class="sec" id="uppdrag"><div class="sec-head"><h2 class="headline">Bokade uppdrag</h2><p class="label stone">' + booked.length + ' bokade</p></div><div class="sec-in">' +
          (booked.length ? booked.map(function (j) {
            return '<form class="job" data-job="' + j.id + '"><div><h3 class="title">' + esc(j.title) + '</h3><div class="rows" style="margin-top:16px"><div><span class="label stone">Datum</span><span class="data">' + esc(j.date) + '</span></div><div><span class="label stone">Ort</span><span class="data">' + esc(j.city) + '</span></div><div><span class="label stone">Gäster</span><span class="data">' + esc(j.guests) + '</span></div><div><span class="label stone">Typ</span><span class="data">' + esc(j.type) + '</span></div></div><p class="body2" style="margin-top:24px;white-space:pre-line">' + esc(j.brief) + '</p></div>' +
              '<div class="g3">' + field('Inköpslista', '<textarea name="shop" rows="9">' + esc(j.shop) + '</textarea>') + field('Utrustning som krävs', '<textarea name="gear" rows="9">' + esc(j.gear) + '</textarea>') + field('Övriga kommentarer', '<textarea name="notes" rows="9">' + esc(j.notes) + '</textarea>') +
              '<div class="form-end" style="grid-column:1/-1"><p class="caption" role="status">' + (savedAt[j.id] ? 'Sparat ' + savedAt[j.id] + '.' : 'Agenturen ser det du skriver så fort du sparar.') + '</p><button class="btn">Spara</button></div></div></form>';
          }).join('') : '<p class="body2">Inga bokade uppdrag än.</p>') + '</div></section>' +
          '<section class="sec" id="avtal"><h2 class="headline">Avtal</h2><div class="sec-in">' +
          table('', [['Dokument', '44%'], ['Upplagt', '18%'], ['Status', '22%'], ['', '16%']], docs.map(function (c) {
            return '<tr><th scope="row">' + esc(c.title) + '</th><td>' + esc(day(c.created_at)) + '</td><td class="label">' + esc(c.status === 'Skickat för signering' ? 'Väntar på din signatur' : c.status) + '</td><td>' + fileLink(c, 'Öppna PDF') + '</td></tr>';
          }), 'Inga avtal upplagda än.') + '<p class="caption" style="margin-top:24px">Signering sker via Adobe Acrobat Sign. Du får länken i ett eget mejl.</p></div></section>';
      };
      zone.addEventListener('click', function (e) {
        var b = e.target.closest('[data-answer]');
        if (!b) return;
        b.disabled = true;
        sb.rpc('ga_answer_job', { job: b.dataset.id, answer: b.dataset.answer }).then(ok).then(load, function (err) { fail(zone, err); });
      });
      zone.addEventListener('submit', function (e) {
        e.preventDefault();
        var f = e.target, v = f.elements;
        sb.rpc('ga_save_job', { job: f.dataset.job, p_shop: v.shop.value, p_gear: v.gear.value, p_notes: v.notes.value }).then(ok).then(function () {
          savedAt[f.dataset.job] = new Date().toLocaleTimeString('sv-SE', { hour: '2-digit', minute: '2-digit' });
          return load();
        }, function (err) { fail($('[role="status"]', f), err); });
      });
      load();
    });
  }

  /* Admin */
  var admin = $('#admin');
  if (admin) {
    me().then(function (user) {
      if (!user) { DEMO = true; user = { email: 'admin@exempel.se', role: 'admin', name: 'Demoläge, inget sparas' }; sb = demoClient(); }
      if (user.role !== 'admin') { location.href = R + 'logga-in/'; return; }
      var year = new Date().getFullYear() + (new Date().getMonth() > 9 ? 1 : 0), MON = ['Jan', 'Feb', 'Mar', 'Apr', 'Maj', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dec'];
      var d = { requests: [], jobs: [], contracts: [], news: [], subscribers: [], users: [] };
      var who = user.name || user.email;
      var chefOpts = function (sel) { return opts(G.chefs.map(function (c) { return { v: c.slug, t: c.name + ' (' + c.nr + ')' }; }), sel); };
      var load = function () {
        var q = function (t, col, asc) { return sb.from(t).select('*').order(col, { ascending: !!asc }).then(ok); };
        return Promise.all([q('ga_requests', 'created_at'), q('ga_jobs', 'date', 1), q('ga_contracts', 'created_at'), q('ga_news', 'created_at'), q('ga_subscribers', 'created_at'), q('ga_users', 'created_at', 1)])
          .then(function (r) { d = { requests: r[0], jobs: r[1], contracts: r[2], news: r[3], subscribers: r[4], users: r[5] }; paint(); }, function (err) { fail(admin, err); });
      };
      var paint = function () {
        var stat = function (l, n) { return '<div class="stat"><span class="label stone">' + l + '</span><b>' + n + '</b></div>'; };
        var wheel = G.chefs.map(function (c) {
          var jobs = d.jobs.filter(function (j) { return j.chef_slug === c.slug && j.date.slice(0, 4) == year && j.status !== 'nej'; });
          if (!jobs.length) return '';
          return '<tr><th scope="row">' + esc(c.name) + ' (' + c.nr + ')</th>' + MON.map(function (m, i) {
            var hit = jobs.filter(function (j) { return +j.date.slice(5, 7) === i + 1; });
            var b = hit.some(function (j) { return j.status === 'bokat'; });
            return '<td>' + (hit.length ? '<i class="' + (b ? 'b' : 'f') + '" title="' + esc(hit.map(function (j) { return j.title; }).join(', ')) + '"></i>' : '') + '</td>';
          }).join('') + '</tr>';
        }).filter(Boolean);
        var end = function (note, btn) { return '<div class="form-end"><p class="caption" role="status">' + note + '</p><button class="btn">' + btn + '</button></div>'; };
        admin.innerHTML =
          '<div class="top"><p class="label stone">Admin / Inloggad som ' + esc(who) + '</p><h1 class="display-cta">Översikt</h1></div>' +
          '<div class="g4 stats" style="margin-top:48px">' + stat('Nya förfrågningar', d.requests.filter(function (r) { return r.status === 'ny'; }).length) + stat('Väntar på kock', d.jobs.filter(function (j) { return j.status === 'forfragan'; }).length) + stat('Bokade uppdrag', d.jobs.filter(function (j) { return j.status === 'bokat'; }).length) + stat('Avtal att signera', d.contracts.filter(function (c) { return c.status === 'Skickat för signering'; }).length) + '</div>' +
          '<section class="sec" id="arshjul"><div class="sec-head"><h2 class="headline">Årshjul ' + year + '</h2><div class="legend label stone"><button class="link label" data-year="-1">Föregående år</button><button class="link label" data-year="1">Nästa år</button><span><i class="b"></i>Bokat</span><span><i class="f"></i>Förfrågan</span></div></div><div class="sec-in">' +
          table('wheel', [['Kock', '16%']].concat(MON.map(function (m) { return [m, '7%']; })), wheel, 'Inga uppdrag ' + year + '.') + '</div></section>' +

          '<section class="sec" id="forfragningar"><h2 class="headline">Från sajten</h2><div class="sec-in">' +
          table('', [['Datum', '11%'], ['Avsändare', '23%'], ['Typ', '14%'], ['Kockar', '22%'], ['Meddelande', '18%'], ['', '12%']], d.requests.filter(function (r) { return r.status !== 'arkiverad'; }).map(function (r) {
            return '<tr><td>' + esc(day(r.created_at)) + '</td><th scope="row">' + esc(r.name) + (r.company ? ', ' + esc(r.company) : '') + '<br><span class="caption">' + esc(r.email) + ' ' + esc(r.phone) + '</span></th><td>' + esc(r.type) + '</td><td>' + (r.chefs.map(chefName).map(esc).join(', ') || 'Ingen vald') + '</td><td class="caption">' + esc(r.message) + (r.period || r.city ? ' (' + esc([r.period, r.city].filter(Boolean).join(', ')) + ')' : '') + '</td><td><div class="acts"><button class="link label" data-act="archive" data-id="' + r.id + '">Arkivera</button></div></td></tr>';
          }), 'Inga förfrågningar från sajten än.') + '</div></section>' +

          '<section class="sec" id="uppdrag"><h2 class="headline">Uppdrag</h2><div class="sec-in">' +
          table('', [['Uppdrag', '30%'], ['Typ', '13%'], ['Kock', '19%'], ['Datum', '12%'], ['Status', '16%'], ['', '10%']], d.jobs.map(function (j) {
            var filled = [j.shop && 'inköpslista', j.gear && 'utrustning', j.notes && 'kommentar'].filter(Boolean);
            return '<tr><th scope="row">' + esc(j.title) + (filled.length ? '<details class="caption"><summary>Kocken har fyllt i: ' + filled.join(', ') + '</summary><p style="white-space:pre-line">' + esc([j.shop && 'Inköpslista:\n' + j.shop, j.gear && 'Utrustning:\n' + j.gear, j.notes && 'Kommentar:\n' + j.notes].filter(Boolean).join('\n\n')) + '</p></details>' : '') + '</th><td>' + esc(j.type) + '</td><td>' + esc(chefName(j.chef_slug)) + '</td><td>' + esc(j.date) + '</td><td class="label">' + STATUS[j.status] + '</td><td><div class="acts"><button class="link label" data-act="del-job" data-id="' + j.id + '">Ta bort</button></div></td></tr>';
          }), 'Inga uppdrag än.') +
          '<details class="add"><summary class="btn">Lägg upp uppdrag</summary><form class="form" data-add="job"><div class="g3">' + field('Uppdrag', '<input name="title" required>') + field('Typ', '<select name="type">' + opts(TYPES) + '</select>') + field('Kock', '<select name="chef">' + chefOpts() + '</select>') + field('Datum', '<input name="date" type="date" required>') + field('Ort', '<input name="city">') + field('Antal gäster', '<input name="guests" inputmode="numeric">') + '</div>' + field('Brief till kocken', '<textarea name="brief" rows="4"></textarea>') + end('Kocken får uppdraget som en förfrågan i sin zon och svarar ja eller nej.', 'Skicka till kocken') + '</form></details></div></section>' +

          '<section class="sec" id="avtal"><h2 class="headline">Avtal</h2><div class="sec-in">' +
          table('', [['Kock', '22%'], ['Dokument', '26%'], ['Upplagt', '12%'], ['Status', '22%'], ['', '18%']], d.contracts.map(function (c) {
            return '<tr><th scope="row">' + esc(chefName(c.chef_slug)) + '</th><td>' + esc(c.title) + '</td><td>' + esc(day(c.created_at)) + '</td><td><select aria-label="Status" data-cstatus="' + c.id + '">' + opts(CSTATUS, c.status) + '</select></td><td><div class="acts">' + fileLink(c, 'Öppna') + '<button class="link label" data-act="del-contract" data-id="' + c.id + '">Ta bort</button></div></td></tr>';
          }), 'Inga avtal än.') +
          '<details class="add"><summary class="btn">Lägg upp avtal</summary><form class="form" data-add="contract"><div class="g3">' + field('Kock', '<select name="chef">' + chefOpts() + '</select>') + field('Dokument', '<input name="title" required>') + field('PDF', '<input name="file" type="file" accept="application/pdf">') + '</div>' + end('Avtalet syns i kockens zon. Signering sker i Adobe Acrobat Sign, utanför systemet.', 'Lägg upp') + '</form></details></div></section>' +

          '<section class="sec" id="nyheter"><h2 class="headline">Nyheter</h2><div class="sec-in">' +
          table('', [['Rubrik', '44%'], ['Skribent', '18%'], ['Datum', '12%'], ['Status', '12%'], ['', '14%']], d.news.map(function (n) {
            return '<tr><th scope="row">' + esc(n.title) + '</th><td>' + esc(n.author_name) + '</td><td>' + esc(day(n.created_at)) + '</td><td class="label">' + (n.published ? 'Publicerad' : 'Utkast') + '</td><td><div class="acts"><button class="link label" data-act="toggle-news" data-id="' + n.id + '">' + (n.published ? 'Avpublicera' : 'Publicera') + '</button><button class="link label" data-act="del-news" data-id="' + n.id + '">Ta bort</button></div></td></tr>';
          }), 'Inga nyheter än.') +
          '<details class="add"><summary class="btn">Skriv nyhet</summary><form class="form" data-add="news">' + field('Rubrik', '<input name="title" required>') + field('Text', '<textarea name="body" rows="6" required></textarea>') + '<label class="check"><input type="checkbox" name="pub" checked>Publicera direkt</label>' + end('Skribent: ' + esc(who) + '. Publicerade nyheter visas under Nyheter på sajten.', 'Spara nyhet') + '</form></details></div></section>' +

          '<section class="sec" id="nyhetsbrev"><div class="sec-head"><h2 class="headline">Nyhetsbrev</h2><p class="label stone">' + d.subscribers.length + ' prenumeranter</p></div><div class="sec-in">' +
          table('', [['E-post', '70%'], ['Anmäld', '30%']], d.subscribers.map(function (s) { return '<tr><th scope="row">' + esc(s.email) + '</th><td>' + esc(day(s.created_at)) + '</td></tr>'; }), 'Inga prenumeranter än.') + '</div></section>' +

          '<section class="sec" id="anvandare"><h2 class="headline">Användare</h2><div class="sec-in">' +
          table('', [['E-post', '34%'], ['Namn', '24%'], ['Roll', '14%'], ['Kock', '18%'], ['', '10%']], d.users.map(function (u) {
            return '<tr><th scope="row">' + esc(u.email) + '</th><td>' + esc(u.name) + '</td><td class="label">' + (u.role === 'admin' ? 'Admin' : 'Kock') + '</td><td>' + (u.chef_slug ? esc(chefName(u.chef_slug)) : '') + '</td><td><div class="acts">' + (u.email === user.email ? '<span class="label stone">Du</span>' : '<button class="link label" data-act="del-user" data-id="' + esc(u.email) + '">Ta bort</button>') + '</div></td></tr>';
          }), 'Inga användare än.') +
          '<details class="add"><summary class="btn">Lägg till användare</summary><form class="form" data-add="user"><div class="g4">' + field('E-post', '<input name="email" type="email" required>') + field('Namn', '<input name="name">') + field('Roll', '<select name="role"><option value="chef">Kock</option><option value="admin">Admin</option></select>') + field('Kock (om rollen är kock)', '<select name="chef">' + chefOpts() + '</select>') + '</div>' + end('Personen loggar in med en länk som mejlas till adressen. Inget lösenord behövs.', 'Lägg till') + '</form></details></div></section>';
      };
      var run = function (p, el) { return p.then(ok).then(load, function (err) { console.error(err); alert('Det gick inte att spara. Försök igen.'); if (el) el.disabled = false; }); };
      admin.addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (!b) return;
        var x = b.dataset, id = x.id;
        if (x.year) { year += +x.year; return paint(); }
        if (!x.act) return;
        if (x.act.indexOf('del-') === 0 && !confirm('Ta bort? Det går inte att ångra.')) return;
        b.disabled = true;
        if (x.act === 'archive') run(sb.from('ga_requests').update({ status: 'arkiverad' }).eq('id', id), b);
        if (x.act === 'del-job') run(sb.from('ga_jobs').delete().eq('id', id), b);
        if (x.act === 'del-news') run(sb.from('ga_news').delete().eq('id', id), b);
        if (x.act === 'del-user') run(sb.from('ga_users').delete().eq('email', id), b);
        if (x.act === 'toggle-news') { var n = d.news.filter(function (n) { return n.id === id; })[0]; run(sb.from('ga_news').update({ published: !n.published }).eq('id', id), b); }
        if (x.act === 'del-contract') {
          var c = d.contracts.filter(function (c) { return c.id === id; })[0];
          run((c.file_path ? sb.storage.from('ga-avtal').remove([c.file_path]) : Promise.resolve({})).then(function () { return sb.from('ga_contracts').delete().eq('id', id); }), b);
        }
      });
      admin.addEventListener('change', function (e) {
        var s = e.target.closest('[data-cstatus]');
        if (s) run(sb.from('ga_contracts').update({ status: s.value }).eq('id', s.dataset.cstatus));
      });
      admin.addEventListener('submit', function (e) {
        e.preventDefault();
        var f = e.target, v = f.elements, btn = $('button', f), kind = f.dataset.add;
        btn.disabled = true;
        if (kind === 'job') run(sb.from('ga_jobs').insert({ title: v.title.value, type: v.type.value, chef_slug: v.chef.value, date: v.date.value, city: v.city.value, guests: v.guests.value, brief: v.brief.value }), btn);
        if (kind === 'news') run(sb.from('ga_news').insert({ title: v.title.value, body: v.body.value, author_name: who, published: v.pub.checked }), btn);
        if (kind === 'user') run(sb.from('ga_users').insert({ email: v.email.value.trim().toLowerCase(), name: v.name.value, role: v.role.value, chef_slug: v.role.value === 'chef' ? v.chef.value : null }), btn);
        if (kind === 'contract') {
          var file = v.file.files[0], path = file ? v.chef.value + '/' + uid() + '.pdf' : null;
          var up = file ? sb.storage.from('ga-avtal').upload(path, file, { contentType: 'application/pdf' }) : Promise.resolve({});
          run(up.then(function (r) { if (r.error) throw r.error; return sb.from('ga_contracts').insert({ chef_slug: v.chef.value, title: v.title.value, file_path: path }); }), btn);
        }
      });
      load();
    });
  }

  paintSl();
})();
