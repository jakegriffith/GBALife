// Simplified Dashboard Logic
let currentRoomCode = null;
let roomListener = null;

// Initialize on page load
document.addEventListener('DOMContentLoaded', async () => {
  // Initialize Firebase
  if (!initializeFirebase()) {
    console.error('Firebase initialization failed');
    return;
  }

  // Sign in anonymously
  if (!await signInAnonymously()) {
    console.error('Authentication failed');
    return;
  }

  // Set up event listeners
  setupEventListeners();
  
  // Start with a new game
  handleNewGame();
});

function setupEventListeners() {
  const newGameBtn = document.getElementById('newGameBtn');

  if (newGameBtn) {
    newGameBtn.addEventListener('click', handleNewGame);
  }
}

async function handleNewGame() {
  // Clean up existing room
  if (currentRoomCode && roomListener) {
    await deleteRoom(currentRoomCode);
    stopListeningToRoom(roomListener);
  }

  // Generate new room
  const roomCode = generateRoomCode();
  const success = await createRoom(roomCode);

  if (success) {
    currentRoomCode = roomCode;
    
    // Update UI
    updateRoomDisplay(roomCode);
    
    // Start listening
    roomListener = listenToRoom(roomCode, handleRoomUpdate);
    
    // Reset UI
    resetDashboardUI();
  } else {
    console.error('Failed to create room');
  }
}

function updateRoomDisplay(roomCode) {
  const roomCodeDisplay = document.getElementById('dashboardRoomCode');
  if (roomCodeDisplay) {
    roomCodeDisplay.textContent = roomCode;
  }
}

function handleRoomUpdate(data) {
  if (!data) {
    // Room deleted externally
    console.log('Room deleted');
    return;
  }

  const playerCount = Object.keys(data.players || {}).length;
  const gameState = data.gameState || {};

  // Update status text
  updateStatus(playerCount, gameState);
  
  // Update player scores
  updatePlayerScores(data);
  
  // Update game status
  updateGameStatus(gameState);
}

function updateStatus(playerCount, gameState) {
  const statusText = document.getElementById('statusText');
  const playersStatus = document.getElementById('playersStatus');
  const playersIndicator = document.getElementById('playersIndicator');
  const gameIndicator = document.getElementById('gameIndicator');

  // Update player count
  if (playersStatus) {
    playersStatus.textContent = `${playerCount}/2 PLAYERS`;
  }

  // Update player indicator LED
  if (playersIndicator) {
    if (playerCount === 2) {
      playersIndicator.classList.add('active');
    } else {
      playersIndicator.classList.remove('active');
    }
  }

  // Update status text
  if (statusText) {
    if (playerCount === 0) {
      statusText.textContent = 'AWAITING PLAYERS...';
    } else if (playerCount === 1) {
      statusText.textContent = 'WAITING FOR PLAYER 2...';
    } else if (gameState.phase === 'complete') {
      statusText.textContent = 'GAME COMPLETE';
    } else if (gameState.phase === 'waiting') {
      statusText.textContent = 'PLAYERS READY';
    } else {
      statusText.textContent = 'GAME IN PROGRESS';
    }
  }

  // Update game indicator LED
  if (gameIndicator) {
    if (playerCount === 2 && gameState.phase !== 'waiting') {
      gameIndicator.classList.add('active');
    } else {
      gameIndicator.classList.remove('active');
    }
  }
}

function updatePlayerScores(data) {
  const player1Score = data.players?.player1?.productivityScore || 0;
  const player2Score = data.players?.player2?.productivityScore || 0;

  // Update score values
  const player1ScoreEl = document.getElementById('player1Score');
  const player2ScoreEl = document.getElementById('player2Score');
  
  if (player1ScoreEl) {
    player1ScoreEl.textContent = player1Score;
  }
  
  if (player2ScoreEl) {
    player2ScoreEl.textContent = player2Score;
  }

  // Update score bars (max score typically 60 for 6 rounds * 10 points)
  const maxScore = 60;
  const player1Percent = Math.min((player1Score / maxScore) * 100, 100);
  const player2Percent = Math.min((player2Score / maxScore) * 100, 100);

  const player1ScoreBar = document.getElementById('player1ScoreBar');
  const player2ScoreBar = document.getElementById('player2ScoreBar');

  if (player1ScoreBar) {
    player1ScoreBar.style.width = `${player1Percent}%`;
  }

  if (player2ScoreBar) {
    player2ScoreBar.style.width = `${player2Percent}%`;
  }
}

function updateGameStatus(gameState) {
  const gamePhaseStatus = document.getElementById('gamePhaseStatus');
  const currentRoundStatus = document.getElementById('currentRoundStatus');

  // Update phase
  if (gamePhaseStatus) {
    const phaseNames = {
      'waiting': 'WAITING',
      'question': 'ANSWERING',
      'judging': 'JUDGING',
      'results': 'RESULTS',
      'complete': 'COMPLETE'
    };
    gamePhaseStatus.textContent = phaseNames[gameState.phase] || 'WAITING';
  }

  // Update round
  if (currentRoundStatus) {
    currentRoundStatus.textContent = `${gameState.currentRound || 0}/6`;
  }
}

function resetDashboardUI() {
  // Reset scores
  const player1Score = document.getElementById('player1Score');
  const player2Score = document.getElementById('player2Score');
  
  if (player1Score) player1Score.textContent = '0';
  if (player2Score) player2Score.textContent = '0';

  // Reset score bars
  const player1ScoreBar = document.getElementById('player1ScoreBar');
  const player2ScoreBar = document.getElementById('player2ScoreBar');
  
  if (player1ScoreBar) player1ScoreBar.style.width = '0%';
  if (player2ScoreBar) player2ScoreBar.style.width = '0%';

  // Reset status
  const gamePhaseStatus = document.getElementById('gamePhaseStatus');
  const currentRoundStatus = document.getElementById('currentRoundStatus');
  
  if (gamePhaseStatus) gamePhaseStatus.textContent = 'WAITING';
  if (currentRoundStatus) currentRoundStatus.textContent = '0/6';

  // Reset indicators
  const playersIndicator = document.getElementById('playersIndicator');
  const gameIndicator = document.getElementById('gameIndicator');
  
  if (playersIndicator) playersIndicator.classList.remove('active');
  if (gameIndicator) gameIndicator.classList.remove('active');
}

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
  if (roomListener) {
    stopListeningToRoom(roomListener);
  }
});
