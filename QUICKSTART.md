# Quick Start Guide

Get GBA Life running in 15 minutes!

## Step 1: Configure Firebase (5 min)

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create new project: `gba-life`
3. Add web app, copy config
4. Enable Realtime Database
5. Enable Anonymous Authentication
6. Copy database rules from `firebase-rules.json`

**Update Your Config:**
Open `js/firebase-config.js` and replace placeholder values with your Firebase config.

## Step 2: Deploy to Netlify (3 min)

1. Go to [Netlify](https://app.netlify.com/)
2. Drag entire project folder to "Deploy manually"
3. Wait 30 seconds for deployment
4. Your site is live!

## Step 3: Test (5 min)

1. **Laptop**: Open `your-site.netlify.app/dashboard.html`
2. **Phone 1**: Scan QR code or enter room code
3. **Phone 2**: Scan QR code or enter room code
4. **Play**: Make choices, vote, complete game
5. **Reset**: Click "START NEW GAME" on dashboard

## Step 4: Installation Setup (2 min)

For your art installation:
- Keep laptop dashboard open
- Display QR code for participants
- Click "START NEW GAME" between rounds
- Each game takes ~5 minutes

---

## Troubleshooting

**Firebase not working?**
- Check you updated `js/firebase-config.js` with real credentials
- Verify Anonymous Auth is enabled
- Confirm Database Rules are published

**Can't join room?**
- Make sure room code is correct (4 characters)
- Check that only 2 players are trying to join
- Refresh and try again

**Dashboard not updating?**
- Check browser console for errors
- Verify Firebase config is correct
- Ensure database rules allow read/write

---

## Ready to Go!

Your interactive art installation is ready. Participants will:
1. Scan QR code on their phones
2. Play through 7 morning routine decisions
3. Vote on each other's productivity
4. Experience AI takeover ending

**The thematic payoff:** The "winner" maintains autonomy only by judging their peer harshly enough. The cost of freedom is mutual surveillance.

Have a successful installation! 🎮
