/* Suorni Radio: ohjaamon Asiakkaat-välilehti (CRM + sähköpostibotti). Kutsutaan radio-admin.js:stä: window.suorniCrm(el, url, nonce) */
(function () {
	'use strict';
	var ST = { uusi: '🆕 Uusi', luonnos: '📝 Luonnos', 'lähetetty': '📤 Lähetetty', vastasi: '💬 Vastasi', kiinnostunut: '🔥 Kiinnostunut', markukselle: '🙋 Markukselle', asiakas: '✅ Asiakas', ei_kiinnosta: '👋 Ei kiinnosta', ei_vastausta: '🔇 Ei vastausta', kielto: '⛔ Kielsi viestit', virhe: '⚠️ Osoite ei toimi', tauko: '⏸️ Tauko' };
	var IN = 'width:100%;margin:3px 0 8px;padding:8px;border-radius:8px;border:1px solid #363d4a;background:#1b1f27;color:#eef0f4;font:inherit;font-size:15px';
	function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
	function d8(t) { if (!+t) { return ''; } var d = new Date(t * 1000); return d.getDate() + '.' + (d.getMonth() + 1) + '. ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }

	window.suorniCrm = function (root, url, nonce) {
		if (root.getAttribute('data-crm-on')) { return; }
		root.setAttribute('data-crm-on', '1');
		var D = null, filt = '';
		function ep(p, qs) { var i = url.indexOf('?'); var u = i < 0 ? url + p : url.slice(0, i) + url.slice(i).replace(/(rest_route=[^&]*)/, '$1' + p); return qs ? u + (u.indexOf('?') < 0 ? '?' : '&') + qs : u; }
		function api(m, u, b) {
			var o = { method: m, credentials: 'same-origin', cache: 'no-store', headers: { 'X-WP-Nonce': nonce } };
			if (b !== undefined) { o.headers['Content-Type'] = 'application/json'; o.body = JSON.stringify(b); }
			return fetch(u, o).then(function (r) { return r.json().then(function (j) { if (!r.ok) { throw new Error(j.message || 'Virhe'); } return j; }); });
		}
		function act(a, extra, btn) {
			var body = extra || {}; body.act = a;
			var old = btn ? btn.textContent : '';
			if (btn) { btn.disabled = true; btn.textContent = '⏳ ' + old; }
			return api('POST', ep('/act'), body).then(function (r) { if (r.ok) { note(r.ok); } return r; }).catch(function (e) { note('❌ ' + e.message); throw e; }).finally(function () { if (btn) { btn.disabled = false; btn.textContent = old; } });
		}
		var msgEl;
		function note(t) { if (msgEl) { msgEl.textContent = t; } }
		function load() {
			return api('GET', ep('', filt ? 'st=' + encodeURIComponent(filt) : '')).then(function (j) { D = j; draw(); }).catch(function (e) { root.innerHTML = '<p style="color:#ff8a8a">' + esc(e.message) + '</p>'; });
		}

		function draw() {
			var c = D.cfg;
			var mode = !c.on ? '<b style="color:#ffb347">POIS PÄÄLTÄ</b>' : (c.test ? '<b style="color:#5eead4">TESTITILA</b> (viestit menevät vain omaan postiisi)' : '<b style="color:#4cc27a">KÄYNNISSÄ</b>');
			var h = '<h3 style="margin:0 0 6px">🤝 Asiakkaat ja sähköpostibotti</h3>' +
				'<p style="font-size:13px;opacity:.8;margin:0 0 8px">Botti etsii yrityksiä valituilta aloilta, lähettää henkilökohtaisen ensiviestin ja enintään yhden muistutuksen, lukee vastaukset osoitteesta ' + esc(c.user) + ' ja vastaa tarjoustekstin pohjalta. Hinnat, sopimukset ja muut epävarmat asiat tulevat sinulle (🙋 Markukselle). Lähetys vain arkisin 8–16, päiväkatto ' + c.cap + '. Kieltäytyneille ei lähetetä koskaan uudelleen.</p>' +
				'<div style="padding:10px;border:1px solid #363d4a;border-radius:10px;background:#151922">Tila: ' + mode + ' · tänään lähetetty ' + D.today + '/' + (c.test ? Math.min(5, c.cap) : c.cap) +
				(c.missing && c.missing.length ? '<div style="color:#ffb347;margin-top:6px">Ennen käynnistystä puuttuu: ' + c.missing.map(esc).join(', ') + '.</div>' : '') +
				(D.err ? '<div style="color:#ff8a8a;margin-top:6px">Posti: ' + esc(D.err) + '</div>' : '') +
				'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button type="button" data-a="test">🔌 Testaa posti</button><button type="button" data-a="find">🔎 Etsi yrityksiä nyt</button><button type="button" data-a="send">📤 Lähetä erä nyt</button><button type="button" data-a="inbox">📥 Tarkista posti nyt</button><button type="button" data-a="reload">↻ Päivitä</button></div>' +
				'<div data-msg style="font-size:13px;margin-top:6px;min-height:1.2em"></div></div>';
			/* suodattimet */
			h += '<div style="display:flex;gap:6px;flex-wrap:wrap;margin:12px 0 6px"><button type="button" data-f=""' + (filt === '' ? ' style="border-color:#ffb347"' : '') + '>Kaikki</button>';
			Object.keys(ST).forEach(function (k) { var n = D.count[k] || 0; if (n || filt === k) { h += '<button type="button" data-f="' + k + '"' + (filt === k ? ' style="border-color:#ffb347"' : '') + '>' + ST[k] + ' ' + n + '</button>'; } });
			h += '</div><div data-list></div>';
			h += '<details style="margin-top:12px"><summary style="cursor:pointer"><b>＋ Lisää yritys käsin</b></summary><div data-add style="max-width:560px;margin-top:6px">' +
				['company:Yritys', 'email:Sähköposti', 'url:Verkkosivu', 'city:Paikkakunta', 'seg:Ala'].map(function (x) { var p = x.split(':'); return '<label>' + p[1] + '<input style="' + IN + '" data-n="' + p[0] + '"></label>'; }).join('') +
				'<label>Tiedot viestin pohjaksi (mitä yritys tekee)<textarea rows="3" style="' + IN + '" data-n="info"></textarea></label><button type="button" data-addb>Lisää</button></div></details>';
			h += '<details style="margin-top:12px"' + (c.missing && c.missing.length ? ' open' : '') + '><summary style="cursor:pointer"><b>⚙️ Asetukset</b></summary><div data-cfg style="max-width:640px;margin-top:6px"></div></details>';
			h += '<details style="margin-top:12px"><summary style="cursor:pointer"><b>📜 Loki</b></summary><div style="font-size:13px;opacity:.85;margin-top:6px">' + ((D.log || []).map(function (x) { return '<div>' + d8(x[0]) + ' · ' + esc(x[1]) + '</div>'; }).join('') || 'Tyhjä.') + '</div></details>';
			root.innerHTML = h;
			msgEl = root.querySelector('[data-msg]');
			[].forEach.call(root.querySelectorAll('[data-a]'), function (b) {
				b.addEventListener('click', function () {
					var a = b.getAttribute('data-a');
					if (a === 'reload') { load(); return; }
					if (a === 'find') { note('Haku kestää 1–2 minuuttia…'); }
					act(a, {}, b).then(load).catch(function () {});
				});
			});
			[].forEach.call(root.querySelectorAll('[data-f]'), function (b) { b.addEventListener('click', function () { filt = b.getAttribute('data-f'); load(); }); });
			drawList(root.querySelector('[data-list]'));
			var ad = root.querySelector('[data-add]');
			ad.querySelector('[data-addb]').addEventListener('click', function () {
				var l = {}; [].forEach.call(ad.querySelectorAll('[data-n]'), function (i) { l[i.getAttribute('data-n')] = i.value.trim(); });
				act('add', { lead: l }, this).then(load).catch(function () {});
			});
			drawCfg(root.querySelector('[data-cfg]'));
		}

		function drawList(box) {
			if (!D.leads.length) { box.innerHTML = '<p style="opacity:.7">Ei yrityksiä vielä. Täytä asetukset ja paina 🔎 Etsi yrityksiä nyt, tai lisää yritys käsin.</p>'; return; }
			box.innerHTML = '';
			D.leads.forEach(function (l) {
				var r = document.createElement('div');
				r.style.cssText = 'padding:8px 0;border-top:1px solid #2a303b';
				var opts = Object.keys(ST).map(function (k) { return '<option value="' + k + '"' + (k === l.status ? ' selected' : '') + '>' + ST[k] + '</option>'; }).join('');
				r.innerHTML = '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><div style="flex:1 1 260px;min-width:0"><b>' + esc(l.company || l.email) + '</b>' + (l.url ? ' <a href="' + esc(l.url) + '" target="_blank" rel="noopener" style="font-size:12px">sivu ↗</a>' : '') +
					'<div style="font-size:12px;opacity:.75">' + esc(l.email) + ' · ' + esc([l.seg, l.city].filter(Boolean).join(', ')) + (l.last_in > 0 ? ' · vastasi ' + d8(l.last_in) : (l.last_out > 0 ? ' · lähetetty ' + d8(l.last_out) : '')) + (l.src === 'ai' ? ' · 🔎' : '') + '</div></div>' +
					'<select style="padding:6px;border-radius:8px;background:#1b1f27;color:#eef0f4;border:1px solid #363d4a">' + opts + '</select><button type="button" data-t>💬 Ketju</button><button type="button" data-d title="Poista">🗑</button></div><div data-th></div>';
				var sel = r.querySelector('select');
				sel.addEventListener('change', function () { act('save', { id: +l.id, status: sel.value }).then(function () { l.status = sel.value; }).catch(function () { sel.value = l.status; }); });
				r.querySelector('[data-d]').addEventListener('click', function () { if (confirm('Poistetaanko ' + (l.company || l.email) + ' ja viestiketju rekisteristä? Huom: jos yritys kielsi viestit, poisto myös unohtaa kiellon. Parempi jättää tilaan ⛔.')) { act('del', { id: +l.id }).then(load).catch(function () {}); } });
				var th = r.querySelector('[data-th]'), open = false;
				r.querySelector('[data-t]').addEventListener('click', function () {
					open = !open; if (!open) { th.innerHTML = ''; return; }
					th.innerHTML = 'Ladataan…';
					act('thread', { id: +l.id }).then(function (j) { drawThread(th, j); }).catch(function () {});
				});
				box.appendChild(r);
			});
		}

		function drawThread(th, j) {
			var l = j.lead;
			var h = '<div style="margin:8px 0 4px 10px;padding-left:10px;border-left:2px solid #363d4a">';
			if (l.notes) { h += '<div style="font-size:13px;white-space:pre-wrap;opacity:.85;margin-bottom:6px">📝 ' + esc(l.notes) + '</div>'; }
			var draft = null;
			j.msgs.forEach(function (m) {
				if (m.dir === 'out' && +m.sent === 0) { draft = m; return; }
				h += '<div style="margin:6px 0;padding:8px;border-radius:8px;background:' + (m.dir === 'in' ? '#1d2633' : '#1b1f27') + '"><div style="font-size:12px;opacity:.7">' + (m.dir === 'in' ? '⬅️ ' + esc(l.company) : '➡️ Me') + (m.kind === 'auto' ? ' (automaattivastaus)' : '') + ' · ' + d8(m.at) + ' · ' + esc(m.subj) + '</div><div style="white-space:pre-wrap;font-size:14px;margin-top:4px">' + esc(m.body) + '</div></div>';
			});
			var lastIn = j.msgs.filter(function (m) { return m.dir === 'in'; }).pop();
			var subj = draft ? draft.subj : (lastIn ? 'Re: ' + lastIn.subj.replace(/^(re|vs|sv|aw):\s*/i, '') : '');
			h += '<div style="margin-top:8px"><b>' + (draft ? '📝 Luonnos (tarkista ja lähetä)' : '✍️ Kirjoita vastaus') + '</b><input data-s style="' + IN + '" value="' + esc(subj) + '" placeholder="Aihe"><textarea data-b rows="6" style="' + IN + '">' + esc(draft ? draft.body : '') + '</textarea>' +
				'<label style="display:block">Muistiinpanot<textarea data-no rows="2" style="' + IN + '">' + esc(l.notes || '') + '</textarea></label>' +
				'<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" data-send>📤 Lähetä ' + esc(l.email) + '</button><button type="button" data-sn>💾 Tallenna muistiinpanot</button></div><p style="font-size:12px;opacity:.7;margin:4px 0 0">Allekirjoitus ja kielto-linkki lisätään automaattisesti.</p></div></div>';
			th.innerHTML = h;
			th.querySelector('[data-send]').addEventListener('click', function () {
				var b = this;
				if (!confirm('Lähetetäänkö viesti osoitteeseen ' + l.email + '?')) { return; }
				act('reply', { id: +l.id, subj: th.querySelector('[data-s]').value, body: th.querySelector('[data-b]').value }, b).then(load).catch(function () {});
			});
			th.querySelector('[data-sn]').addEventListener('click', function () { act('save', { id: +l.id, notes: th.querySelector('[data-no]').value }, this).catch(function () {}); });
		}

		function drawCfg(box) {
			var c = D.cfg;
			function f(k, label, type, help) {
				var v = c[k] == null ? '' : c[k];
				if (type === 'area') { return '<label>' + label + '<textarea rows="6" style="' + IN + '" data-k="' + k + '">' + esc(v) + '</textarea></label>' + (help ? '<div style="font-size:12px;opacity:.7;margin:-4px 0 8px">' + help + '</div>' : ''); }
				if (type === 'chk') { return '<label style="display:block;margin:6px 0"><input type="checkbox" data-k="' + k + '"' + (v ? ' checked' : '') + '> ' + label + '</label>'; }
				return '<label>' + label + '<input style="' + IN + '" data-k="' + k + '" type="' + (type || 'text') + '" value="' + esc(v) + '"></label>' + (help ? '<div style="font-size:12px;opacity:.7;margin:-4px 0 8px">' + help + '</div>' : '');
			}
			box.innerHTML =
				f('on', '<b>Botti käytössä</b> (ajastus 15 min välein)', 'chk') +
				f('test', '<b>Testitila</b>: viestit lähtevät vain omaan postiisi aiheella [TESTI → osoite]. Pidä päällä, kunnes viestit näyttävät hyviltä.', 'chk') +
				f('autoreply', 'Botti saa vastata asiakkaille itse (muuten kaikki vastaukset tulevat sinulle luonnoksina)', 'chk') +
				f('autofind', 'Etsi uusia yrityksiä kerran päivässä, kun lista hupenee', 'chk') +
				'<h4 style="margin:12px 0 4px">📧 Postilaatikko</h4>' +
				f('user', 'Sähköpostiosoite (lähettäjä ja vastaanottaja)', 'email') +
				f('host', 'Postipalvelin', 'text', 'Domainkeskuksella yleensä mail.suorni.fi tai palvelimen nimi cPanelin kohdasta Sähköpostitilit → Yhdistä laitteet.') +
				f('imap_port', 'IMAP-portti', 'number') + f('smtp_port', 'SMTP-portti', 'number') +
				'<label>Salasana ' + (c.has_pass ? '<span style="color:#5eead4">(tallennettu, jätä tyhjäksi jos ei muutu)</span>' : '') + '<input style="' + IN + '" data-k="pass" type="password" autocomplete="new-password" value=""></label>' +
				'<h4 style="margin:12px 0 4px">🪪 Lähettäjä (laki vaatii tunnistettavan lähettäjän)</h4>' +
				f('from_name', 'Lähettäjän nimi') + f('org', 'Yritys / toiminimi') + f('ident', 'Y-tunnus tai postiosoite') +
				f('sign', 'Allekirjoitus (esim. Terveisin, Markus)', 'area') +
				'<h4 style="margin:12px 0 4px">🎯 Tarjous ja kohderyhmä</h4>' +
				f('offer', 'Tarjousteksti', 'area', 'Botti käyttää VAIN tätä: mitä myydään, kenelle, hinnat (jos saa kertoa), kokeilu, miten aloitetaan. Mitä tässä ei ole, botti ei lupaa vaan siirtää sinulle.') +
				f('segs', 'Kohdealat pilkulla eroteltuna') + f('cities', 'Paikkakunnat pilkulla eroteltuna') +
				f('cap', 'Uusia viestejä enintään päivässä (1–30)', 'number') + f('follow', 'Muistutus, jos ei vastausta (päivää, 0 = ei muistutusta)', 'number') +
				'<button type="button" data-save>💾 Tallenna asetukset</button> <span data-cs style="font-size:13px"></span>';
			box.querySelector('[data-save]').addEventListener('click', function () {
				var o = {};
				[].forEach.call(box.querySelectorAll('[data-k]'), function (i) { var k = i.getAttribute('data-k'); o[k] = i.type === 'checkbox' ? i.checked : (i.type === 'number' ? +i.value : i.value); });
				if (o.on && !o.test && !confirm('Testitila on pois: botti lähettää viestejä oikeille yrityksille ja vastaa niille itse. Jatketaanko?')) { return; }
				var cs = box.querySelector('[data-cs]'); cs.textContent = 'Tallennetaan…';
				api('POST', ep('/cfg'), o).then(function (r) { D.cfg = r; cs.textContent = r.on || !o.on ? '✓ Tallennettu.' : '⚠️ Tallennettu, mutta bottia ei voi käynnistää ennen kuin puuttuvat tiedot on täytetty.'; setTimeout(load, 900); }).catch(function (e) { cs.textContent = '❌ ' + e.message; });
			});
		}
		root.innerHTML = '<p>Ladataan…</p>';
		load();
	};
})();
