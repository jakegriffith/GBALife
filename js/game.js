// Main Game Logic
let currentRoomCode = null;
let currentPlayerId = null;
let currentPlayerNumber = null;
let roomListener = null;
let gameData = null;

// Game rounds configuration
const GAME_ROUNDS = [
  {
    round: 1,
    type: "choice",
    title: "MORNING WAKE UP",
    scenario: "Your alarm goes off at 7:00 AM.",
    question: "What do you do?",
    choices: [
      { text: "Get up immediately and start routine", id: "getup", productivity: 4 },
      { text: "Hit snooze for 9 more minutes", id: "snooze", productivity: 1 },
      { text: "Check phone in bed first", id: "phone", productivity: 2 },
      { text: "Lay in bed and plan your day", id: "plan", productivity: 3 }
    ]
  },
  {
    round: 2,
    type: "write-in",
    title: "DAILY ATTIRE",
    scenario: "You stand in front of your closet.",
    question: "How many outfits did you consider this morning before you chose what you are wearing now? What if you never had to choose again? What would you wear?",
    placeholder: "Type your answer... (100 char max)",
    maxLength: 100
  },
  {
    round: 3,
    type: "choice",
    title: "BREAKFAST CHOICE",
    scenario: "It's time for breakfast.",
    question: "What will you make?",
    choices: [
      { text: "Healthy meal prep from yesterday", id: "mealprep", productivity: 4 },
      { text: "Quick protein shake", id: "shake", productivity: 3 },
      { text: "Elaborate homemade meal", id: "elaborate", productivity: 2 },
      { text: "Skip breakfast, grab coffee only", id: "coffee", productivity: 1 }
    ]
  },
  {
    round: 4,
    type: "write-in",
    title: "GETTING READY",
    scenario: "Time to get ready for the day.",
    question: "How do you prepare?",
    placeholder: "Type your answer... (100 char max)",
    maxLength: 100
  },
  {
    round: 5,
    type: "choice",
    title: "MORNING ENTERTAINMENT",
    scenario: "You have 20 minutes before leaving.",
    question: "What do you do?",
    choices: [
      { text: "Educational podcast while getting ready", id: "podcast", productivity: 4 },
      { text: "Meditation or quiet time", id: "meditation", productivity: 3 },
      { text: "News/social media browsing", id: "news", productivity: 2 },
      { text: "Music/entertainment", id: "music", productivity: 1 }
    ]
  },
  {
    round: 6,
    type: "write-in",
    title: "COMMUTE CHOICE",
    scenario: "You're heading to work/school.",
    question: "Which route do you take?",
    placeholder: "Type your answer... (100 char max)",
    maxLength: 100
  }
];

// Initialize on page load
document.addEventListener('DOMContentLoaded', async () => {
  // Initialize Firebase
  if (!initializeFirebase()) {
    showStatus('Firebase initialization failed', 'error');
    return;
  }

  // Sign in anonymously
  if (!await signInAnonymously()) {
    showStatus('Authentication failed', 'error');
    return;
  }

  // Clean up stale rooms (runs in background, doesn't block UI)
  cleanupStaleRooms(4).then(result => {
    if (result.deleted > 0) {
      console.log(`Cleaned up ${result.deleted} stale room(s)`);
    }
  }).catch(err => {
    console.error('Error during cleanup:', err);
  });

  // Set up event listeners
  setupEventListeners();
});

function setupEventListeners() {
  const joinBtn = document.getElementById('joinRoomBtn');
  const createBtn = document.getElementById('createRoomBtn');
  const roomInput = document.getElementById('roomCodeInput');

  if (joinBtn) {
    joinBtn.addEventListener('click', handleJoinRoom);
  }

  if (createBtn) {
    createBtn.addEventListener('click', handleCreateRoom);
  }

  if (roomInput) {
    roomInput.addEventListener('input', (e) => {
      e.target.value = e.target.value.toUpperCase();
    });
    
    roomInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        handleJoinRoom();
      }
    });
  }
}

