
(() => {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const cipher = 'PPGW PO FBEL KKI GGMSGR GYIP XMLT IPPW KTIP WRK PMTO NLYIPNW KGR KTMAVIU DYJJWACFLP';
  const storage = 'chiffre03-draft';
  let state;

  const fresh = () => ({
    keys: ['', '', ''],
    shift: 0,
    phase: 0,
    message: '',
    answer: ''
  });

  const normalize = s => s.toUpperCase().replace(/[^A-Z]/g, '');

  const plain = 'LIES IM BUCH DIE ZEILEN ZWEI VIER EINS DREI UND NIMM JEWEILS DEN DRITTEN BUCHSTABEN';

  function save() {
    try {
      localStorage.setItem(storage, JSON.stringify(state));
    } catch {}
  }

  function load() {
    state = fresh();
    try {
      Object.assign(state, JSON.parse(localStorage.getItem(storage)) || {});
    } catch {}
  }

  function decode(s, keys) {
    let i = 0;
    return s.replace(/[A-Z]/g, c =>
      alphabet[(alphabet.indexOf(c) - keys[i++ % keys.length] + 26) % 26]
    );
  }

  function render(root) {
    load();
    draw(root);
  }

  function draw(root) {
    root.innerHTML = `
    <div class="cipher-game">

      <div class="cipher-intro">
        <img src="tiere/ringelschwanz.png" alt="Stripy">
        <span>Stripys drei Notizen</span>
      </div>

      <p>Jede Notiz liefert eine Ziffer des Schlüssels. Lies sie in der Reihenfolge I, II, III.</p>

      <div class="cipher-notes">

        <section>
          <h4>I</h4>
          <p>Setze die Zahlen 1 bis 9 genau einmal in das Quadrat ein. Jede Zeile, Spalte und Diagonale ergibt 15. Gesucht ist die Zahl im markierten Feld.</p>

          <div class="cipher-square">
            ${[8,1,6,3,5,7,4,9,2].map((n,i) =>
              [0,1,4,5,8].includes(i)
                ? `<span>${n}</span>`
                : `<input type="text" inputmode="numeric" maxlength="1" aria-label="Feld ${i+1}" placeholder="${i===6?'?':' '}" class="${i===6?'target':''}">`
            ).join('')}
          </div>
        </section>

        <section>
          <h4>II</h4>
          <p>Eine dreistellige Zahl hat verschiedene Ziffern. Die Hunderterziffer ist doppelt so groß wie die Einerziffer. Die Zehnerziffer ist um eins größer als die Hunderterziffer. Die Quersumme ist 16. Gesucht ist die Zehnerziffer.</p>
        </section>

        <section>
          <h4>III</h4>
          <p>Vier Karten tragen die Zahlen 2, 4, 6, 8. Die 8 liegt unmittelbar links von der 4. Die 6 liegt rechts von der 4. Die 2 liegt nicht neben der 6. Welche Zahl liegt ganz links?</p>
        </section>

      </div>

      <div class="cipher-keys">
        ${state.keys.map((v,i) =>
          `<label>${['I','II','III'][i]}
            <input data-key="${i}" type="text" inputmode="numeric" maxlength="1" value="${/^[0-9]$/.test(v)?v:''}">
          </label>`
        ).join('')}

        <button type="button" data-action="key">
          Schlüssel prüfen
        </button>
      </div>

      <p class="cipher-feedback" aria-live="polite"></p>

      ${state.phase >= 1 ? `
        <section class="cipher-stage">

          <h3>Die Chiffrierscheibe</h3>

          <p>Die erste Herausforderung hast du gemeistert! Jetzt möchte Stripy wissen, ob du auch seine geheime Nachricht entschlüsseln kannst.</p>

          <p>Dein dreistelliger Schlüssel verrät dir, wie du die Nachricht entschlüsseln kannst.</p>

          <ol>
            <li>Stelle die Chiffrierscheibe mithilfe der Pfeiltasten auf deine erste Schlüsselziffer ein.</li>
            <li>Suche den verschlüsselten Buchstaben auf dem äußeren Ring. Auf dem inneren Ring findest du den dazugehörigen entschlüsselten Buchstaben.</li>
            <li>Verwende für den nächsten Buchstaben die zweite Schlüsselziffer und anschließend die dritte.</li>
            <li>Beginne danach wieder mit der ersten Schlüsselziffer.</li>
          </ol>

          <p>Wiederhole diesen Vorgang, bis du die gesamte Nachricht entschlüsselt hast. Überspringe dabei alle Leerzeichen.</p>

          <div class="cipher-wheel"></div>

          <div class="cipher-controls">
            <button type="button" data-action="minus">&#8634;</button>
            <output></output>
            <button type="button" data-action="plus">&#8635;</button>
          </div>

          <p class="cipher-text">${cipher}</p>
          <p class="cipher-map"></p>

          <label>
            Entschlüsselte Nachricht
            <textarea rows="3" data-message></textarea>
          </label>

          <button type="button" data-action="message">
            Nachricht prüfen
          </button>

        </section>
      ` : ''}

      ${state.phase >= 2 ? `
        <section class="cipher-stage">

          <div class="cipher-intro">
            <img src="tiere/ente.png" alt="Quacksie">
            <h3>Quacksies Buch</h3>
          </div>

          <p>Stripy grinst zufrieden. Seinen Geheimcode hast du geknackt!</p>

          <p>Für die letzte Aufgabe hat er sich mit Quacksie zusammengetan. Sie hat bereits das passende Buch für dich herausgesucht.</p>

          <p>Nutze die entschlüsselte Nachricht, um das gesuchte Lösungswort in ihrem Buch zu finden.</p>

          <ol class="cipher-book">
            <li>Der Abend ist still.</li>
            <li>Ein Licht brennt.</li>
            <li>Und weiter geht es.</li>
            <li>Brot liegt auf dem Tisch.</li>
          </ol>

          <p>Trage das Lösungswort ein und nutze die normale Lösungsprüfung des Kalenders.</p>

          <input data-answer type="text" autocomplete="off" aria-label="Lösungswort">

        </section>
      ` : ''}

      <button type="button" data-action="reset">
        Zurücksetzen
      </button>

    </div>`;

    const feedback = root.querySelector('.cipher-feedback');

    root.querySelectorAll('[data-key]').forEach(el => {
      el.oninput = () => {
        state.keys[+el.dataset.key] = el.value.replace(/[^0-9]/g, '');
        el.value = state.keys[+el.dataset.key];
        save();
      };
    });

    const msg = root.querySelector('[data-message]');

    if (msg) {
      msg.value = state.message;

      msg.oninput = () => {
        state.message = msg.value;
        save();
      };

      wheel(root);
    }

    const ans = root.querySelector('[data-answer]');

    if (ans) {
      ans.value = state.answer;

      ans.oninput = () => {
        state.answer = ans.value;
        save();
      };
    }

    root.querySelectorAll('[data-action]').forEach(b => {
      b.onclick = () => {

        switch (b.dataset.action) {

          case 'key':

            if (state.keys.join('') === '472') {
              state.phase = Math.max(1, state.phase);
              save();
              draw(root);
            } else {
              feedback.textContent = 'Noch nicht ganz. Prüfe die drei Notizen.';
            }

            break;

          case 'minus':
          case 'plus':

            state.shift = (
              state.shift +
              (b.dataset.action === 'plus' ? 1 : 25)
            ) % 26;

            save();
            wheel(root);

            break;

          case 'message':

            if (normalize(state.message) === normalize(plain)) {
              state.phase = 2;
              save();
              draw(root);
            } else {

              let p = root.querySelector('.cipher-stage .cipher-error');

              if (!p) {
                p = document.createElement('p');
                p.className = 'cipher-error';
                b.after(p);
              }

              p.textContent = 'Die Nachricht stimmt noch nicht vollständig.';
            }

            break;

          case 'reset':

            state = fresh();
            save();
            draw(root);

            break;
        }
      };
    });
  }

  function wheel(root) {

    const w = root.querySelector('.cipher-wheel');

    if (!w) return;

    const letters = (r, shift) =>
      [...alphabet].map((c, i) => {

        const a = (i + shift) * Math.PI * 2 / 26 - Math.PI / 2;

        return `<text
          x="${150 + r * Math.cos(a)}"
          y="${150 + r * Math.sin(a) + 4}"
          text-anchor="middle">${c}</text>`;

      }).join('');

    w.innerHTML = `
      <svg viewBox="0 0 300 300" role="img" aria-label="Chiffrierscheibe">

        <circle cx="150" cy="150" r="146" fill="#bba47c" stroke="#79674d"/>

        <circle cx="150" cy="150" r="115" fill="#f5ead2" stroke="#79674d"/>

        <circle cx="150" cy="150" r="79" fill="#e4d5b8" stroke="#ad9876"/>

        ${letters(130, 0)}
        ${letters(97, state.shift)}

        <circle cx="150" cy="150" r="15" fill="#a68b71"/>

      </svg>`;

    root.querySelector('output').textContent = state.shift;

    root.querySelector('.cipher-map').textContent =
      'Außen: ' + alphabet + '\nInnen: ' + decode(alphabet, [state.shift]);
  }

  window.ChiffrePuzzle = {

    render,

    check: () =>
      !!state &&
      state.phase === 2 &&
      normalize(state.answer) === 'NORD',

    reset: () => {
      try {
        localStorage.removeItem(storage);
      } catch {}

      state = fresh();
    }
  };

})();
