const themes = {
    animals: ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐔', '🐧', '🐦', '🐤', '🦆', '🦅', '🦉', '🦇', '🐺', '🐗', '🐴', '🦄', '🐝', '🐛', '🦋', '🐌', '🐞'],
    emoji: ['😀', '😁', '😂', '🤣', '😃', '😄', '😅', '😆', '😉', '😊', '😋', '😎', '😍', '😘', '🥰', '😗', '😙', '🤗', '🤩', '🤔', '🤨', '😐', '😑', '😶', '🙄', '😏', '😣', '😥', '😮', '🤐', '😯', '😪'],
    flags: ['🇰🇷', '🇺🇸', '🇯🇵', '🇨🇳', '🇬🇧', '🇫🇷', '🇩🇪', '🇮🇹', '🇪🇸', '🇧🇷', '🇨🇦', '🇦🇺', '🇮🇳', '🇷🇺', '🇲🇽', '🇳🇱', '🇸🇪', '🇨🇭', '🇵🇱', '🇹🇷', '🇦🇷', '🇸🇦', '🇿🇦', '🇳🇿', '🇸🇬', '🇹🇭', '🇻🇳', '🇵🇭', '🇮🇩', '🇲🇾', '🇪🇬', '🇬🇷']
};

const allEmojis = [
    '🎮', '🎯', '🎪', '🎨', '🎭', '🎰', '🎲', '🎳', '🎴', '🃏',
    '🏆', '🏅', '🥇', '🥈', '🥉', '⚽', '🏀', '🏈', '⚾', '🎾',
    '🍎', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓', '🍒', '🍑', '🥝',
    '🌸', '🌺', '🌻', '🌹', '🌷', '🌼', '💐', '🌿', '🍀', '🌵',
    '🚗', '🚕', '🚌', '🚎', '🏎️', '🚓', '🚑', '🚒', '✈️', '🚀'
];

const tmiList = [
    '기억력 게임은 뇌의 해마를 자극하여 기억력 향상에 도움이 됩니다!',
    '짝 맞추기 게임은 집중력과 주의력을 높이는 데 효과적입니다.',
    '매일 10분의 두뇌 게임이 인지 기능 향상에 도움이 됩니다.',
    '카드를 뒤집을 때 위치를 이미지로 기억하면 더 쉽습니다!',
    '연속으로 맞추면 콤보 보너스가 쌓여요!',
    '힌트는 어려울 때만 사용하면 점수를 더 많이 얻을 수 있어요.',
    '엔드리스 모드에서 라운드 3부터 난이도가 올라갑니다!',
    '컬렉션을 완성하면 특별한 보상이 있을지도...?',
    '빠른 클리어보다 정확한 매칭이 점수에 더 유리합니다.',
    '이 게임은 아이들의 기억력 발달에도 좋습니다!',
    '최고 기록에 도전해보세요! 리더보드에 이름을 올려보세요.',
    '같은 자리의 카드를 계속 실수하면 한 번 멈추고 생각해보세요.'
];

let gameState = {
    mode: 'classic',
    theme: 'animals',
    gridSize: 4,
    cards: [],
    flippedCards: [],
    matchedPairs: 0,
    moves: 0,
    timer: 0,
    timerInterval: null,
    isGameActive: false,
    hints: 3,
    currentRound: 1,
    totalScore: 0,
    combo: 1,
    consecutiveMatches: 0,
    unlockedEmojis: [],
    savedGame: null
};

function $(id) { return document.getElementById(id); }
function $$(selector) { return document.querySelectorAll(selector); }

const flipSound = $('flipSound');
const matchSound = $('matchSound');
const winSound = $('winSound');

function init() {
    loadData();
    setupEventListeners();
    checkSavedGame();
    updateEndlessHighScores();
}

function loadData() {
    const saved = localStorage.getItem('unlockedEmojis');
    gameState.unlockedEmojis = saved ? JSON.parse(saved) : [];
    
    const savedGame = localStorage.getItem('savedGame');
    gameState.savedGame = savedGame ? JSON.parse(savedGame) : null;
}

