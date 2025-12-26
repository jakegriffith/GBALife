// Firebase Configuration
// NOTE: These credentials are for the live demo deployment (https://gba-life.netlify.app)
// If you fork this project, create your own Firebase project and replace these values
// Follow docs/FIREBASE_SETUP.md for step-by-step instructions


const firebaseConfig = {
  apiKey: "AIzaSyCBYt8rK6260-MJPojbUDVlQbE8xDZgmCo",
  authDomain: "gba-life.firebaseapp.com",
  databaseURL: "https://gba-life-default-rtdb.firebaseio.com/",
  projectId: "gba-life",
  storageBucket: "gba-life.firebasestorage.app",
  messagingSenderId: "771025052003",
  appId: "1:771025052003:web:47f0d2dc3104ff8133f356"
};

// Initialize Firebase
let db;
let auth;

function initializeFirebase() {
  try {
    // Initialize Firebase app
    firebase.initializeApp(firebaseConfig);
    
    // Get database and auth references
    db = firebase.database();
    auth = firebase.auth();
    
    console.log('Firebase initialized successfully');
    return true;
  } catch (error) {
    console.error('Firebase initialization error:', error);
    return false;
  }
}

// Sign in anonymously
async function signInAnonymously() {
  try {
    await auth.signInAnonymously();
    console.log('Signed in anonymously');
    return true;
  } catch (error) {
    console.error('Anonymous sign-in error:', error);
    return false;
  }
}

// Generate random 4-character room code
function generateRoomCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

// Check if room exists and has space
async function checkRoom(roomCode) {
  try {
    const roomRef = db.ref(`rooms/${roomCode}`);
    const snapshot = await roomRef.once('value');
    
    if (!snapshot.exists()) {
      return { exists: false, playerCount: 0 };
    }
    
    const roomData = snapshot.val();
    const players = roomData.players || {};
    const playerCount = Object.keys(players).length;
    
    return { exists: true, playerCount, isFull: playerCount >= 2 };
  } catch (error) {
    console.error('Error checking room:', error);
    return { exists: false, playerCount: 0 };
  }
}

// Create new room
async function createRoom(roomCode) {
  try {
    const roomRef = db.ref(`rooms/${roomCode}`);
    await roomRef.set({
      created: firebase.database.ServerValue.TIMESTAMP,
      gameState: {
        currentRound: 0,
        phase: 'waiting',
        activePlayer: 1
      },
      players: {},
      votes: {}
    });
    return true;
  } catch (error) {
    console.error('Error creating room:', error);
    return false;
  }
}

// Join room as player
async function joinRoom(roomCode, playerId) {
  try {
    const roomRef = db.ref(`rooms/${roomCode}/players/${playerId}`);
    await roomRef.set({
      id: playerId,
      joined: firebase.database.ServerValue.TIMESTAMP,
      answers: {},  // Store answers as object with round keys
      productivityScore: 0,
      introComplete: false,  // Track intro completion
      ready: true
    });
    return true;
  } catch (error) {
    console.error('Error joining room:', error);
    return false;
  }
}

// Mark intro as complete
async function markIntroComplete(roomCode, playerId) {
  try {
    const playerRef = db.ref(`rooms/${roomCode}/players/${playerId}`);
    await playerRef.update({
      introComplete: true
    });
    return true;
  } catch (error) {
    console.error('Error marking intro complete:', error);
    return false;
  }
}

// Delete room (for reset)
async function deleteRoom(roomCode) {
  try {
    const roomRef = db.ref(`rooms/${roomCode}`);
    await roomRef.remove();
    console.log(`Room ${roomCode} deleted`);
    return true;
  } catch (error) {
    console.error('Error deleting room:', error);
    return false;
  }
}

// Listen for room changes
function listenToRoom(roomCode, callback) {
  const roomRef = db.ref(`rooms/${roomCode}`);
  roomRef.on('value', (snapshot) => {
    if (snapshot.exists()) {
      callback(snapshot.val());
    } else {
      callback(null);
    }
  });
  return roomRef;
}

// Stop listening to room
function stopListeningToRoom(roomRef) {
  if (roomRef) {
    roomRef.off();
  }
}

// Update game state
async function updateGameState(roomCode, updates) {
  try {
    const gameStateRef = db.ref(`rooms/${roomCode}/gameState`);
    await gameStateRef.update(updates);
    return true;
  } catch (error) {
    console.error('Error updating game state:', error);
    return false;
  }
}

// Submit player answer (replaces submitChoice)
async function submitAnswer(roomCode, playerId, round, answer) {
  try {
    const answerRef = db.ref(`rooms/${roomCode}/players/${playerId}/answers/${round}`);
    await answerRef.set(answer);
    return true;
  } catch (error) {
    console.error('Error submitting answer:', error);
    return false;
  }
}

// Store judgment result
async function storeJudgment(roomCode, round, judgment) {
  try {
    const judgmentRef = db.ref(`rooms/${roomCode}/judgments/round${round}`);
    await judgmentRef.set({
      ...judgment,
      timestamp: firebase.database.ServerValue.TIMESTAMP
    });
    return true;
  } catch (error) {
    console.error('Error storing judgment:', error);
    return false;
  }
}

// Update productivity score (simplified - no more vote tracking)
async function updateProductivityScore(roomCode, playerId, scoreChange) {
  try {
    const playerRef = db.ref(`rooms/${roomCode}/players/${playerId}`);
    const snapshot = await playerRef.once('value');
    const playerData = snapshot.val();
    
    const newScore = (playerData.productivityScore || 0) + scoreChange;
    
    await playerRef.update({
      productivityScore: newScore
    });
    
    return { newScore };
  } catch (error) {
    console.error('Error updating productivity score:', error);
    return null;
  }
}

// Clean up stale rooms (older than specified hours)
async function cleanupStaleRooms(maxAgeHours = 4) {
  try {
    const roomsRef = db.ref('rooms');
    const snapshot = await roomsRef.once('value');
    
    if (!snapshot.exists()) {
      return { deleted: 0, error: null };
    }
    
    const rooms = snapshot.val();
    const now = Date.now();
    const maxAge = maxAgeHours * 60 * 60 * 1000; // Convert hours to milliseconds
    let deletedCount = 0;
    
    for (const [roomCode, roomData] of Object.entries(rooms)) {
      if (roomData.created) {
        const roomAge = now - roomData.created;
        
        if (roomAge > maxAge) {
          await deleteRoom(roomCode);
          deletedCount++;
          console.log(`Deleted stale room: ${roomCode} (age: ${Math.floor(roomAge / 1000 / 60)} minutes)`);
        }
      }
    }
    
    return { deleted: deletedCount, error: null };
  } catch (error) {
    console.error('Error cleaning up stale rooms:', error);
    return { deleted: 0, error: error.message };
  }
}