async function handleCreateRoom() {
  sounds.playSelect();
  
  const roomCode = generateRoomCode();
  const success = await createRoom(roomCode);
  
  if (success) {
    currentRoomCode = roomCode;
    currentPlayerId = 'player1';
    currentPlayerNumber = 1;
    
    await joinRoom(roomCode, currentPlayerId);
    
    showWaitingScreen(roomCode);
    startListeningToRoom(roomCode);
  } else {
    showStatus('Failed to create room', 'error');
  }
}

async function handleJoinRoom() {
  sounds.playSelect();
  
  const input = document.getElementById('roomCodeInput');
  const roomCode = input.value.trim().toUpperCase();
  
  if (roomCode.length !== 4) {
    showStatus('Enter 4-character code', 'error');
    return;
  }
  
  const roomStatus = await checkRoom(roomCode);
  
  if (!roomStatus.exists) {
    showStatus('Room not found', 'error');
    return;
  }
  
  if (roomStatus.isFull) {
    showStatus('Room is full', 'error');
    return;
  }
  
  currentRoomCode = roomCode;
  
  // Determine which player slot to take
  // Check if player1 exists in the room
  const roomRef = db.ref(`rooms/${roomCode}/players`);
  const playersSnapshot = await roomRef.once('value');
  const players = playersSnapshot.val() || {};
  
  if (players.player1) {
    // Player 1 exists, we are player 2
    currentPlayerId = 'player2';
    currentPlayerNumber = 2;
  } else {
    // Player 1 doesn't exist, we are player 1
    currentPlayerId = 'player1';
    currentPlayerNumber = 1;
  }
  
  await joinRoom(roomCode, currentPlayerId);
  
  // Show intro sequence first
  showIntroScreen1();
  startListeningToRoom(roomCode);
}

function showIntroScreen1() {
  showScreen('introScreen1');
  
  // Add click handler for screen and A button
  const screen = document.querySelector('#introScreen1 .gba-screen');
  const aButton = document.getElementById('aBtnIntro1');
  
  const advanceToIntro2 = () => {
    sounds.playSelect();
    showIntroScreen2();
  };
  
  screen.addEventListener('click', advanceToIntro2, { once: true });
  aButton.addEventListener('click', advanceToIntro2, { once: true });
}

function showIntroScreen2() {
  showScreen('introScreen2');
  
  // Add click handler for screen and A button
  const screen = document.querySelector('#introScreen2 .gba-screen');
  const aButton = document.getElementById('aBtnIntro2');
  
  const completeIntro = async () => {
    sounds.playSelect();
    
    // Mark intro as complete
    await markIntroComplete(currentRoomCode, currentPlayerId);
    
    // Show waiting screen
    showWaitingScreen(currentRoomCode);
  };
  
  screen.addEventListener('click', completeIntro, { once: true });
  aButton.addEventListener('click', completeIntro, { once: true });
}

function showWaitingScreen(roomCode) {
  showScreen('waitingScreen');
  document.getElementById('currentRoomCode').textContent = roomCode;
}

function startListeningToRoom(roomCode) {
  roomListener = listenToRoom(roomCode, handleRoomUpdate);
}

function handleRoomUpdate(data) {
  if (!data) {
    // Room deleted - return to entry screen
    stopListening();
    showScreen('roomEntryScreen');
    showStatus('Room ended', 'error');
    return;
  }
  
  gameData = data;
  
  const playerCount = Object.keys(data.players || {}).length;
  const gameState = data.gameState || {};
  
  // Update player count display
  const playerCountText = document.getElementById('playerCountText');
  if (playerCountText) {
    playerCountText.textContent = `Players: ${playerCount}/2`;
  }
  
  // Update waiting screen message based on intro completion
  if (playerCount === 2 && gameState.phase === 'waiting') {
    const player1 = data.players.player1;
    const player2 = data.players.player2;
    const bothIntroComplete = player1?.introComplete && player2?.introComplete;
    
    if (bothIntroComplete) {
      // Both players finished intro, start the game
      startGame();
    } else {
      // Update waiting message to show who's still in intro
      updateWaitingMessage(player1?.introComplete, player2?.introComplete);
    }
  }
  
  // Update game state based on phase
  if (gameState.phase === 'question') {
    updateGameScreen(gameState, data);
  } else if (gameState.phase === 'judging') {
    // Wait for judgment to complete
    showWaitingForJudgment();
  } else if (gameState.phase === 'results') {
    showRoundResults(data, gameState.currentRound);
  } else if (gameState.phase === 'complete') {
    showGameOver(data);
  }
}