function saveData() {
    localStorage.setItem('unlockedEmojis', JSON.stringify(gameState.unlockedEmojis));
}

function checkSavedGame() {
    const continueBtn = $('continueBtn');
    if (gameState.savedGame) {
        continueBtn.style.display = 'flex';
    } else {
        continueBtn.style.display = 'none';
    }
}

function setupEventListeners() {
    $$('.lang-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            $$('.lang-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            if (typeof setLanguage === 'function') {
                setLanguage(btn.dataset.lang);
            }
        });
    });

    $$('.menu-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const mode = btn.dataset.mode;
            if (mode === 'classic') {
                showScreen('classicSetupScreen');
            } else if (mode === 'endless') {
                showScreen('endlessSetupScreen');
            } else if (mode === 'collection') {
                renderCollection();
                showScreen('collectionScreen');
            }
        });
    });

    $('continueBtn')?.addEventListener('click', loadSavedGame);

    $('classicBackBtn')?.addEventListener('click', () => showScreen('mainMenuScreen'));
    $('endlessBackBtn')?.addEventListener('click', () => showScreen('mainMenuScreen'));
    $('collectionBackBtn')?.addEventListener('click', () => showScreen('mainMenuScreen'));

    $$('.option-card[data-theme]').forEach(card => {
        card.addEventListener('click', () => {
            $$('.option-card[data-theme]').forEach(c => c.classList.remove('active'));
            card.classList.add('active');
            gameState.theme = card.dataset.theme;
        });
    });

    $$('.option-card[data-size]').forEach(card => {
        card.addEventListener('click', () => {
            $$('.option-card[data-size]').forEach(c => c.classList.remove('active'));
            card.classList.add('active');
            gameState.gridSize = parseInt(card.dataset.size);
        });
    });

    $('startClassicBtn')?.addEventListener('click', () => startGame('classic'));
    $('startEndlessBtn')?.addEventListener('click', () => startGame('endless'));

    $('hintBtn')?.addEventListener('click', useHint);
    $('pauseBtn')?.addEventListener('click', pauseGame);
    $('exitBtn')?.addEventListener('click', confirmExit);

    $('resumeBtn')?.addEventListener('click', resumeGame);
    $('saveBtn')?.addEventListener('click', saveGame);
    $('quitBtn')?.addEventListener('click', quitToMenu);

    $('nextRoundBtn')?.addEventListener('click', startNextRound);

    $('playAgainBtn')?.addEventListener('click', playAgain);
    $('submitScoreBtn')?.addEventListener('click', submitScore);
    $('backToMenuBtn')?.addEventListener('click', quitToMenu);

    $('menuLeaderboard')?.addEventListener('click', showLeaderboard);
    $('menuHowToPlay')?.addEventListener('click', showHowToPlay);
    $('menuSettings')?.addEventListener('click', showSettings);

    $$('.close').forEach(btn => {
        btn.addEventListener('click', () => {
            btn.closest('.modal').classList.remove('show');
        });
    });
}

function showScreen(screenId) {
    $$('.screen').forEach(s => s.classList.remove('active'));
    $(screenId)?.classList.add('active');
}

function startGame(mode) {
    gameState.mode = mode;
    
    if (mode === 'endless') {
        gameState.currentRound = 1;
        gameState.totalScore = 0;
        gameState.combo = 1;
        gameState.gridSize = 4;
    }
    
    showLoadingScreen(() => {
        resetGame();
        createCards();
        showScreen('gameScreen');
        updateGameUI();
        gameState.isGameActive = true;
        startTimer();
    });
}

function showLoadingScreen(callback) {
    showScreen('loadingScreen');
    
    const tmi = tmiList[Math.floor(Math.random() * tmiList.length)];
    $('tmiText').textContent = tmi;
    
    const loadingFill = $('loadingFill');
    let progress = 0;
    
    const interval = setInterval(() => {
        progress += Math.random() * 15 + 5;
        if (progress >= 100) {
            progress = 100;
            clearInterval(interval);
            setTimeout(callback, 300);
        }
        loadingFill.style.width = progress + '%';
    }, 150);
}

