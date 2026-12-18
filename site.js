/* Gastronomy Agency. Låtsasdata i webbläsarens localStorage tills databasen finns. */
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
  var today = function () { return new Date().toISOString().slice(0, 10); };
  var uid = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); };
  var chef = function (slug) { return G.chefs.filter(function (c) { return c.slug === slug; })[0]; };
  var chefName = function (slug) { var c = chef(slug); return c ? c.name + ' (' + c.nr + ')' : slug; };

  /* Databas */
  function db() {
    var d = ls.get('ga-db');
    if (!d || d.v !== G.seed.v) { d = JSON.parse(JSON.stringify(G.seed)); ls.set('ga-db', d); }
    return d;
  }
  function save(d) { ls.set('ga-db', d); }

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

  /* Formulär */
  function subscribe(email) {
    var d = db();
    if (!d.subscribers.some(function (s) { return s.email === email; })) d.subscribers.push({ email: email, date: today() });
    save(d);
  }
  $$('form[data-form="newsletter"]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      subscribe(f.elements.email.value.trim());
      f.innerHTML = '<p class="lead" role="status">' + S.subscribed + '</p>';
    });
  });
  $$('form[data-form="request"]').forEach(function (f) {
    var one = new URLSearchParams(location.search).get(L === 'en' ? 'chef' : 'kock');
    var attached = function () { var a = sl(); if (one && chef(one) && a.indexOf(one) < 0) a.unshift(one); return a; };
    var info = $('[data-attached]', f);
    var paint = function () {
      var a = attached();
      if (info) info.textContent = a.length ? S.attached + ' ' + a.map(function (s) { return chef(s).name + ' (' + chef(s).nr + ')'; }).join(', ') : S.noAttached;
    };
    paint();
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = f.elements, d = db();
      d.requests.unshift({ id: uid(), date: today(), name: v.name.value, company: v.company.value, email: v.email.value, phone: v.phone.value, when: v.when.value, city: v.city.value, msg: v.msg.value, type: v.type.value, chefs: attached(), status: 'ny' });
      save(d);
      if (v.news.checked) subscribe(v.email.value.trim());
      f.innerHTML = '<div class="note" role="status"><p class="lead">' + S.sent + '</p></div>';
    });
  });
  $$('[data-print]').forEach(function (b) { b.addEventListener('click', function () { window.print(); }); });

  /* Nyheter */
  var newsBox = $('#news-list');
  if (newsBox) {
    var posts = db().news.filter(function (n) { return n.status === 'publicerad'; }).sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    newsBox.innerHTML = posts.length ? posts.map(function (n) {
      return '<article><p class="label stone">' + esc(n.date) + ' · ' + esc(n.author) + '</p><div><h2 class="title">' + esc(n.title) + '</h2><p>' + esc(n.body) + '</p></div></article>';
    }).join('') : '<p class="lead">' + S.noNews + '</p>';
  }

  /* Inloggning, demoläge */
  var user = ls.get('ga-user');
  $$('[data-logout]').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); localStorage.removeItem('ga-user'); location.href = R + 'logga-in/'; }); });
  var login = $('#login');
  if (login) {
    login.addEventListener('click', function (e) {
      var b = e.target.closest('[data-as]');
      if (!b) return;
      ls.set('ga-user', { role: b.dataset.as, id: b.dataset.id });
      location.href = R + (b.dataset.as === 'chef' ? 'min-zon/' : 'admin/');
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

  /* Kockens zon */
  var zone = $('#zone');
  if (zone) {
    if (!user || user.role !== 'chef' || !chef(user.id)) { location.href = R + 'logga-in/'; return; }
    var me = chef(user.id);
    var paintZone = function () {
      var d = db();
      var mine = d.jobs.filter(function (j) { return j.chef === me.slug; });
      var asks = mine.filter(function (j) { return j.status !== 'bokat'; });
      var booked = mine.filter(function (j) { return j.status === 'bokat'; });
      var open = asks.filter(function (j) { return j.status === 'forfragan'; }).length;
      var docs = d.contracts.filter(function (c) { return c.chef === me.slug; });
      zone.innerHTML =
        '<div class="top"><p class="label stone">Min zon / Inloggad kock (' + me.nr + ')</p><h1 class="display-cta">' + esc(me.name) + '</h1>' +
        '<p class="ingress">' + (open ? (open === 1 ? 'En ny förfrågan väntar' : open + ' nya förfrågningar väntar') + ' på ditt svar.' : 'Inga förfrågningar väntar på svar just nu.') + ' Du säger alltid ja eller nej till varje uppdrag.</p></div>' +
        '<section class="sec" id="forfragningar"><h2 class="headline">Förfrågningar</h2><div class="sec-in">' +
        table('', [['Datum', '14%'], ['Uppdrag', '32%'], ['Typ', '16%'], ['Ort', '14%'], ['Ditt svar', '24%']], asks.map(function (j) {
          var act = j.status === 'forfragan' ? '<div class="acts"><button class="chip label" aria-pressed="true" data-answer="bokat" data-id="' + j.id + '">Ja</button><button class="chip label" data-answer="nej" data-id="' + j.id + '">Nej</button></div>' : '<span class="label stone">Du tackade nej</span>';
          return '<tr><td>' + esc(j.date) + '</td><th scope="row">' + esc(j.title) + (j.guests ? ', ' + esc(j.guests) + ' gäster' : '') + '</th><td>' + esc(j.type) + '</td><td>' + esc(j.city) + '</td><td>' + act + '</td></tr>';
        }), 'Inga förfrågningar än.') + '</div></section>' +
        '<section class="sec" id="uppdrag"><div class="sec-head"><h2 class="headline">Bokade uppdrag</h2><p class="label stone">' + booked.length + ' bokade</p></div><div class="sec-in">' +
        (booked.length ? booked.map(function (j) {
          return '<form class="job" data-job="' + j.id + '"><div><h3 class="title">' + esc(j.title) + '</h3><div class="rows" style="margin-top:16px"><div><span class="label stone">Datum</span><span class="data">' + esc(j.date) + '</span></div><div><span class="label stone">Ort</span><span class="data">' + esc(j.city) + '</span></div><div><span class="label stone">Gäster</span><span class="data">' + esc(j.guests || '[Antal]') + '</span></div><div><span class="label stone">Typ</span><span class="data">' + esc(j.type) + '</span></div></div><p class="body2" style="margin-top:24px">' + esc(j.brief || '[Brief från agenturen]') + '</p></div>' +
            '<div class="g3">' + field('Inköpslista', '<textarea name="shop" rows="9">' + esc(j.shop) + '</textarea>') + field('Utrustning som krävs', '<textarea name="gear" rows="9">' + esc(j.gear) + '</textarea>') + field('Övriga kommentarer', '<textarea name="notes" rows="9">' + esc(j.notes) + '</textarea>') +
            '<div class="form-end" style="grid-column:1/-1"><p class="caption" role="status">Agenturen ser det du skriver så fort du sparar.</p><button class="btn">Spara</button></div></div></form>';
        }).join('') : '<p class="body2">Inga bokade uppdrag än.</p>') + '</div></section>' +
        '<section class="sec" id="avtal"><h2 class="headline">Avtal</h2><div class="sec-in">' +
        table('', [['Dokument', '44%'], ['Upplagt', '18%'], ['Status', '22%'], ['', '16%']], docs.map(function (c) {
          return '<tr><th scope="row">' + esc(c.title) + '</th><td>' + esc(c.date) + '</td><td class="label">' + esc(c.status === 'Skickat för signering' ? 'Väntar på din signatur' : c.status) + '</td><td class="label">' + (c.url ? '<a class="link" href="' + esc(c.url) + '" target="_blank" rel="noopener">Öppna PDF</a>' : '<span class="stone">Ingen fil än</span>') + '</td></tr>';
        }), 'Inga avtal upplagda än.') + '<p class="caption" style="margin-top:24px">Signering sker via Adobe Acrobat Sign. Du får länken i ett eget mejl.</p></div></section>';
    };
    zone.addEventListener('click', function (e) {
      var b = e.target.closest('[data-answer]');
      if (!b) return;
      var d = db();
      d.jobs.forEach(function (j) { if (j.id === b.dataset.id) j.status = b.dataset.answer; });
      save(d); paintZone();
    });
    zone.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = e.target, d = db();
      d.jobs.forEach(function (j) { if (j.id === f.dataset.job) { j.shop = f.elements.shop.value; j.gear = f.elements.gear.value; j.notes = f.elements.notes.value; } });
      save(d);
      $('[role="status"]', f).textContent = 'Sparat ' + new Date().toLocaleTimeString('sv-SE', { hour: '2-digit', minute: '2-digit' }) + '.';
    });
    paintZone();
  }

  /* Admin */
  var admin = $('#admin');
  if (admin) {
    if (!user || user.role !== 'admin') { location.href = R + 'logga-in/'; return; }
    var year = 2027, MON = ['Jan', 'Feb', 'Mar', 'Apr', 'Maj', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dec'];
    var chefOpts = function (sel) { return opts(G.chefs.map(function (c) { return { v: c.slug, t: c.name + ' (' + c.nr + ')' }; }), sel); };
    var paintAdmin = function () {
      var d = db();
      var nNew = d.requests.filter(function (r) { return r.status === 'ny'; }).length;
      var stat = function (l, n) { return '<div class="stat"><span class="label stone">' + l + '</span><b>' + n + '</b></div>'; };
      var wheel = G.chefs.map(function (c) {
        var jobs = d.jobs.filter(function (j) { return j.chef === c.slug && j.date.slice(0, 4) == year && j.status !== 'nej'; });
        if (!jobs.length) return '';
        return '<tr><th scope="row">' + esc(c.name) + ' (' + c.nr + ')</th>' + MON.map(function (m, i) {
          var hit = jobs.filter(function (j) { return +j.date.slice(5, 7) === i + 1; });
          var b = hit.some(function (j) { return j.status === 'bokat'; });
          return '<td>' + (hit.length ? '<i class="' + (b ? 'b' : 'f') + '" title="' + esc(hit.map(function (j) { return j.title; }).join(', ')) + '"></i>' : '') + '</td>';
        }).join('') + '</tr>';
      }).filter(Boolean);
      admin.innerHTML =
        '<div class="top"><p class="label stone">Admin / Inloggad som ' + esc(user.id) + '</p><h1 class="display-cta">Översikt</h1></div>' +
        '<div class="g4 stats" style="margin-top:48px">' + stat('Nya förfrågningar', nNew) + stat('Väntar på kock', d.jobs.filter(function (j) { return j.status === 'forfragan'; }).length) + stat('Bokade uppdrag', d.jobs.filter(function (j) { return j.status === 'bokat'; }).length) + stat('Avtal att signera', d.contracts.filter(function (c) { return c.status === 'Skickat för signering'; }).length) + '</div>' +
        '<section class="sec" id="arshjul"><div class="sec-head"><h2 class="headline">Årshjul ' + year + '</h2><div class="legend label stone"><button class="link label" data-year="-1">Föregående år</button><button class="link label" data-year="1">Nästa år</button><span><i class="b"></i>Bokat</span><span><i class="f"></i>Förfrågan</span></div></div><div class="sec-in">' +
        table('wheel', [['Kock', '16%']].concat(MON.map(function (m) { return [m, '7%']; })), wheel, 'Inga uppdrag ' + year + '.') + '</div></section>' +

        '<section class="sec" id="forfragningar"><h2 class="headline">Från sajten</h2><div class="sec-in">' +
        table('', [['Datum', '11%'], ['Avsändare', '23%'], ['Typ', '14%'], ['Kockar', '22%'], ['Meddelande', '18%'], ['', '12%']], d.requests.filter(function (r) { return r.status !== 'arkiverad'; }).map(function (r) {
          return '<tr><td>' + esc(r.date) + '</td><th scope="row">' + esc(r.name) + (r.company ? ', ' + esc(r.company) : '') + '<br><span class="caption">' + esc(r.email) + ' ' + esc(r.phone) + '</span></th><td>' + esc(r.type) + '</td><td>' + (r.chefs.map(chefName).map(esc).join(', ') || 'Ingen vald') + '</td><td class="caption">' + esc(r.msg) + (r.when ? ' (' + esc(r.when) + ', ' + esc(r.city) + ')' : '') + '</td><td><div class="acts"><button class="link label" data-archive="' + r.id + '">Arkivera</button></div></td></tr>';
        }), 'Inga förfrågningar från sajten än.') + '</div></section>' +

        '<section class="sec" id="uppdrag"><h2 class="headline">Uppdrag</h2><div class="sec-in">' +
        table('', [['Uppdrag', '30%'], ['Typ', '13%'], ['Kock', '19%'], ['Datum', '12%'], ['Status', '16%'], ['', '10%']], d.jobs.slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; }).map(function (j) {
          return '<tr><th scope="row">' + esc(j.title) + (j.shop || j.gear || j.notes ? '<br><span class="caption">Kocken har fyllt i: ' + [j.shop && 'inköpslista', j.gear && 'utrustning', j.notes && 'kommentar'].filter(Boolean).join(', ') + '</span>' : '') + '</th><td>' + esc(j.type) + '</td><td>' + esc(chefName(j.chef)) + '</td><td>' + esc(j.date) + '</td><td class="label">' + STATUS[j.status] + '</td><td><div class="acts"><button class="link label" data-del-job="' + j.id + '">Ta bort</button></div></td></tr>';
        }), 'Inga uppdrag än.') +
        '<details class="add"><summary class="btn">Lägg upp uppdrag</summary><form class="form" data-add="job"><div class="g3">' + field('Uppdrag', '<input name="title" required>') + field('Typ', '<select name="type">' + opts(TYPES) + '</select>') + field('Kock', '<select name="chef">' + chefOpts() + '</select>') + field('Datum', '<input name="date" type="date" required>') + field('Ort', '<input name="city">') + field('Antal gäster', '<input name="guests" inputmode="numeric">') + '</div>' + field('Brief till kocken', '<textarea name="brief" rows="4"></textarea>') + '<div class="form-end"><p class="caption">Kocken får uppdraget som en förfrågan i sin zon och svarar ja eller nej.</p><button class="btn">Skicka till kocken</button></div></form></details></div></section>' +

        '<section class="sec" id="avtal"><h2 class="headline">Avtal</h2><div class="sec-in">' +
        table('', [['Kock', '24%'], ['Dokument', '30%'], ['Upplagt', '12%'], ['Status', '24%'], ['', '10%']], d.contracts.map(function (c) {
          return '<tr><th scope="row">' + esc(chefName(c.chef)) + '</th><td>' + (c.url ? '<a class="link" href="' + esc(c.url) + '" target="_blank" rel="noopener">' + esc(c.title) + '</a>' : esc(c.title)) + '</td><td>' + esc(c.date) + '</td><td><select aria-label="Status" data-cstatus="' + c.id + '">' + opts(CSTATUS, c.status) + '</select></td><td><div class="acts"><button class="link label" data-del-contract="' + c.id + '">Ta bort</button></div></td></tr>';
        }), 'Inga avtal än.') +
        '<details class="add"><summary class="btn">Lägg upp avtal</summary><form class="form" data-add="contract"><div class="g3">' + field('Kock', '<select name="chef">' + chefOpts() + '</select>') + field('Dokument', '<input name="title" required>') + field('Länk till PDF', '<input name="url" type="url" placeholder="https://">') + '</div><div class="form-end"><p class="caption">Avtalet syns i kockens zon. Signering sker i Adobe Acrobat Sign, utanför systemet.</p><button class="btn">Lägg upp</button></div></form></details></div></section>' +

        '<section class="sec" id="nyheter"><h2 class="headline">Nyheter</h2><div class="sec-in">' +
        table('', [['Rubrik', '44%'], ['Skribent', '18%'], ['Datum', '12%'], ['Status', '12%'], ['', '14%']], d.news.map(function (n) {
          return '<tr><th scope="row">' + esc(n.title) + '</th><td>' + esc(n.author) + '</td><td>' + esc(n.date) + '</td><td class="label">' + esc(n.status) + '</td><td><div class="acts"><button class="link label" data-toggle-news="' + n.id + '">' + (n.status === 'publicerad' ? 'Avpublicera' : 'Publicera') + '</button><button class="link label" data-del-news="' + n.id + '">Ta bort</button></div></td></tr>';
        }), 'Inga nyheter än.') +
        '<details class="add"><summary class="btn">Skriv nyhet</summary><form class="form" data-add="news">' + field('Rubrik', '<input name="title" required>') + field('Text', '<textarea name="body" rows="6" required></textarea>') + '<label class="check"><input type="checkbox" name="pub" checked>Publicera direkt</label><div class="form-end"><p class="caption">Skribent: ' + esc(user.id) + '. Publicerade nyheter visas under Nyheter på sajten.</p><button class="btn">Spara nyhet</button></div></form></details></div></section>' +

        '<section class="sec" id="nyhetsbrev"><div class="sec-head"><h2 class="headline">Nyhetsbrev</h2><p class="label stone">' + d.subscribers.length + ' prenumeranter</p></div><div class="sec-in">' +
        table('', [['E-post', '70%'], ['Anmäld', '30%']], d.subscribers.map(function (s) { return '<tr><th scope="row">' + esc(s.email) + '</th><td>' + esc(s.date) + '</td></tr>'; }), 'Inga prenumeranter än.') + '</div></section>';
    };
    var keep = function () { return $$('details.add', admin).map(function (x) { return x.open; }); };
    admin.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      var d = db(), x = b.dataset, hit = true;
      if (x.year) year += +x.year;
      else if (x.archive) d.requests.forEach(function (r) { if (r.id === x.archive) r.status = 'arkiverad'; });
      else if (x.delJob) d.jobs = d.jobs.filter(function (j) { return j.id !== x.delJob; });
      else if (x.delContract) d.contracts = d.contracts.filter(function (c) { return c.id !== x.delContract; });
      else if (x.delNews) d.news = d.news.filter(function (n) { return n.id !== x.delNews; });
      else if (x.toggleNews) d.news.forEach(function (n) { if (n.id === x.toggleNews) n.status = n.status === 'publicerad' ? 'utkast' : 'publicerad'; });
      else hit = false;
      if (hit) { save(d); paintAdmin(); }
    });
    admin.addEventListener('change', function (e) {
      var s = e.target.closest('[data-cstatus]');
      if (!s) return;
      var d = db();
      d.contracts.forEach(function (c) { if (c.id === s.dataset.cstatus) c.status = s.value; });
      save(d); paintAdmin();
    });
    admin.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = e.target, v = f.elements, d = db();
      if (f.dataset.add === 'job') d.jobs.push({ id: uid(), title: v.title.value, type: v.type.value, chef: v.chef.value, date: v.date.value, city: v.city.value, guests: v.guests.value, brief: v.brief.value, status: 'forfragan', shop: '', gear: '', notes: '' });
      if (f.dataset.add === 'contract') d.contracts.push({ id: uid(), chef: v.chef.value, title: v.title.value, url: v.url.value, date: today(), status: 'Utkast' });
      if (f.dataset.add === 'news') d.news.unshift({ id: uid(), title: v.title.value, body: v.body.value, author: user.id, date: today(), status: v.pub.checked ? 'publicerad' : 'utkast' });
      save(d); paintAdmin();
    });
    paintAdmin();
  }

  paintSl();
})();