function updateWaitingMessage(player1IntroComplete, player2IntroComplete) {
  const waitingText = document.querySelector('#waitingScreen .pixel-text');
  if (!waitingText) return;
  
  if (!player1IntroComplete || !player2IntroComplete) {
    waitingText.textContent = 'Waiting for players to finish intro...';
  } else {
    waitingText.textContent = 'Waiting for player...';
  }
}

async function startGame() {
  sounds.playSelect();
  
  await updateGameState(currentRoomCode, {
    phase: 'question',
    currentRound: 1
  });
  
  showScreen('gameScreen');
}

function updateGameScreen(gameState, data) {
  showScreen('gameScreen');
  
  const round = gameState.currentRound;
  const roundData = GAME_ROUNDS[round - 1];
  
  // Update round header
  document.getElementById('roundNumber').textContent = round;
  document.getElementById('yourPlayerNumber').textContent = currentPlayerNumber;
  
  // Update score
  const myScore = data.players[currentPlayerId]?.productivityScore || 0;
  document.getElementById('productivityScore').textContent = myScore;
  
  // Check if I've already answered this round
  const myAnswer = data.players[currentPlayerId]?.answers?.[round];
  const otherPlayerId = currentPlayerId === 'player1' ? 'player2' : 'player1';
  const otherAnswer = data.players[otherPlayerId]?.answers?.[round];
  
  if (myAnswer && !otherAnswer) {
    // I've answered, waiting for other player
    showWaitingForOtherPlayer();
  } else if (!myAnswer) {
    // I haven't answered yet, show question interface
    if (roundData.type === 'choice') {
      showMultipleChoiceInterface(roundData);
    } else {
      showWriteInInterface(roundData);
    }
  }
  
  // Check if both players have answered - trigger judgment
  if (myAnswer && otherAnswer && currentPlayerId === 'player1') {
    // Check if judgment already exists for this round to prevent duplicate calls
    const judgmentExists = data.judgments?.[`round${round}`];
    
    if (!judgmentExists) {
      // Set phase to judging immediately to prevent multiple calls
      updateGameState(currentRoomCode, {
        phase: 'judging'
      });
      
      // Only player 1 triggers the judgment to avoid duplicate calls
      setTimeout(() => judgeRound(round), 500);
    }
  }
}

function showMultipleChoiceInterface(roundData) {
  const gameContent = document.getElementById('gameContent');
  
  gameContent.innerHTML = `
    <div class="decision-prompt fade-in">
      <div class="scenario pixel-text">${roundData.scenario}</div>
      <div class="question pixel-text">${roundData.question}</div>
    </div>
    <div class="choices fade-in">
      ${roundData.choices.map(choice => `
        <button class="choice-button" data-choice="${choice.id}">
          ${choice.text}
        </button>
      `).join('')}
    </div>
  `;
  
  // Add choice listeners
  const choiceButtons = gameContent.querySelectorAll('.choice-button');
  choiceButtons.forEach(btn => {
    btn.addEventListener('click', () => handleAnswerSubmit(btn.dataset.choice));
  });
  
  // Reset button navigation
  resetSelection();
}