function resetGame() {
    clearInterval(gameState.timerInterval);
    gameState.cards = [];
    gameState.flippedCards = [];
    gameState.matchedPairs = 0;
    gameState.moves = 0;
    gameState.timer = 0;
    gameState.isGameActive = false;
    gameState.consecutiveMatches = 0;
    gameState.hints = gameState.mode === 'endless' ? 3 : 3;
    
    $('moves').textContent = '0';
    $('timer').textContent = '0:00';
    $('hints').textContent = gameState.hints;
    $('gameBoard').innerHTML = '';
}

function updateGameUI() {
    const isEndless = gameState.mode === 'endless';
    
    $('roundStat').style.display = isEndless ? 'flex' : 'none';
    $('scoreStat').style.display = isEndless ? 'flex' : 'none';
    $('comboStat').style.display = isEndless ? 'flex' : 'none';
    
    if (isEndless) {
        $('currentRound').textContent = gameState.currentRound;
        $('totalScore').textContent = gameState.totalScore.toLocaleString();
        $('combo').textContent = 'x' + gameState.combo;
    }
}

function createCards() {
    const pairsNeeded = (gameState.gridSize * gameState.gridSize) / 2;
    const selectedTheme = themes[gameState.theme];
    const selectedSymbols = selectedTheme.slice(0, pairsNeeded);
    
    const cardPairs = [...selectedSymbols, ...selectedSymbols];
    const shuffled = cardPairs.sort(() => Math.random() - 0.5);
    
    const gameBoard = $('gameBoard');
    gameBoard.className = `game-board grid-${gameState.gridSize}`;
    
    shuffled.forEach((symbol, index) => {
        const card = createCardElement(symbol, index);
        gameBoard.appendChild(card);
        gameState.cards.push(card);
    });
}

function createCardElement(symbol, index) {
    const card = document.createElement('div');
    card.className = 'card';
    card.dataset.symbol = symbol;
    card.dataset.index = index;
    
    const cardFront = document.createElement('div');
    cardFront.className = 'card-front';
    cardFront.textContent = '?';
    
    const cardBack = document.createElement('div');
    cardBack.className = 'card-back';
    cardBack.textContent = symbol;
    
    card.appendChild(cardFront);
    card.appendChild(cardBack);
    card.addEventListener('click', () => flipCard(card));
    
    return card;
}

function flipCard(card) {
    if (!gameState.isGameActive) return;
    if (card.classList.contains('flipped') || card.classList.contains('matched')) return;
    if (gameState.flippedCards.length >= 2) return;
    
    playSound(flipSound);
    card.classList.add('flipped');
    gameState.flippedCards.push(card);
    
    if (gameState.flippedCards.length === 2) {
        gameState.moves++;
        $('moves').textContent = gameState.moves;
        checkMatch();
    }
}

function checkMatch() {
    const [card1, card2] = gameState.flippedCards;
    const isMatch = card1.dataset.symbol === card2.dataset.symbol;
    
    if (isMatch) {
        gameState.consecutiveMatches++;
        
        if (gameState.mode === 'endless') {
            const basePoints = 100 * gameState.currentRound;
            const comboBonus = gameState.consecutiveMatches * 10;
            const points = (basePoints + comboBonus) * gameState.combo;
            gameState.totalScore += points;
            
            if (gameState.consecutiveMatches >= 3) {
                gameState.combo = Math.min(gameState.combo + 1, 5);
            }
            
            updateGameUI();
            showFloatingScore(card1, `+${points}`);
        }
        
        setTimeout(() => {
            card1.classList.add('matched');
            card2.classList.add('matched');
            playSound(matchSound);
            gameState.matchedPairs++;
            gameState.flippedCards = [];
            
            const totalPairs = (gameState.gridSize * gameState.gridSize) / 2;
            if (gameState.matchedPairs === totalPairs) {
                if (gameState.mode === 'endless') {
                    endRound();
                } else {
                    endGame();
                }
            }
        }, 400);
    } else {
        gameState.consecutiveMatches = 0;
        if (gameState.mode === 'endless') {
            gameState.combo = 1;
            updateGameUI();
        }
        
        setTimeout(() => {
            card1.classList.add('shake');
            card2.classList.add('shake');
            
            setTimeout(() => {
                card1.classList.remove('flipped', 'shake');
                card2.classList.remove('flipped', 'shake');
                gameState.flippedCards = [];
            }, 400);
        }, 600);
    }
}

