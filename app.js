// ============================================
// 數字 1A2B 遊戲邏輯 - 現代化版
// ============================================

(function () {
  'use strict';

  // ---- 遊戲狀態 ----
  let currentLevel = 4;        // 3, 4, 5, 或 6
  let targetNumbers = [];      // 答案陣列 [digit, digit, ...]
  let currentGuess = [];       // 目前輸入的數字
  let guessHistory = [];       // 猜測歷史 [{guess, a}]
  let gameWon = false;
  let focusedIndex = null;     // 目前點選修改的索引

  // ---- 鍵盤配置 (數字鍵盤) ----
  const KEYBOARD_LAYOUT = [
    ['1', '2', '3'],
    ['4', '5', '6'],
    ['7', '8', '9'],
    ['0']
  ];

  // ---- DOM 元素 ----
  const $ = (id) => document.getElementById(id);

  // ---- 初始化 ----
  function init() {
    renderLevelSelect();
    bindEvents();
    loadNotes();
  }

  // ---- 渲染難度選擇畫面 ----
  function renderLevelSelect() {
    $('game-screen').classList.add('hidden');
    $('level-select').classList.remove('hidden');
    $('win-overlay').classList.add('hidden');
  }

  // ---- 開始遊戲 ----
  function startGame(level) {
    currentLevel = level;
    targetNumbers = generateRandomUnique(level);
    
    currentGuess = new Array(level).fill(null);
    guessHistory = [];
    gameWon = false;
    focusedIndex = 0; // 預設聚焦第一個

    $('level-select').classList.add('hidden');
    $('game-screen').classList.remove('hidden');
    $('win-overlay').classList.add('hidden');

    $('current-level-display').textContent = `${level} 個數字`;
    $('guess-counter').textContent = '第 0 次猜測';

    renderKeyboard();
    renderGuessInput();
    renderHistory();
    
    console.log('答案 (Debug):', targetNumbers.join(''));
  }

  // ---- 產生不重複隨機數 ----
  function generateRandomUnique(count) {
    const nums = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    const result = [];
    for (let i = 0; i < count; i++) {
        const randomIndex = Math.floor(Math.random() * nums.length);
        result.push(nums[randomIndex]);
        nums.splice(randomIndex, 1);
    }
    return result;
  }

  // ---- 渲染鍵盤 ----
  function renderKeyboard() {
    const container = $('keyboard');
    container.innerHTML = '';

    KEYBOARD_LAYOUT.forEach(row => {
      const rowDiv = document.createElement('div');
      rowDiv.className = 'keyboard-row';

      row.forEach(digit => {
        const keyBtn = document.createElement('button');
        keyBtn.className = 'key-btn';
        keyBtn.dataset.digit = digit;

        const symbolSpan = document.createElement('span');
        symbolSpan.className = 'key-symbol';
        symbolSpan.textContent = digit;

        keyBtn.appendChild(symbolSpan);
        keyBtn.addEventListener('click', () => handleInput(parseInt(digit)));
        rowDiv.appendChild(keyBtn);
      });
      container.appendChild(rowDiv);
    });

    // 功能鍵列
    const actionRow = document.createElement('div');
    actionRow.className = 'keyboard-row action-row';

    const backspaceBtn = document.createElement('button');
    backspaceBtn.className = 'key-btn action-key backspace-key';
    backspaceBtn.innerHTML = '<span class="key-symbol">⌫</span>';
    backspaceBtn.addEventListener('click', handleBackspace);

    const submitBtn = document.createElement('button');
    submitBtn.className = 'key-btn action-key submit-key';
    submitBtn.innerHTML = '<span class="key-symbol">✓</span><span class="key-label">送出</span>';
    submitBtn.addEventListener('click', handleSubmit);

    actionRow.appendChild(backspaceBtn);
    actionRow.appendChild(submitBtn);
    container.appendChild(actionRow);
  }

  // ---- 渲染猜測輸入區 ----
  function renderGuessInput() {
    const container = $('guess-input');
    container.innerHTML = '';

    for (let i = 0; i < currentLevel; i++) {
      const slot = document.createElement('div');
      slot.className = 'guess-slot';
      
      if (currentGuess[i] !== null) {
        slot.textContent = currentGuess[i];
        slot.classList.add('filled');
      }

      if (i === focusedIndex) {
        slot.classList.add('focused');
      }

      slot.addEventListener('click', () => {
        focusedIndex = i;
        renderGuessInput();
      });

      container.appendChild(slot);
    }
  }

  // ---- 渲染歷史記錄 ----
  function renderHistory() {
    const container = $('guess-history');
    container.innerHTML = '';

    if (guessHistory.length === 0) {
      const emptyMsg = document.createElement('div');
      emptyMsg.className = 'empty-history';
      emptyMsg.innerHTML = '<span class="empty-icon">🎯</span><p>開始猜測吧！數字不會重複</p>';
      container.appendChild(emptyMsg);
      return;
    }

    guessHistory.forEach((entry, index) => {
      const row = document.createElement('div');
      row.className = 'history-row';

      const numCol = document.createElement('div');
      numCol.className = 'history-num';
      numCol.textContent = `#${index + 1}`;

      const symbolsCol = document.createElement('div');
      symbolsCol.className = 'history-symbols';

      entry.guess.forEach((digit, dIndex) => {
        const span = document.createElement('span');
        span.className = 'history-symbol';
        span.textContent = digit;
        
        // 不再標示個別對錯，維持中性樣式
        span.classList.add('symbol-neutral');
        
        symbolsCol.appendChild(span);
      });

      const resultCol = document.createElement('div');
      resultCol.className = 'history-result';
      resultCol.innerHTML = `<span class="result-a">${entry.a} 個對</span>`;

      row.appendChild(numCol);
      row.appendChild(symbolsCol);
      row.appendChild(resultCol);
      container.appendChild(row);
    });

    container.scrollTop = container.scrollHeight;
  }

  // ---- 處理輸入 ----
  function handleInput(digit) {
    if (gameWon) return;

    // 將數字放入目前聚焦的位置
    currentGuess[focusedIndex] = digit;
    
    // 自動跳到下一個位置 (環狀或到底停止)
    if (focusedIndex < currentLevel - 1) {
        focusedIndex++;
    }

    renderGuessInput();
    animateSlot(focusedIndex - 1 >= 0 ? focusedIndex - 1 : currentLevel - 1);
  }

  function handleBackspace() {
    if (gameWon) return;
    
    // 清除目前位置的內容，並往回跳一格
    if (currentGuess[focusedIndex] !== null) {
        currentGuess[focusedIndex] = null;
    } else if (focusedIndex > 0) {
        focusedIndex--;
        currentGuess[focusedIndex] = null;
    }
    
    renderGuessInput();
  }

  function handleSubmit() {
    if (gameWon) return;

    // 檢查是否填滿
    if (currentGuess.includes(null)) {
      showToast(`請輸入 ${currentLevel} 個數字！`);
      shakeInput();
      return;
    }

    // 檢查是否重複數字 (使用者要求數字不能重複)
    const unique = new Set(currentGuess);
    if (unique.size !== currentLevel) {
        showToast('數字不能重複輸入！');
        shakeInput();
        return;
    }

    // 計算符合的數量 (A)
    let a = 0;
    currentGuess.forEach((digit, index) => {
      if (targetNumbers[index] === digit) {
        a++;
      }
    });

    guessHistory.push({
      guess: [...currentGuess],
      a: a
    });

    $('guess-counter').textContent = `第 ${guessHistory.length} 次猜測`;

    if (a === currentLevel) {
      gameWon = true;
      setTimeout(showWinScreen, 600);
    }

    // 重置目前輸入與聚焦
    currentGuess = new Array(currentLevel).fill(null);
    focusedIndex = 0;

    renderKeyboard();
    renderGuessInput();
    renderHistory();
  }

  // ---- 獲勝畫面 ----
  function showWinScreen() {
    const overlay = $('win-overlay');
    overlay.classList.remove('hidden');
    $('win-attempts').textContent = `共用了 ${guessHistory.length} 次猜測`;
    createConfetti();
  }

  // ---- 其他功能 ----
  function animateSlot(index) {
    const slots = document.querySelectorAll('.guess-slot');
    if (slots[index]) {
      slots[index].classList.add('pop');
      setTimeout(() => slots[index].classList.remove('pop'), 200);
    }
  }

  function shakeInput() {
    $('guess-input').classList.add('shake');
    setTimeout(() => $('guess-input').classList.remove('shake'), 500);
  }

  function showToast(message) {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();
    const toast = document.createElement('div');
    toast.className = 'toast toast-show';
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => {
        toast.classList.remove('toast-show');
        setTimeout(() => toast.remove(), 300);
    }, 2000);
  }

  function createConfetti() {
    const container = $('confetti-container');
    container.innerHTML = '';
    const emojis = ['🎉', '🎊', '✨', '🌟', '🎯'];
    for (let i = 0; i < 50; i++) {
        const p = document.createElement('div');
        p.className = 'confetti-piece';
        p.textContent = emojis[Math.floor(Math.random() * emojis.length)];
        p.style.left = Math.random() * 100 + '%';
        p.style.animationDuration = (Math.random() * 2 + 2) + 's';
        p.style.fontSize = (Math.random() * 20 + 10) + 'px';
        container.appendChild(p);
    }
  }

  // ---- 事件與註記 ----
  function bindEvents() {
    document.querySelectorAll('.level-btn').forEach(btn => {
      btn.addEventListener('click', () => startGame(parseInt(btn.dataset.level)));
    });

    $('restart-btn').addEventListener('click', renderLevelSelect);
    $('replay-btn').addEventListener('click', () => startGame(currentLevel));
    $('win-replay-btn').addEventListener('click', () => startGame(currentLevel));
    $('win-change-level-btn').addEventListener('click', renderLevelSelect);
    $('rules-toggle').addEventListener('click', () => $('rules-panel').classList.toggle('hidden'));

    $('game-notes').addEventListener('input', (e) => {
        localStorage.setItem('game_1a2b_notes', e.target.value);
    });

    // 鍵盤輸入與送出鍵盤支援
    document.addEventListener('keydown', (e) => {
        if ($('game-screen').classList.contains('hidden')) return;
        if (gameWon) return;

        if (e.key >= '0' && e.key <= '9') {
            handleInput(parseInt(e.key));
        } else if (e.key === 'Backspace') {
            handleBackspace();
        } else if (e.key === 'Enter') {
            handleSubmit();
        }
    });
  }

  function loadNotes() {
    const saved = localStorage.getItem('game_1a2b_notes');
    if (saved) $('game-notes').value = saved;
  }

  document.addEventListener('DOMContentLoaded', init);
})();