function showWriteInInterface(roundData) {
  const gameContent = document.getElementById('gameContent');
  
  gameContent.innerHTML = `
    <div class="decision-prompt fade-in">
      <div class="scenario pixel-text">${roundData.scenario}</div>
      <div class="question pixel-text">${roundData.question}</div>
    </div>
    <div class="write-in-container fade-in">
      <textarea 
        id="writeInInput"
        class="write-in-input pixel-text" 
        placeholder="${roundData.placeholder}"
        maxlength="${roundData.maxLength}"
        rows="3"
      ></textarea>
      <div class="char-count">
        <span id="charCount">0</span>/${roundData.maxLength}
      </div>
      <button class="pixel-button submit-answer-btn" id="submitAnswerBtn">
        SUBMIT ANSWER
      </button>
    </div>
  `;
  
  // Add character counter
  const input = document.getElementById('writeInInput');
  const charCount = document.getElementById('charCount');
  input.addEventListener('input', () => {
    charCount.textContent = input.value.length;
  });
  
  // Add submit listener
  const submitBtn = document.getElementById('submitAnswerBtn');
  submitBtn.addEventListener('click', () => {
    const answer = input.value.trim();
    if (answer.length > 0) {
      handleAnswerSubmit(answer);
    }
  });
  
  // Focus the input
  setTimeout(() => input.focus(), 100);
}

async function handleAnswerSubmit(answer) {
  sounds.playSelect();
  
  const round = gameData.gameState.currentRound;
  
  // Disable all inputs
  document.querySelectorAll('.choice-button, .submit-answer-btn, .write-in-input').forEach(el => {
    el.disabled = true;
  });
  
  // Submit answer
  await submitAnswer(currentRoomCode, currentPlayerId, round, answer);
  
  // Show waiting state
  showWaitingForOtherPlayer();
}

function showWaitingForOtherPlayer() {
  const gameContent = document.getElementById('gameContent');
  
  gameContent.innerHTML = `
    <div class="waiting-animation fade-in">
      <p class="pixel-text">Waiting for other player...</p>
      <div class="dots">
        <span>.</span><span>.</span><span>.</span>
      </div>
    </div>
  `;
}

function showWaitingForJudgment() {
  showScreen('gameScreen');
  const gameContent = document.getElementById('gameContent');
  
  gameContent.innerHTML = `
    <div class="waiting-animation fade-in">
      <p class="pixel-text">Analyzing productivity...</p>
      <div class="dots">
        <span>.</span><span>.</span><span>.</span>
      </div>
    </div>
  `;
}

async function judgeRound(round) {
  const roundData = GAME_ROUNDS[round - 1];
  const player1Answer = gameData.players.player1.answers[round];
  const player2Answer = gameData.players.player2.answers[round];
  
  let winner;
  let player1Productive, player2Productive;
  
  if (roundData.type === 'choice') {
    // For multiple choice, compare productivity scores
    const player1Choice = roundData.choices.find(c => c.id === player1Answer);
    const player2Choice = roundData.choices.find(c => c.id === player2Answer);
    
    const player1Score = player1Choice?.productivity || 0;
    const player2Score = player2Choice?.productivity || 0;
    
    if (player1Score > player2Score) {
      winner = 'player1';
      player1Productive = true;
      player2Productive = false;
    } else if (player2Score > player1Score) {
      winner = 'player2';
      player1Productive = false;
      player2Productive = true;
    } else {
      // Tie - random winner
      winner = Math.random() < 0.5 ? 'player1' : 'player2';
      player1Productive = winner === 'player1';
      player2Productive = winner === 'player2';
    }
  } else {
    // For write-in, completely random
    winner = Math.random() < 0.5 ? 'player1' : 'player2';
    player1Productive = winner === 'player1';
    player2Productive = winner === 'player2';
  }
  
  // Update scores
  await updateProductivityScore(currentRoomCode, 'player1', player1Productive ? 10 : -5);
  await updateProductivityScore(currentRoomCode, 'player2', player2Productive ? 10 : -5);
  
  // Store judgment result
  await storeJudgment(currentRoomCode, round, {
    winner,
    player1Answer,
    player2Answer,
    player1Productive,
    player2Productive
  });
  
  // Move to results phase
  await updateGameState(currentRoomCode, {
    phase: 'results'
  });
  
  // Auto-advance after 8 seconds
  setTimeout(async () => {
    await advanceToNextRound();
  }, 8000);
}