function showFloatingScore(card, text) {
    const floating = document.createElement('div');
    floating.textContent = text;
    floating.style.cssText = `
        position: absolute; top: 50%; left: 50%;
        transform: translate(-50%, -50%);
        font-size: 1.2em; font-weight: 900;
        color: #ffd700; text-shadow: 2px 2px 4px rgba(0,0,0,0.5);
        pointer-events: none; z-index: 100;
        animation: floatUp 1s ease forwards;
    `;
    
    card.style.position = 'relative';
    card.appendChild(floating);
    setTimeout(() => floating.remove(), 1000);
}

function startTimer() {
    gameState.timerInterval = setInterval(() => {
        gameState.timer++;
        const min = Math.floor(gameState.timer / 60);
        const sec = gameState.timer % 60;
        $('timer').textContent = `${min}:${sec.toString().padStart(2, '0')}`;
    }, 1000);
}

function pauseGame() {
    if (!gameState.isGameActive) return;
    
    clearInterval(gameState.timerInterval);
    gameState.isGameActive = false;
    
    $('pauseTime').textContent = $('timer').textContent;
    $('pauseMoves').textContent = gameState.moves;
    
    $('pauseModal').classList.add('show');
}

function resumeGame() {
    $('pauseModal').classList.remove('show');
    gameState.isGameActive = true;
    startTimer();
}

function saveGame() {
    const savedData = {
        mode: gameState.mode,
        theme: gameState.theme,
        gridSize: gameState.gridSize,
        moves: gameState.moves,
        timer: gameState.timer,
        hints: gameState.hints,
        currentRound: gameState.currentRound,
        totalScore: gameState.totalScore,
        combo: gameState.combo,
        matchedIndices: gameState.cards
            .filter(c => c.classList.contains('matched'))
            .map(c => parseInt(c.dataset.index)),
        cardSymbols: gameState.cards.map(c => c.dataset.symbol),
        timestamp: Date.now()
    };
    
    localStorage.setItem('savedGame', JSON.stringify(savedData));
    gameState.savedGame = savedData;
    
    showNotification('게임이 저장되었습니다!');
    $('pauseModal').classList.remove('show');
    quitToMenu();
}

function loadSavedGame() {
    if (!gameState.savedGame) return;
    
    const saved = gameState.savedGame;
    gameState.mode = saved.mode;
    gameState.theme = saved.theme;
    gameState.gridSize = saved.gridSize;
    gameState.currentRound = saved.currentRound || 1;
    gameState.totalScore = saved.totalScore || 0;
    gameState.combo = saved.combo || 1;
    
    showLoadingScreen(() => {
        gameState.moves = saved.moves;
        gameState.timer = saved.timer;
        gameState.hints = saved.hints;
        gameState.cards = [];
        gameState.flippedCards = [];
        gameState.matchedPairs = 0;
        
        const gameBoard = $('gameBoard');
        gameBoard.className = `game-board grid-${gameState.gridSize}`;
        gameBoard.innerHTML = '';
        
        saved.cardSymbols.forEach((symbol, index) => {
            const card = createCardElement(symbol, index);
            if (saved.matchedIndices.includes(index)) {
                card.classList.add('flipped', 'matched');
                gameState.matchedPairs++;
            }
            gameBoard.appendChild(card);
            gameState.cards.push(card);
        });
        
        $('moves').textContent = gameState.moves;
        const min = Math.floor(gameState.timer / 60);
        const sec = gameState.timer % 60;
        $('timer').textContent = `${min}:${sec.toString().padStart(2, '0')}`;
        $('hints').textContent = gameState.hints;
        
        showScreen('gameScreen');
        updateGameUI();
        gameState.isGameActive = true;
        startTimer();
        
        localStorage.removeItem('savedGame');
        gameState.savedGame = null;
        checkSavedGame();
    });
}

