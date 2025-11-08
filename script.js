(() => {
  const ROWS = 6;
  const COLS = 4;
  const boardEl = document.getElementById('board');
  const messageEl = document.getElementById('message');
  const keyboardEl = document.getElementById('keyboard');
  const infoEl = document.getElementById('info');
  const playAgainEl = document.getElementById('play-again');

  const states = {
    idle: 'idle',
    playing: 'playing',
    won: 'won',
    lost: 'lost'
  };

  let gameState = states.playing;
  let answer = pickAnswer();
  let row = 0;
  let col = 0;
  const grid = Array.from({ length: ROWS }, () => Array(COLS).fill(''));

  infoEl.textContent = `Answer set. Good luck!`;

  buildBoard();
  buildKeyboard();
  listen();
  playAgainEl.addEventListener('click', resetGame);

  function pickAnswer() {
    const list = Array.isArray(window.ANSWERS) && window.ANSWERS.length ? window.ANSWERS : ["brag","trap","milk","fork"];
    const idx = Math.floor(Math.random() * list.length);
    return list[idx];
  }

  function buildBoard() {
    boardEl.innerHTML = '';
    for (let r = 0; r < ROWS; r++) {
      const rowEl = document.createElement('div');
      rowEl.className = 'row';
      rowEl.setAttribute('role', 'row');
      for (let c = 0; c < COLS; c++) {
        const tile = document.createElement('div');
        tile.className = 'tile';
        tile.setAttribute('role', 'gridcell');
        tile.dataset.row = String(r);
        tile.dataset.col = String(c);
        rowEl.appendChild(tile);
      }
      boardEl.appendChild(rowEl);
    }
  }

  function setTile(r, c, ch) {
    grid[r][c] = ch;
    const tile = queryTile(r, c);
    if (tile) tile.textContent = ch.toUpperCase();
  }

  function queryTile(r, c) {
    return boardEl.querySelector(`.tile[data-row="${r}"][data-col="${c}"]`);
  }

  function listen() {
    document.addEventListener('keydown', onKeyDown);
  }

  function onKeyDown(e) {
    if (gameState !== states.playing) return;
    const key = e.key;
    if (key === 'Enter') {
      submit();
      return;
    }
    if (key === 'Backspace' || key === 'Delete') {
      backspace();
      return;
    }
    if (/^[a-zA-Z]$/.test(key)) {
      typeLetter(key.toLowerCase());
    }
  }

  function typeLetter(ch) {
    if (col >= COLS) return;
    setTile(row, col, ch);
    col++;
  }

  function backspace() {
    if (col === 0) return;
    col--;
    setTile(row, col, '');
  }

  function submit() {
    if (col < COLS) {
      setMessage('Not enough letters');
      return;
    }
    const guess = grid[row].join('');
    if (!/^[a-z]{4}$/.test(guess)) {
      setMessage('Invalid guess');
      return;
    }
    revealRow(row, guess, answer);
    if (guess === answer) {
      gameState = states.won;
      setMessage('You got it!');
      showPlayAgain();
      return;
    }
    row++;
    col = 0;
    if (row >= ROWS) {
      gameState = states.lost;
      setMessage(`Answer was: ${answer.toUpperCase()}`);
      showPlayAgain();
    } else {
      setMessage('');
    }
  }

  function revealRow(r, guess, ans) {
    // Two-pass evaluation similar to Wordle
    const result = Array(COLS).fill('absent');
    const answerCounts = {};
    for (let i = 0; i < COLS; i++) {
      const a = ans[i];
      answerCounts[a] = (answerCounts[a] || 0) + 1;
    }
    // Correct positions first
    for (let i = 0; i < COLS; i++) {
      if (guess[i] === ans[i]) {
        result[i] = 'correct';
        answerCounts[guess[i]]--;
      }
    }
    // Presents
    for (let i = 0; i < COLS; i++) {
      if (result[i] === 'correct') continue;
      const g = guess[i];
      if (answerCounts[g] > 0) {
        result[i] = 'present';
        answerCounts[g]--;
      }
    }

    for (let i = 0; i < COLS; i++) {
      const tile = queryTile(r, i);
      tile.classList.add('revealed');
      tile.classList.add(result[i]);
    }
    updateKeyboardStates(guess, result);
  }

  function setMessage(text) {
    messageEl.textContent = text;
  }

  function buildKeyboard() {
    const rows = [
      'qwertyuiop',
      'asdfghjkl',
      'zxcvbnm'
    ];
    keyboardEl.innerHTML = '';
    for (let i = 0; i < rows.length; i++) {
      const rowEl = document.createElement('div');
      rowEl.className = 'key-row';
      const rowChars = rows[i];
      if (i === 2) addKey(rowEl, 'Enter', 'Enter', 'action');
      for (const ch of rowChars) addKey(rowEl, ch.toUpperCase(), ch);
      if (i === 2) addKey(rowEl, '⌫', 'Backspace', 'action');
      keyboardEl.appendChild(rowEl);
    }
  }

  function addKey(parent, label, value, extraClass) {
    const btn = document.createElement('button');
    btn.className = 'key' + (extraClass ? ' ' + extraClass : '');
    btn.textContent = label;
    btn.dataset.key = value;
    btn.type = 'button';
    btn.addEventListener('click', () => {
      onVirtualKey(value);
    });
    parent.appendChild(btn);
  }

  function onVirtualKey(value) {
    if (gameState !== states.playing) return;
    if (value === 'Enter') return submit();
    if (value === 'Backspace') return backspace();
    if (/^[a-z]$/.test(value)) typeLetter(value);
  }

  const keyBest = { absent: 0, present: 1, correct: 2 };
  function updateKeyboardStates(guess, result) {
    for (let i = 0; i < guess.length; i++) {
      const ch = guess[i];
      const res = result[i];
      const btn = keyboardEl.querySelector(`.key[data-key="${ch}"]`);
      if (!btn) continue;
      const prev = btn.getAttribute('data-state');
      if (!prev || keyBest[res] > keyBest[prev]) {
        btn.setAttribute('data-state', res);
      }
    }
  }

  function showPlayAgain() {
    playAgainEl.hidden = false;
  }

  function resetGame() {
    // reset state
    gameState = states.playing;
    answer = pickAnswer();
    row = 0;
    col = 0;
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) grid[r][c] = '';
    // rebuild UI
    buildBoard();
    buildKeyboard();
    setMessage('');
    infoEl.textContent = 'New word ready!';
    playAgainEl.hidden = true;
  }
})();


