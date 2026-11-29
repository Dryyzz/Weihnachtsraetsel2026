
(() => {
  const names = [
    'Quacksie', 'Hobbie', 'Stripy', 'Grunther',
    'Peanut', 'Chestnut', 'Mimi'
  ];

  const images = [
    'ente', 'hase', 'ringelschwanz', 'wildschwein',
    'wildschwein', 'wildschwein', 'maus'
  ];

  const groups = [
    ['Rot', 'Blau', 'Weiß', 'Grün', 'Gelb'],
    ['Schlüssel', 'Laterne', 'Buch', 'Uhr', 'Kompass'],
    ['Tee', 'Kakao', 'Kaffee', 'Milch', 'Apfelsaft'],
    names
  ];

  const solution = [
    [5, 4, 2, 3, 1],
    [1, 2, 3, 5, 4],
    [2, 5, 1, 3, 4],
    [3, 2, 1, 5, 4, 3, 4]
  ];

  const clues = [
    'Das grüne Haus steht unmittelbar rechts vom weißen.',
    'Das gelbe Haus steht ganz links.',
    'Die Laterne befindet sich unmittelbar rechts vom Schlüssel.',
    'Das Buch befindet sich im grünen Haus.',
    'Der Kompass befindet sich im blauen Haus.',
    'Die Uhr liegt im äußersten rechten Haus.',
    'Im weißen Haus gibt es Tee.',
    'Im roten Haus gibt es Kakao.',
    'Im mittleren Haus gibt es Milch.',
    'Apfelsaft gibt es direkt neben der Uhr.',
    'Quacksie versteckt sich unmittelbar links vom Kompass.',
    'Zwischen Grunther und Hobbie liegen genau zwei Häuser.',
    'Stripy versteckt sich beim Kaffee.',
    'Peanut und Chestnut verstecken sich getrennt.',
    'Mimi und Peanut teilen sich ein Versteck.',
    'Chestnut versteckt sich im grünen Haus.',
    'Hobbie versteckt sich beim Tee.',
    'Zwischen Mimi und Stripy liegen genau zwei Häuser.',
    'Grunther versteckt sich bei der Uhr.'
  ];

  const colors = [
    '#b77b71', '#839eae', '#f6f1e6',
    '#94a28a', '#d5b66d'
  ];

  let state, marked, pick;

  function init() {
    state = groups.map(g => g.map(() => 0));
    marked = new Set();
    pick = null;

    try {
      const s = JSON.parse(
        localStorage.getItem('hide01-draft')
      );

      if (s) {
        state = s.state;
        marked = new Set(s.marked);
      }
    } catch {}
  }

  function store() {
    try {
      localStorage.setItem(
        'hide01-draft',
        JSON.stringify({
          state,
          marked: [...marked]
        })
      );
    } catch {}
  }

  function draw(root) {
    root.innerHTML = '';

    const board = document.createElement('div');
    board.className = 'hide-board';

    for (let h = 1; h <= 5; h++) {
      const house = document.createElement('div');
      house.className = 'hide-house';

      const col = state[0].indexOf(h);

      house.innerHTML = `
        <button type="button"
                class="hide-target"
                aria-label="Haus ${h} auswählen">
          <svg viewBox="0 0 100 105" aria-hidden="true">
            <path d="M79 9h10v30H79z"
                  fill="#89776a"/>
            <path d="M12 38h76v62H12z"
                  fill="${colors[col] || '#d8cfc0'}"
                  stroke="#827465"/>
            <path d="M3 40L50 3l47 37"
                  fill="#75685b"
                  stroke="#75685b"
                  stroke-linejoin="round"/>
            <path d="M3 35L50 0l47 35"
                  fill="none"
                  stroke="#faf6ed"
                  stroke-width="5"/>
            <path d="M42 68h17v32H42z"
                  fill="#76685a"/>
            <path d="M20 49h15v16H20z M65 49h15v16H65z"
                  fill="#fff2ce"
                  stroke="#827465"/>
          </svg>
          <b>Haus ${h}</b>
        </button>
      `;

      const target = house.firstElementChild;

      target.onclick = () => {
        if (pick) {
          assign(...pick, h);
          pick = null;
          draw(root);
        }
      };

      target.ondragover = e => e.preventDefault();

      target.ondrop = e => {
        e.preventDefault();

        if (pick) {
          assign(...pick, h);
          pick = null;
          draw(root);
        }
      };

      for (let g = 0; g < 3; g++) {
        const sel = document.createElement('select');

        sel.setAttribute(
          'aria-label',
          `Haus ${h}: ${['Farbe', 'Gegenstand', 'Getränk'][g]}`
        );

        sel.innerHTML =
          '<option value="-1">' +
          ['Farbe', 'Gegenstand', 'Getränk'][g] +
          '</option>' +
          groups[g].map((v, i) =>
            `<option value="${i}">${v}</option>`
          ).join('');

        sel.value = state[g].indexOf(h);

        sel.onchange = () => {
          const old = state[g].indexOf(h);

          if (old >= 0) {
            state[g][old] = 0;
          }

          if (+sel.value >= 0) {
            assign(g, +sel.value, h);
          }

          store();
          draw(root);
        };

        house.append(sel);
      }

      const occupants = document.createElement('div');
      occupants.className = 'hide-occupants';

      state[3].forEach((v, i) => {
        if (v === h) {
          occupants.append(animal(i, root, true));
        }
      });

      house.append(occupants);
      board.append(house);
    }

    root.append(board);

    const pool = document.createElement('div');
    pool.className = 'hide-pool';

    names.forEach((_, i) => {
      pool.append(animal(i, root, false));
    });

    root.append(pool);

    const status = document.createElement('p');

    status.textContent = pick
      ? 'Jetzt ein Haus auswählen.'
      : `${state.flat().filter(Boolean).length} / 22 Zuordnungen`;

    root.append(status);

    const reset = document.createElement('button');

    reset.type = 'button';
    reset.className = 'hint-button';
    reset.textContent = 'Zurücksetzen';

    reset.onclick = () => {
      state = groups.map(g => g.map(() => 0));
      marked.clear();
      pick = null;
      store();
      draw(root);
    };

    root.append(reset);

    const list = document.createElement('div');
    list.className = 'hide-clues';

    clues.forEach((clue, i) => {
      const label = document.createElement('label');
      const cb = document.createElement('input');

      cb.type = 'checkbox';
      cb.checked = marked.has(i);

      cb.onchange = () => {
        cb.checked
          ? marked.add(i)
          : marked.delete(i);

        label.classList.toggle('done', cb.checked);
        store();
      };

      label.classList.toggle('done', cb.checked);

      label.append(
        cb,
        document.createTextNode(`${i + 1}. ${clue}`)
      );

      list.append(label);
    });

    root.append(list);
  }

  function assign(g, i, h) {
    if (g < 3) {
      const old = state[g].indexOf(h);

      if (old >= 0) {
        state[g][old] = 0;
      }
    }

    state[g][i] = h;
    store();
  }

  function animal(i, root, inside) {
    const b = document.createElement('button');

    b.type = 'button';

    b.className =
      'hide-animal' +
      (pick?.[1] === i ? ' picked' : '');

    b.draggable = true;

    b.innerHTML = `
      <img src="tiere/${images[i]}.png"
           alt=""
           class="${i === 4 || i === 5 ? 'piglet' : ''}">
      <span>${names[i]}</span>
    `;

    b.onclick = () => {
      pick = [3, i];
      draw(root);
    };

    b.ondragstart = e => {
      pick = [3, i];
      e.dataTransfer.setData('text/plain', names[i]);
    };

    if (!inside && state[3][i]) {
      b.title = `In Haus ${state[3][i]}`;
    }

    return b;
  }

  window.HidePuzzle = {
    render(root) {
      init();
      draw(root);
    },

    check() {
      return !!state &&
        state.every((g, i) =>
          g.every((v, j) => v === solution[i][j])
        );
    }
  };
})();