function confirmExit() {
    if (gameState.moves > 0) {
        pauseGame();
    } else {
        quitToMenu();
    }
}

function quitToMenu() {
    clearInterval(gameState.timerInterval);
    gameState.isGameActive = false;
    
    $$('.modal').forEach(m => m.classList.remove('show'));
    showScreen('mainMenuScreen');
    checkSavedGame();
}

function useHint() {
    if (!gameState.isGameActive || gameState.hints <= 0) {
        if (gameState.hints <= 0) showNotification('힌트가 없습니다!');
        return;
    }
    
    const unmatchedCards = gameState.cards.filter(card => 
        !card.classList.contains('matched') && !card.classList.contains('flipped')
    );
    
    if (unmatchedCards.length < 2) return;
    
    const randomCard = unmatchedCards[Math.floor(Math.random() * unmatchedCards.length)];
    const pairCard = unmatchedCards.find(card => 
        card !== randomCard && card.dataset.symbol === randomCard.dataset.symbol
    );
    
    if (pairCard) {
        randomCard.classList.add('hint-glow');
        pairCard.classList.add('hint-glow');
        
        setTimeout(() => {
            randomCard.classList.remove('hint-glow');
            pairCard.classList.remove('hint-glow');
        }, 2000);
        
        gameState.hints--;
        $('hints').textContent = gameState.hints;
    }
}

function endRound() {
    clearInterval(gameState.timerInterval);
    playSound(winSound);
    
    const timeBonus = Math.max(0, 300 - gameState.timer * 2);
    const comboBonus = (gameState.combo - 1) * 50;
    const baseScore = gameState.currentRound * 500;
    const roundTotal = baseScore + timeBonus + comboBonus;
    
    gameState.totalScore += roundTotal;
    
    const unlockedEmoji = unlockNewEmoji();
    
    $('roundBaseScore').textContent = baseScore.toLocaleString();
    $('roundTimeBonus').textContent = '+' + timeBonus.toLocaleString();
    $('roundComboBonus').textContent = '+' + comboBonus.toLocaleString();
    $('roundTotalScore').textContent = roundTotal.toLocaleString();
    
    if (unlockedEmoji) {
        $('unlockSection').style.display = 'block';
        $('unlockedEmoji').textContent = unlockedEmoji;
    } else {
        $('unlockSection').style.display = 'none';
    }
    
    $('roundModal').classList.add('show');
    saveEndlessHighScore();
}

function startNextRound() {
    $('roundModal').classList.remove('show');
    
    gameState.currentRound++;
    
    if (gameState.currentRound <= 3) {
        gameState.gridSize = 4;
    } else if (gameState.currentRound <= 6) {
        gameState.gridSize = 6;
    } else {
        gameState.gridSize = 8;
    }
    
    gameState.hints = Math.min(gameState.hints + 1, 5);
    
    resetGame();
    createCards();
    updateGameUI();
    gameState.isGameActive = true;
    startTimer();
}

function endGame() {
    clearInterval(gameState.timerInterval);
    gameState.isGameActive = false;
    playSound(winSound);
    
    const score = calculateScore();
    saveBestScore(score);
    
    const unlockedEmoji = unlockNewEmoji();
    
    $('finalTime').textContent = $('timer').textContent;
    $('finalMoves').textContent = gameState.moves;
    $('finalScore').textContent = score.toLocaleString();
    
    if (unlockedEmoji) {
        $('completeUnlockSection').style.display = 'block';
        $('completeUnlockedEmoji').textContent = unlockedEmoji;
    } else {
        $('completeUnlockSection').style.display = 'none';
    }
    
    setTimeout(() => {
        $('completeModal').classList.add('show');
    }, 500);
}

