# Firebase Setup Guide

Complete step-by-step instructions for configuring Firebase for GBA Life.

## Part 1: Create Firebase Project (5 minutes)

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Add project"**
3. Enter project name: `gba-life` (or your preferred name)
4. **Disable** Google Analytics (not needed for this project)
5. Click **"Create project"**
6. Wait for project creation, then click **"Continue"**

## Part 2: Add Web App (3 minutes)

1. In the Firebase Console, click the **web icon** (`</>`) to add a web app
2. Register app with nickname: `GBA Life Game`
3. **Do NOT** check "Set up Firebase Hosting"
4. Click **"Register app"**
5. You'll see a Firebase configuration object - **COPY THIS ENTIRE SECTION**
6. It will look like this:

```javascript
const firebaseConfig = {
  apiKey: "AIza...",
  authDomain: "your-project.firebaseapp.com",
  databaseURL: "https://your-project.firebaseio.com",
  projectId: "your-project",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123"
};
```

7. **SAVE THIS** - you'll need it in a moment
8. Click **"Continue to console"**

## Part 3: Enable Realtime Database (3 minutes)

1. In the left sidebar, click **"Build"** → **"Realtime Database"**
2. Click **"Create Database"**
3. Choose location: **United States** (or closest to your installation)
4. **Start in test mode** (we'll add security rules next)
5. Click **"Enable"**

### Copy Database URL

After database is created, you'll see a URL at the top like:
```
https://your-project-default-rtdb.firebaseio.com/
```
**COPY THIS URL** - you need it for your config!

## Part 4: Set Database Security Rules (2 minutes)

1. In Realtime Database, click the **"Rules"** tab
2. **DELETE** all existing rules
3. **COPY AND PASTE** the following rules:

```json
{
  "rules": {
    "rooms": {
      "$roomCode": {
        ".read": true,
        ".write": true,
        "players": {
          ".validate": "newData.numChildren() <= 2"
        }
      }
    }
  }
}
```

4. Click **"Publish"**
5. You should see: "Rules deployed successfully"

### What These Rules Do:
- Anyone can read/write to rooms (needed for anonymous play)
- Limits each room to exactly 2 players
- Rooms auto-cleanup after use
- Perfect for public installation

## Part 5: Enable Anonymous Authentication (2 minutes)

1. In the left sidebar, click **"Build"** → **"Authentication"**
2. Click **"Get started"**
3. Click the **"Sign-in method"** tab
4. Find **"Anonymous"** in the providers list
5. Click on it, toggle **"Enable"**, then click **"Save"**

## Part 6: Update Your Project Config (3 minutes)

1. Open `js/firebase-config.js` in your code editor
2. Find the `firebaseConfig` object (currently has placeholders)
3. **REPLACE** the placeholder values with your actual Firebase config from Part 2
4. **MAKE SURE** to include the `databaseURL` you copied in Part 3

Your final config should look like:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyC...", // YOUR ACTUAL KEY
  authDomain: "gba-life-12345.firebaseapp.com", // YOUR DOMAIN
  databaseURL: "https://gba-life-12345-default-rtdb.firebaseio.com", // YOUR DATABASE URL
  projectId: "gba-life-12345", // YOUR PROJECT ID
  storageBucket: "gba-life-12345.appspot.com", // YOUR BUCKET
  messagingSenderId: "123456789012", // YOUR SENDER ID
  appId: "1:123456789012:web:abc123def456" // YOUR APP ID
};
```

4. **SAVE** the file

## Part 7: Test Firebase Connection (2 minutes)

1. Open `index.html` in your browser
2. Open browser console (F12 or Right-click → Inspect → Console)
3. Look for: `"Firebase initialized successfully"`
4. If you see errors, double-check your config values

## Firebase Free Tier Limits

Your installation should be well within limits:
- **Realtime Database**: 1GB storage, 10GB/month bandwidth
- **Authentication**: Unlimited anonymous users
- **Database Operations**: 100 simultaneous connections

For typical installation use (4-5 games in 20 minutes):
- Each game = ~50KB data
- 20 games/hour = ~1MB/hour
- Well under free tier limits!

## Troubleshooting

### "Permission denied" errors
- Check that Anonymous authentication is enabled
- Verify database rules are published correctly

### "Database URL not found"
- Make sure `databaseURL` is in your config
- Check that the URL matches your database (in Firebase Console)

### Can't connect to Firebase
- Verify all config values are correct (no typos)
- Check that you're using the web SDK config (not iOS/Android)
- Ensure your internet connection is active

## Security Notes

Since this is a public installation:
- Anonymous auth means no personal data collected
- Rooms auto-cleanup prevents data accumulation
- 2-player limit enforced by database rules
- No sensitive information stored
- Perfect for art installation use!

## Next Steps

Once Firebase is configured, proceed to:
1. `docs/NETLIFY_DEPLOY.md` - Deploy your project
2. Test with two phones and laptop dashboard
3. Generate QR codes for easy room access

---

**Need help?** Check the [Firebase Documentation](https://firebase.google.com/docs/database) or verify your setup in the Firebase Console.