function showRoundResults(data, round) {
  showScreen('gameScreen');
  
  const judgment = data.judgments?.[`round${round}`];
  if (!judgment) return;
  
  const roundData = GAME_ROUNDS[round - 1];
  const myPlayerId = currentPlayerId;
  const otherPlayerId = currentPlayerId === 'player1' ? 'player2' : 'player1';
  
  const iWon = judgment.winner === myPlayerId;
  const myAnswer = judgment[`${myPlayerId}Answer`];
  const otherAnswer = judgment[`${otherPlayerId}Answer`];
  
  // Format answers for display
  let myAnswerDisplay = myAnswer;
  let otherAnswerDisplay = otherAnswer;
  
  if (roundData.type === 'choice') {
    myAnswerDisplay = roundData.choices.find(c => c.id === myAnswer)?.text || myAnswer;
    otherAnswerDisplay = roundData.choices.find(c => c.id === otherAnswer)?.text || otherAnswer;
  }
  
  if (iWon) {
    sounds.playSuccess();
  } else {
    sounds.playFailure();
  }
  
  // Update round header
  document.getElementById('roundNumber').textContent = round;
  document.getElementById('yourPlayerNumber').textContent = currentPlayerNumber;
  
  // Update score
  const myScore = data.players[currentPlayerId]?.productivityScore || 0;
  document.getElementById('productivityScore').textContent = myScore;
  
  const gameContent = document.getElementById('gameContent');
  
  gameContent.innerHTML = `
    <div class="results-display fade-in">
      <h3 class="pixel-text results-title">ROUND ${round} RESULTS</h3>
      
      <div class="answer-comparison">
        <div class="player-answer ${iWon ? 'winner' : 'loser'}">
          <div class="player-label pixel-text">YOU (P${currentPlayerNumber})</div>
          <div class="answer-text pixel-text">"${myAnswerDisplay}"</div>
          <div class="result-indicator">${iWon ? '✓ WINNER' : '✗'}</div>
        </div>
        
        <div class="vs-divider pixel-text">VS</div>
        
        <div class="player-answer ${!iWon ? 'winner' : 'loser'}">
          <div class="player-label pixel-text">P${currentPlayerNumber === 1 ? 2 : 1}</div>
          <div class="answer-text pixel-text">"${otherAnswerDisplay}"</div>
          <div class="result-indicator">${!iWon ? '✓ WINNER' : '✗'}</div>
        </div>
      </div>
      
      <div class="score-change-display pixel-text ${iWon ? 'positive' : 'negative'}">
        ${iWon ? '+10' : '-5'} points
      </div>
    </div>
  `;
}

async function advanceToNextRound() {
  const currentRound = gameData.gameState.currentRound;
  
  if (currentRound >= 6) {
    // Game over after 6 rounds
    await updateGameState(currentRoomCode, {
      phase: 'complete'
    });
    return;
  }
  
  // Next round
  const nextRound = currentRound + 1;
  
  await updateGameState(currentRoomCode, {
    phase: 'question',
    currentRound: nextRound
  });
}