function calculateScore() {
    const baseScore = 10000;
    const movePenalty = gameState.moves * 10;
    const timePenalty = gameState.timer * 5;
    const hintPenalty = (3 - gameState.hints) * 100;
    const difficultyBonus = (gameState.gridSize - 4) * 500;
    return Math.max(0, baseScore - movePenalty - timePenalty - hintPenalty + difficultyBonus);
}

function saveBestScore(score) {
    const key = `best-${gameState.theme}-${gameState.gridSize}`;
    const currentBest = localStorage.getItem(key);
    
    if (!currentBest || score > parseInt(currentBest)) {
        localStorage.setItem(key, score);
    }
}

function saveEndlessHighScore() {
    const currentHighRound = parseInt(localStorage.getItem('endlessHighRound') || '0');
    const currentHighScore = parseInt(localStorage.getItem('endlessHighScore') || '0');
    
    if (gameState.currentRound > currentHighRound) {
        localStorage.setItem('endlessHighRound', gameState.currentRound);
    }
    if (gameState.totalScore > currentHighScore) {
        localStorage.setItem('endlessHighScore', gameState.totalScore);
    }
    
    updateEndlessHighScores();
}

function updateEndlessHighScores() {
    const highRound = localStorage.getItem('endlessHighRound') || '-';
    const highScore = localStorage.getItem('endlessHighScore');
    
    if ($('endlessHighRound')) {
        $('endlessHighRound').textContent = highRound;
    }
    if ($('endlessHighScore')) {
        $('endlessHighScore').textContent = highScore ? parseInt(highScore).toLocaleString() : '-';
    }
}

function unlockNewEmoji() {
    const locked = allEmojis.filter(e => !gameState.unlockedEmojis.includes(e));
    if (locked.length === 0) return null;
    
    const newEmoji = locked[Math.floor(Math.random() * locked.length)];
    gameState.unlockedEmojis.push(newEmoji);
    saveData();
    return newEmoji;
}

function renderCollection() {
    const grid = $('collectionGrid');
    grid.innerHTML = '';
    
    allEmojis.forEach(emoji => {
        const item = document.createElement('div');
        item.className = 'collection-item';
        
        if (gameState.unlockedEmojis.includes(emoji)) {
            item.classList.add('unlocked');
            item.textContent = emoji;
        } else {
            item.classList.add('locked');
            item.textContent = '🔒';
        }
        
        grid.appendChild(item);
    });
    
    $('unlockedCount').textContent = gameState.unlockedEmojis.length;
    $('totalEmojis').textContent = allEmojis.length;
    
    const progress = (gameState.unlockedEmojis.length / allEmojis.length) * 100;
    $('collectionProgress').style.width = `${progress}%`;
}

function playAgain() {
    $('completeModal').classList.remove('show');
    startGame(gameState.mode);
}

function submitScore() {
    const name = prompt('닉네임을 입력하세요:');
    if (!name || !name.trim()) return;
    
    const score = parseInt($('finalScore').textContent.replace(/,/g, ''));
    const entry = {
        name: name.trim(),
        score: score,
        difficulty: gameState.gridSize === 4 ? '쉬움' : gameState.gridSize === 6 ? '보통' : '어려움',
        mode: gameState.mode,
        date: new Date().toISOString()
    };
    
    let leaderboard = JSON.parse(localStorage.getItem('leaderboard') || '[]');
    leaderboard.push(entry);
    leaderboard.sort((a, b) => b.score - a.score);
    leaderboard = leaderboard.slice(0, 100);
    localStorage.setItem('leaderboard', JSON.stringify(leaderboard));
    
    showNotification('점수가 등록되었습니다!');
    $('completeModal').classList.remove('show');
    showLeaderboard();
}

