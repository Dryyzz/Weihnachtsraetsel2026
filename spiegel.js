
(() => {
  const levels = [
    {
      n: 5,
      start: 2,
      exit: [-1, 2],
      mirrors: [
        [2,2,0],[1,2,1],[1,4,0],[0,4,0],[0,2,0],
        [0,1,0],[1,1,1],[0,0,1],[2,4,1],[4,4,0]
      ],
      targets: [[1,2],[2,1],[1,4],[0,4]],
      walls: [[4,1],[3,0]]
    },
    {
      n: 7,
      start: 4,
      exit: [-1, 1],
      mirrors: [
        [4,0,1],[5,0,0],[5,1,1],[6,1,1],[6,2,1],
        [5,2,1],[5,4,0],[3,4,1],[3,3,1],[1,3,0],
        [1,2,0],[0,2,1],[0,1,0],[4,3,1],[1,4,0],
        [1,5,0],[1,0,1],[4,2,0],[4,6,1],[6,5,1]
      ],
      targets: [[4,4],[5,4],[5,1],[6,2]],
      walls: [[2,2],[3,1],[6,6]]
    },
    {
      n: 9,
      start: 2,
      exit: [1, -1],
      mirrors: [
        [2,0,1],[5,0,0],[5,2,1],[7,2,1],[7,4,0],
        [6,4,1],[6,5,1],[5,5,0],[5,4,0],[3,4,0],
        [3,3,0],[1,3,0],[1,4,1],[0,4,0],[0,1,0],
        [1,1,1],[8,8,0],[4,2,1],[8,7,0],[5,7,1],
        [6,8,1],[3,1,0],[1,7,1],[3,8,0],[8,4,0]
      ],
      targets: [[0,2],[4,4],[5,4],[6,2]],
      walls: [[2,6],[4,8],[1,6],[2,8]]
    }
  ];

  const storage = 'spiegel05-draft';

  let state;
  let onComplete;

  const fresh = () => ({
    level: 0,
    done: false,
    boards: levels.map(l => l.mirrors.map(m => m[2]))
  });

  function save() {
    try {
      localStorage.setItem(storage, JSON.stringify(state));
    } catch {}
  }

  function trace(l, board) {
    let r = l.start;
    let c = 0;
    let d = 1;

    const path = [[r, -1]];
    const lit = new Set();
    const seen = new Set();

    const dirs = [
      [-1, 0],
      [0, 1],
      [1, 0],
      [0, -1]
    ];

    while (r >= 0 && c >= 0 && r < l.n && c < l.n) {

      path.push([r, c]);

      const key = r + ',' + c + ',' + d;

      if (
        seen.has(key) ||
        l.walls.some(p => p[0] === r && p[1] === c)
      ) {
        return { path, lit, ok: false };
      }

      seen.add(key);

      l.targets.forEach((p, i) => {
        if (p[0] === r && p[1] === c) {
          lit.add(i);
        }
      });

      const i = l.mirrors.findIndex(
        p => p[0] === r && p[1] === c
      );

      if (i >= 0) {
        d = (
          board[i] === 0
            ? [1, 0, 3, 2]
            : [3, 2, 1, 0]
        )[d];
      }

      r += dirs[d][0];
      c += dirs[d][1];
    }

    path.push([r, c]);

    return {
      path,
      lit,
      ok:
        r === l.exit[0] &&
        c === l.exit[1] &&
        lit.size === l.targets.length
    };
  }

  function render(root, callback) {

    onComplete = callback;
    state = fresh();

    try {
      const s = JSON.parse(localStorage.getItem(storage));

      if (
        s &&
        Number.isInteger(s.level) &&
        s.level >= 0 &&
        s.level < levels.length &&
        s.boards?.every(
          (b, i) => b.length === levels[i].mirrors.length
        )
      ) {
        state = s;
      }

    } catch {}

    draw(root);
  }

  function draw(root) {

    const l = levels[state.level];
    const board = state.boards[state.level];
    const t = trace(l, board);
    const n = l.n;

    const xy = (r, c) => [
      (c + 1.5) * 40,
      (r + 1.5) * 40
    ];

    const point = p => xy(...p).join(',');
    const size = (n + 2) * 40;

    let cells = '';

    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {

        const [x, y] = xy(r, c);

        const i = l.mirrors.findIndex(
          p => p[0] === r && p[1] === c
        );

        const j = l.targets.findIndex(
          p => p[0] === r && p[1] === c
        );

        const wall = l.walls.some(
          p => p[0] === r && p[1] === c
        );

        cells += `
          <rect
            x="${x - 19}"
            y="${y - 19}"
            width="38"
            height="38"
            rx="4"
            fill="${wall ? '#766c5d' : '#f4eddf'}"
            stroke="#c7baa4"
          />
        `;

        if (j >= 0) {
          cells += `
            <circle
              cx="${x}"
              cy="${y}"
              r="15"
              fill="${t.lit.has(j) ? '#f5ce62' : '#d4c9b5'}"
              stroke="#987b45"
              stroke-width="2"
            />
          `;
        }

        if (i >= 0) {
          cells += `
            <path
              d="M${x - 12} ${y + (board[i] ? -12 : 12)}
                 L${x + 12} ${y + (board[i] ? 12 : -12)}"
              stroke="#425d65"
              stroke-width="5"
              stroke-linecap="round"
            />
          `;
        }
      }
    }

    root.innerHTML = `

      <div class="mirror-game">

        <div class="mirror-intro">
          <img src="tiere/wildschwein.png" alt="Peanut">

          <strong>
            Spiegelfeld ${state.level + 1} von 3
          </strong>

          <img src="tiere/maus.png" alt="Mimi">
        </div>

        <p>
          Drehe die Spiegel durch Anklicken um 90°.
          Der Lichtstrahl startet am Pfeil.
          Bringe alle runden Lichtfänger zum Leuchten
          und leite den Strahl zum grünen Ziel.
          Dunkle Felder blockieren das Licht.
        </p>

        <p class="mirror-count">
          Lichtfänger: ${t.lit.size} / ${l.targets.length}
        </p>

        <div class="mirror-board" style="--n:${n}">

          <svg
            viewBox="0 0 ${size} ${size}"
            aria-hidden="true"
          >

            ${cells}

            <circle
              cx="${xy(l.start, -1)[0]}"
              cy="${xy(l.start, -1)[1]}"
              r="15"
              fill="#d4a84d"
            />

            <text
              x="${xy(l.start, -1)[0]}"
              y="${xy(l.start, -1)[1] + 5}"
              text-anchor="middle"
              fill="#493a20"
            >➜</text>

            <circle
              cx="${xy(...l.exit)[0]}"
              cy="${xy(...l.exit)[1]}"
              r="15"
              fill="#527c64"
            />

            <text
              x="${xy(...l.exit)[0]}"
              y="${xy(...l.exit)[1] + 5}"
              text-anchor="middle"
              fill="white"
            >★</text>

            <polyline
              points="${t.path.map(point).join(' ')}"
              fill="none"
              stroke="#d99a24"
              stroke-width="4"
              stroke-linejoin="round"
              stroke-linecap="round"
            />

          </svg>

          ${l.mirrors.map(([r, c], i) => `
            <button
              type="button"
              class="mirror-hit"
              data-mirror="${i}"
              style="
                left:${(c + 1) * 100 / (n + 2)}%;
                top:${(r + 1) * 100 / (n + 2)}%;
                width:${100 / (n + 2)}%;
                height:${100 / (n + 2)}%
              "
              aria-label="Spiegel Zeile ${r + 1},
                Spalte ${c + 1},
                ${board[i] ? 'fallend' : 'steigend'}"
            ></button>
          `).join('')}

        </div>

        <p aria-live="polite">
          ${
            t.ok
              ? (
                state.level === 2
                  ? 'Alle Lichtfänger leuchten! Mimi und Peanut haben es geschafft. Gemeinsam habt ihr das Spiegelkabinett gemeistert!'
                  : 'Geschafft! Peanut ist bereit für das nächste Spielfeld.'
              )
              : ' '
          }
        </p>

        ${
          t.ok && state.level < 2
            ? '<button type="button" data-next>Nächstes Spielfeld</button>'
            : ''
        }

        <button type="button" data-reset>
          Spiegelfeld zurücksetzen
        </button>

      </div>
    `;

    state.done = state.level === 2 && t.ok;

    save();

    root.querySelectorAll('[data-mirror]').forEach(b => {

      b.onclick = () => {

        const i = +b.dataset.mirror;

        board[i] = 1 - board[i];

        draw(root);

        root.querySelector(
          `[data-mirror="${i}"]`
        )?.focus();
      };
    });

    const next = root.querySelector('[data-next]');

    if (next) {
      next.onclick = () => {
        state.level++;
        draw(root);
      };
    }

    root.querySelector('[data-reset]').onclick = () => {

      state.boards[state.level] =
        l.mirrors.map(m => m[2]);

      draw(root);
    };

    // Automatischer Abschluss des Türchens

    if (state.done && typeof onComplete === 'function') {

      const callback = onComplete;

      queueMicrotask(() => {

        if (
          state.done &&
          root.isConnected &&
          onComplete === callback
        ) {
          callback();
        }

      });
    }
  }

  window.SpiegelPuzzle = {

    render,

    check: () =>
      !!state &&
      state.level === 2 &&
      trace(levels[2], state.boards[2]).ok,

    reset: () => {

      try {
        localStorage.removeItem(storage);
      } catch {}

      state = fresh();
      onComplete = undefined;
    }
  };

})();