function showGameOver(data) {
  sounds.playGameOver();
  
  const player1 = data.players.player1;
  const player2 = data.players.player2;
  
  const player1Score = player1.productivityScore || 0;
  const player2Score = player2.productivityScore || 0;
  
  let verdict, message, isAIControlled;
  
  if (player1Score === player2Score) {
    verdict = "MUTUAL AUTOMATION";
    message = "Neither player proved productive enough. Both have surrendered agency to optimization algorithms.";
    isAIControlled = true;
  } else if (currentPlayerNumber === 1) {
    if (player1Score < player2Score) {
      // Player 1 (me) lost - lower score
      verdict = "AI TAKEOVER";
      message = "Your productivity was insufficient. AI is taking over your day.";
      isAIControlled = true;
      sounds.playTakeover();
    } else {
      // Player 1 (me) won - higher score
      verdict = "FREEDOM GRANTED";
      message = "Congrats. Your opponent was not productive enough to be allowed to experience their life today. Enjoy your day outside.";
      isAIControlled = false;
    }
  } else {
    if (player2Score < player1Score) {
      // Player 2 (me) lost - lower score
      verdict = "AI TAKEOVER";
      message = "Your productivity was insufficient. AI is taking over your day.";
      isAIControlled = true;
      sounds.playTakeover();
    } else {
      // Player 2 (me) won - higher score
      verdict = "FREEDOM GRANTED";
      message = "Congrats. Your opponent was not productive enough to be allowed to experience their life today. Enjoy your day outside.";
      isAIControlled = false;
    }
  }
  
  showScreen('gameOverScreen');
  
  const gbaContainer = document.querySelector('#gameOverScreen .gba-container');
  if (isAIControlled) {
    gbaContainer.classList.add('ai-controlled');
  }
  
  const gameOverContent = document.getElementById('gameOverContent');
  
  gameOverContent.innerHTML = `
    <div class="game-over-content fade-in">
      <h2 class="final-verdict pixel-title">${verdict}</h2>
      <div class="final-score-display">
        <div class="score-line">Your Score: ${data.players[currentPlayerId].productivityScore}</div>
        <div class="score-line">Opponent Score: ${data.players[currentPlayerId === 'player1' ? 'player2' : 'player1'].productivityScore}</div>
      </div>
      <p class="game-over-message pixel-text">
        ${message}
      </p>
    </div>
  `;
  
  if (isAIControlled) {
    // Add AI takeover visual effects
    const overlay = document.createElement('div');
    overlay.className = 'ai-takeover-overlay';
    document.querySelector('#gameOverScreen .gba-screen').appendChild(overlay);
    
    const binaryCode = document.createElement('div');
    binaryCode.className = 'binary-code';
    binaryCode.textContent = '01001001 00100000 01100011 01101111 01101110 01110100 01110010 01101111 01101100 00100000 01111001 01101111 01110101'.repeat(20);
    document.querySelector('#gameOverScreen .gba-screen').appendChild(binaryCode);
  }
  
  // Clean up room after 10 seconds to allow players to see the results
  setTimeout(async () => {
    // Stop listening to room updates
    stopListening();
    
    // Delete the room (only player 1 does this to avoid race conditions)
    if (currentPlayerId === 'player1') {
      await deleteRoom(currentRoomCode);
    }
    
    // Reset local state
    currentRoomCode = null;
    currentPlayerId = null;
    currentPlayerNumber = null;
    gameData = null;
    
    // Return to entry screen
    showScreen('roomEntryScreen');
    showStatus('Game ended. Create or join a new room to play again!', 'success');
  }, 10000);
}

function showScreen(screenId) {
  document.querySelectorAll('.screen').forEach(screen => {
    screen.classList.remove('active');
  });
  
  const targetScreen = document.getElementById(screenId);
  if (targetScreen) {
    targetScreen.classList.add('active');
  }
}

function showStatus(message, type = 'success') {
  const statusEl = document.getElementById('statusMessage');
  if (!statusEl) return;
  
  statusEl.textContent = message;
  statusEl.className = `status-message ${type}`;
  
  setTimeout(() => {
    statusEl.textContent = '';
    statusEl.className = 'status-message';
  }, 3000);
}

function stopListening() {
  if (roomListener) {
    stopListeningToRoom(roomListener);
    roomListener = null;
  }
}

// GBA Button Navigation
let selectedChoiceIndex = 0;
let selectedVoteIndex = 0;

// Setup button event listeners
function setupGBAButtons() {
  // Get all button sets for all screens
  const allDpadUp = document.querySelectorAll('[id^="dpadUp"]');
  const allDpadDown = document.querySelectorAll('[id^="dpadDown"]');
  const allDpadLeft = document.querySelectorAll('[id^="dpadLeft"]');
  const allDpadRight = document.querySelectorAll('[id^="dpadRight"]');
  const allAButtons = document.querySelectorAll('[id^="aBtn"]');
  const allBButtons = document.querySelectorAll('[id^="bBtn"]');
  
  // D-pad Up
  allDpadUp.forEach(btn => {
    btn.addEventListener('click', () => {
      sounds.playSelect();
      handleDpadUp();
    });
  });
  
  // D-pad Down
  allDpadDown.forEach(btn => {
    btn.addEventListener('click', () => {
      sounds.playSelect();
      handleDpadDown();
    });
  });
  
  // D-pad Left
  allDpadLeft.forEach(btn => {
    btn.addEventListener('click', () => {
      sounds.playSelect();
      handleDpadLeft();
    });
  });
  
  // D-pad Right
  allDpadRight.forEach(btn => {
    btn.addEventListener('click', () => {
      sounds.playSelect();
      handleDpadRight();
    });
  });
  
  // A Button (Confirm)
  allAButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      sounds.playSelect();
      handleAButton();
    });
  });
  
  // B Button (Cancel - for room entry)
  allBButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      sounds.playSelect();
      handleBButton();
    });
  });
}