function showLeaderboard() {
    const leaderboard = JSON.parse(localStorage.getItem('leaderboard') || '[]');
    
    $('modalTitle').textContent = '🏆 리더보드';
    
    if (leaderboard.length === 0) {
        $('modalBody').innerHTML = '<p style="text-align:center;color:#888;">아직 기록이 없습니다!</p>';
    } else {
        let html = '<div style="max-height:350px;overflow-y:auto;">';
        html += '<table style="width:100%;border-collapse:collapse;">';
        html += '<tr style="background:#667eea;color:white;"><th style="padding:10px;">순위</th><th style="padding:10px;">이름</th><th style="padding:10px;">점수</th></tr>';
        
        leaderboard.slice(0, 20).forEach((entry, i) => {
            const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : '';
            html += `<tr style="background:${i % 2 ? '#f8f9ff' : 'white'};">
                <td style="padding:10px;text-align:center;">${medal} ${i + 1}</td>
                <td style="padding:10px;">${entry.name}</td>
                <td style="padding:10px;text-align:center;font-weight:bold;color:#ffa502;">${entry.score.toLocaleString()}</td>
            </tr>`;
        });
        
        html += '</table></div>';
        $('modalBody').innerHTML = html;
    }
    
    $('modal').classList.add('show');
}

function showHowToPlay() {
    $('modalTitle').textContent = '❓ 플레이 방법';
    $('modalBody').innerHTML = `
        <p><strong>🎮 클래식 모드</strong></p>
        <ul>
            <li>카드를 클릭하여 뒤집으세요</li>
            <li>같은 그림의 카드 2개를 찾으세요</li>
            <li>모든 짝을 찾으면 게임 완료!</li>
        </ul>
        <p><strong>🔥 엔드리스 모드</strong></p>
        <ul>
            <li>라운드를 클리어하며 점수를 쌓으세요</li>
            <li>연속 매칭으로 콤보 배율 증가 (최대 x5)</li>
            <li>3라운드마다 난이도가 올라갑니다</li>
            <li>매 라운드 새 이모지를 해제할 수 있어요!</li>
        </ul>
        <p><strong>💡 팁</strong></p>
        <ul>
            <li>힌트 버튼으로 짝을 찾을 수 있어요</li>
            <li>일시정지로 게임을 저장할 수 있어요</li>
        </ul>
    `;
    $('modal').classList.add('show');
}

function showSettings() {
    $('modalTitle').textContent = '⚙️ 설정';
    $('modalBody').innerHTML = `
        <div style="text-align:center;">
            <p style="margin-bottom:20px;">설정 옵션</p>
            <button onclick="resetAllData()" style="padding:15px 30px;background:#ff6b6b;color:white;border:none;border-radius:10px;cursor:pointer;font-weight:bold;">
                🗑️ 모든 데이터 초기화
            </button>
        </div>
    `;
    $('modal').classList.add('show');
}

function resetAllData() {
    if (confirm('모든 게임 데이터를 삭제하시겠습니까?\n(기록, 컬렉션, 저장된 게임 모두 삭제됩니다)')) {
        localStorage.clear();
        gameState.unlockedEmojis = [];
        gameState.savedGame = null;
        checkSavedGame();
        updateEndlessHighScores();
        $('modal').classList.remove('show');
        showNotification('데이터가 초기화되었습니다!');
    }
}

function showNotification(message) {
    const existing = document.querySelector('.notification');
    if (existing) existing.remove();
    
    const notif = document.createElement('div');
    notif.className = 'notification';
    notif.textContent = message;
    notif.style.cssText = `
        position: fixed; top: 20px; left: 50%;
        transform: translateX(-50%);
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white; padding: 15px 30px;
        border-radius: 15px; font-weight: bold;
        z-index: 3000; box-shadow: 0 10px 30px rgba(0,0,0,0.3);
        animation: slideDown 0.3s ease;
    `;
    
    document.body.appendChild(notif);
    setTimeout(() => notif.remove(), 2500);
}

function playSound(audio) {
    if (audio) {
        audio.currentTime = 0;
        audio.play().catch(() => {});
    }
}

const style = document.createElement('style');
style.textContent = `
    @keyframes slideDown {
        from { transform: translate(-50%, -100%); opacity: 0; }
        to { transform: translate(-50%, 0); opacity: 1; }
    }
    @keyframes floatUp {
        0% { opacity: 1; transform: translate(-50%, -50%); }
        100% { opacity: 0; transform: translate(-50%, -150%); }
    }
`;
document.head.appendChild(style);

document.addEventListener('DOMContentLoaded', init);
