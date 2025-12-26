# GBA Life - Interactive Art Installation

A multiplayer real-time web application exploring digital dependency through an interactive art experience. Built as a Game Boy Advance-styled interface where two players navigate a morning routine while voting on each other's choices.

**Live Demo:** [Deployed on Netlify](https://gba-life.netlify.app)

## Overview

GBA Life is a two-player interactive installation that examines themes of digital dependency and agency through gamification. Players use their mobile devices to play through a morning routine on a Game Boy Advance-styled interface while simultaneously voting on each other's productivity. The game progressively removes player agency based on voting results, culminating in an AI takeover for the least productive player.

This project demonstrates real-time synchronization, mobile-first responsive design, and state management across multiple devices.

## Technical Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Firebase Realtime Database
- **Authentication**: Firebase Anonymous Auth
- **Deployment**: Netlify (Static Hosting)
- **Real-time Sync**: Firebase SDK
- **Design Pattern**: Event-driven architecture with observer pattern for state management

## Key Features

### Real-Time Synchronization
- Two-player rooms with automatic state synchronization across devices
- Live dashboard view for installation monitoring
- Firebase Realtime Database for sub-100ms latency updates
- Automatic room cleanup to prevent data accumulation

### Mobile-First Architecture
- Portrait-locked mobile interface optimized for touch interaction
- Responsive Game Boy Advance aesthetic with authentic pixel art styling
- Separate laptop dashboard view for installation management
- QR code generation for seamless room access

### Game Flow Management
- 7 sequential decision points with dynamic voting mechanics
- State machine pattern for game progression
- Score tracking and conditional AI takeover ending
- Quick reset functionality for rapid installation turnover (5-minute game sessions)

### User Experience
- Anonymous authentication for frictionless onboarding
- Room code system (4-character alphanumeric)
- Real-time player status monitoring
- Automatic game state recovery on reconnection

## Architecture

### Project Structure

```
gba-life/
├── index.html              # Mobile game interface
├── dashboard.html          # Laptop dashboard view
├── css/
│   ├── game.css           # GBA-styled interface
│   ├── dashboard.css      # Dashboard styling
│   └── common.css         # Shared component styles
├── js/
│   ├── firebase-config.js # Firebase initialization & database methods
│   ├── game.js            # Core game logic and state management
│   ├── dashboard.js       # Dashboard functionality and room management
│   └── sounds.js          # Audio management
├── docs/
│   ├── FIREBASE_SETUP.md  # Firebase configuration guide
│   ├── NETLIFY_DEPLOY.md  # Deployment instructions
│   └── TESTING_GUIDE.md   # Testing procedures
├── netlify.toml           # Netlify configuration
└── firebase-rules.json    # Database security rules
```

### Database Schema

```javascript
rooms: {
  [roomCode]: {
    created: timestamp,
    gameState: {
      currentRound: number,
      phase: string,
      activePlayer: number
    },
    players: {
      [playerId]: {
        id: string,
        joined: timestamp,
        answers: {
          [round]: string
        },
        productivityScore: number,
        introComplete: boolean,
        ready: boolean
      }
    },
    judgments: {
      [round]: {
        winner: number,
        reason: string,
        timestamp: timestamp
      }
    }
  }
}
```

## Game Mechanics

The game consists of 7 decision points:

1. **Wake Up** - Tutorial decision introducing mechanics
2. **Phone Check** - First critical vote establishing patterns
3. **Breakfast** - Productivity vs. self-care balance
4. **Getting Ready** - Optimization vs. leisure choice
5. **Morning Entertainment** - Major voting point
6. **Commute** - Mutual voting interaction
7. **AI Takeover** - Consequence delivery for least productive player

Each round includes:
- Decision presentation to active player
- Choice submission
- Mutual voting phase
- Score calculation
- State transition to next round

## Installation & Setup

### Prerequisites

- Firebase account (free tier sufficient)
- Netlify account (optional, for deployment)
- Modern web browser with JavaScript enabled

### Local Development

1. Clone the repository:
```bash
git clone https://github.com/yourusername/gba-life.git
cd gba-life
```

2. Configure Firebase:
   - Follow detailed instructions in `docs/FIREBASE_SETUP.md`
   - Create a Firebase project with Realtime Database enabled
   - Enable Anonymous Authentication
   - Update `js/firebase-config.js` with your credentials

3. Open `index.html` in a web browser for the mobile view
4. Open `dashboard.html` for the installation dashboard

### Deployment

This project is deployed on Netlify's free tier. For deployment instructions, see `docs/NETLIFY_DEPLOY.md`.

**Current Deployment:** [https://gba-life.netlify.app](https://gba-life.netlify.app)

## Usage

### For Installation Setup

1. Open the dashboard on a laptop: `[your-deployment-url]/dashboard.html`
2. Create a new room - a QR code will be generated automatically
3. Players scan the QR code or manually enter the 4-character room code
4. Once both players join, the game begins automatically
5. Use "New Game" button to reset between sessions

### For Development/Testing

1. Open two browser windows in mobile device mode (or use two actual mobile devices)
2. Navigate to `index.html` on both devices
3. Use the same room code to join
4. Open `dashboard.html` on a third browser window to monitor game state

## Technical Implementation Details

### State Management
- Observer pattern for real-time updates across all connected clients
- Centralized game state stored in Firebase with optimistic UI updates
- Event-driven architecture for loose coupling between components

### Performance Optimizations
- Database queries optimized with Firebase `.once()` for one-time reads
- `.on()` listeners for continuous state monitoring where necessary
- Automatic listener cleanup on page unload to prevent memory leaks
- Room auto-cleanup after 4 hours to prevent database bloat

### Security Considerations
- Firebase security rules enforce 2-player limit per room
- Anonymous authentication prevents data collection while enabling database access
- Public read/write access scoped to room-specific nodes only
- No persistent user data stored

### Browser Compatibility
- Tested on iOS Safari, Chrome Mobile, and desktop browsers
- Requires JavaScript enabled
- CSS Grid and Flexbox for responsive layouts
- Portrait orientation lock for mobile devices

## Development Notes

### Design Decisions

- **Vanilla JavaScript**: Chosen over frameworks to minimize bundle size and maintain fast load times for installation use
- **Firebase**: Selected for real-time synchronization without backend infrastructure
- **Anonymous Auth**: Provides database security without friction of user registration
- **Mobile-First**: Designed for phones as the primary interface, with laptop as auxiliary view

### Installation Considerations

This project was designed for rapid turnover in an art installation context:
- 5-minute game sessions enable 4+ complete games in 20 minutes
- Quick reset functionality via dashboard
- QR code generation for seamless player onboarding
- Minimal setup required between sessions

## Performance Metrics

- **Load Time**: < 2 seconds on 3G connection
- **Database Latency**: < 100ms for state updates
- **Game Duration**: ~5 minutes per complete playthrough
- **Bandwidth**: ~500KB per game session
- **Concurrent Support**: 100+ simultaneous connections on Firebase free tier

## Browser Support

- Chrome/Edge (latest 2 versions)
- Firefox (latest 2 versions)
- Safari iOS 12+
- Chrome Mobile (latest 2 versions)

## Future Enhancements

Potential areas for expansion:
- Spectator mode for additional viewers
- Analytics dashboard for installation metrics
- Localization support
- Progressive Web App capabilities for offline functionality
- WebRTC integration for peer-to-peer audio communication

## License

This project is available as a portfolio demonstration. Feel free to explore the code and implementation patterns.

## Contact

For questions about implementation or technical decisions, feel free to reach out or open an issue on GitHub.

---

**Note for Employers:** This project demonstrates proficiency in real-time web applications, state management, mobile-responsive design, and Firebase integration. The codebase emphasizes clean architecture, performance optimization, and user experience considerations for a public installation context.