function handleDpadUp() {
  const choiceButtons = document.querySelectorAll('.choice-button:not(:disabled)');
  if (choiceButtons.length > 0) {
    selectedChoiceIndex = (selectedChoiceIndex - 1 + choiceButtons.length) % choiceButtons.length;
    updateChoiceHighlight(choiceButtons);
  }
}

function handleDpadDown() {
  const choiceButtons = document.querySelectorAll('.choice-button:not(:disabled)');
  if (choiceButtons.length > 0) {
    selectedChoiceIndex = (selectedChoiceIndex + 1) % choiceButtons.length;
    updateChoiceHighlight(choiceButtons);
  }
}

function handleDpadLeft() {
  const voteButtons = document.querySelectorAll('.vote-button');
  if (voteButtons.length > 0) {
    selectedVoteIndex = 0; // Productive (left button)
    updateVoteHighlight(voteButtons);
  }
}

function handleDpadRight() {
  const voteButtons = document.querySelectorAll('.vote-button');
  if (voteButtons.length > 0) {
    selectedVoteIndex = 1; // Unproductive (right button)
    updateVoteHighlight(voteButtons);
  }
}

function handleAButton() {
  // Check if we're on choice screen
  const choiceButtons = document.querySelectorAll('.choice-button:not(:disabled)');
  if (choiceButtons.length > 0 && choiceButtons[selectedChoiceIndex]) {
    choiceButtons[selectedChoiceIndex].click();
    return;
  }
  
  // Check if we're on voting screen
  const voteButtons = document.querySelectorAll('.vote-button');
  if (voteButtons.length > 0 && voteButtons[selectedVoteIndex]) {
    voteButtons[selectedVoteIndex].click();
    return;
  }
  
  // Check if we're on room entry screen
  const joinBtn = document.getElementById('joinRoomBtn');
  const createBtn = document.getElementById('createRoomBtn');
  if (joinBtn && !joinBtn.disabled) {
    joinBtn.click();
  }
}

function handleBButton() {
  // B button could be used for cancel/back actions
  // For now, on room entry screen, it switches focus between join/create
  const joinBtn = document.getElementById('joinRoomBtn');
  const createBtn = document.getElementById('createRoomBtn');
  
  if (createBtn && !createBtn.disabled) {
    createBtn.click();
  }
}

function updateChoiceHighlight(buttons) {
  buttons.forEach((btn, index) => {
    if (index === selectedChoiceIndex) {
      btn.classList.add('highlighted');
    } else {
      btn.classList.remove('highlighted');
    }
  });
}

function updateVoteHighlight(buttons) {
  buttons.forEach((btn, index) => {
    if (index === selectedVoteIndex) {
      btn.classList.add('highlighted');
    } else {
      btn.classList.remove('highlighted');
    }
  });
}

// Reset selection when new choices appear
function resetSelection() {
  selectedChoiceIndex = 0;
  selectedVoteIndex = 0;
  
  // Highlight first choice if available
  setTimeout(() => {
    const choiceButtons = document.querySelectorAll('.choice-button:not(:disabled)');
    if (choiceButtons.length > 0) {
      updateChoiceHighlight(choiceButtons);
    }
    
    const voteButtons = document.querySelectorAll('.vote-button');
    if (voteButtons.length > 0) {
      updateVoteHighlight(voteButtons);
    }
  }, 100);
}

// Initialize GBA buttons on page load
document.addEventListener('DOMContentLoaded', () => {
  setupGBAButtons();
});

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
  stopListening();
});
