# Testing Guide for GBA Life Installation

Complete guide to testing your interactive art installation before deploying.

## Prerequisites

- Firebase configured (see `FIREBASE_SETUP.md`)
- Project deployed to Netlify (see `NETLIFY_DEPLOY.md`)
- Two mobile devices (phones/tablets)
- One laptop for dashboard
- All devices on same network (optional but helpful)

## Test Setup

### 1. Open Dashboard (Laptop)

1. Navigate to: `your-site.netlify.app/dashboard.html`
2. Verify you see:
   - "START NEW GAME" button
   - A 4-character room code displayed
   - A QR code
   - Player URL field
   - Status showing "Waiting for players..."

### 2. Connect First Player (Phone 1)

**Option A: Scan QR Code**
1. Open camera app on phone
2. Point at QR code on dashboard
3. Tap notification to open link

**Option B: Manual Entry**
1. Navigate to: `your-site.netlify.app`
2. Enter the 4-character room code shown on dashboard
3. Tap "JOIN ROOM"

**Expected Result:**
- Phone shows "Waiting for player..." screen
- Dashboard shows "1/2 Players"
- Dashboard status: "Waiting for second player..."

### 3. Connect Second Player (Phone 2)

Repeat same process as Phone 1 (scan QR or enter code)

**Expected Result:**
- Both phones show "ROUND 1/7"
- Game starts automatically
- Dashboard shows "2/2 Players"
- Dashboard status: "Game in progress"

## Gameplay Testing

### Round 1: Morning Wake Up (Tutorial)

**Player 1's Phone:**
- Should see: "Your alarm goes off at 7:00 AM"
- Two choices: "Get up immediately" / "Hit snooze"
- Tap one choice
- Should hear button sound effect

**Player 2's Phone:**
- Should show: "Player 1 is making their choice..."
- Once P1 chooses: Shows P1's choice
- Vote: "PRODUCTIVE" or "UNPRODUCTIVE"
- Should hear vote sound effect

**Both Phones:**
- Show vote result (✓ or ✗)
- Display score change (+10 or -5)
- Auto-advance to Round 2 after 2.5 seconds

**Dashboard:**
- Shows both GBA screens updating
- Displays current round (1/7)
- Shows active player
- Updates productivity scores
- Adds vote to history

### Round 2-6: Continue Testing

Alternate between players each round:
- Round 2: Player 2 makes choice, Player 1 votes
- Round 3: Player 1 makes choice, Player 2 votes
- Continue pattern...

**Test Variations:**

1. **Vote Productive:**
   - Score increases by +10
   - Agency meter stays green
   - Player continues normally

2. **Vote Unproductive:**
   - Score decreases by -5
   - Agency meter starts decreasing
   - Warning appears after 2 unproductive votes

3. **Multiple Unproductive Votes:**
   - After 2 votes: Yellow warning "PRODUCTIVITY QUESTIONED"
   - After 3 votes: Red warning "AGENCY CRITICAL"
   - Agency meter drops significantly

### Round 7: Game Over

**Expected Outcomes:**

**Scenario 1: One Player Has More Unproductive Votes**
- Least productive player sees: "PRODUCTIVITY INSUFFICIENT"
- Their screen gets glitchy red/blue effects
- Binary code overlay appears
- Message: "Your day will now be optimized by AI"
- Other player sees: "AUTONOMY MAINTAINED"

**Scenario 2: Tie (Equal Unproductive Votes)**
- Both players see: "MUTUAL AUTOMATION"
- Both screens get AI takeover effects
- Message: "Both have surrendered agency"

**Dashboard at Game Over:**
- Shows final scores
- Agency meters at final levels
- Final status: "AUTOMATED" or "AUTONOMOUS"
- Complete vote history visible

## Dashboard Features Testing

### Real-time Updates
- [ ] Room code updates when "START NEW GAME" clicked
- [ ] QR code regenerates with new room
- [ ] Player count updates (0→1→2)
- [ ] Game phase updates (Waiting→Choice→Voting→Results→Complete)
- [ ] Both GBA screens sync with player actions
- [ ] Scores update in real-time
- [ ] Agency meters decrease with unproductive votes
- [ ] Vote history populates during game

### Digital Dependency Index
- [ ] Shows both players initially (50/50 split)
- [ ] Adjusts based on unproductive votes
- [ ] Player with more votes takes larger portion
- [ ] Updates smoothly with animations

### New Game Reset
- [ ] Click "START NEW GAME" button
- [ ] New room code generated
- [ ] QR code updates
- [ ] All displays reset to 0
- [ ] Player screens show "Waiting..."
- [ ] Vote history clears
- [ ] Ready for new participants

## Mobile-Specific Testing

### Portrait Lock
- [ ] Rotate phone to landscape
- [ ] Should see message: "Please rotate to portrait"
- [ ] Rotate back to portrait to continue

### Touch Interactions
- [ ] All buttons are easily tappable
- [ ] No accidental double-taps
- [ ] Button press sounds work
- [ ] Choices are clearly visible
- [ ] Vote buttons are distinct colors

### Screen Responsiveness
- [ ] GBA screen scales properly
- [ ] Text is readable on small screens
- [ ] No horizontal scrolling needed
- [ ] All content fits in viewport

## Sound Effects Testing

- [ ] Button presses make "beep" sound
- [ ] Choice selection makes higher "select" sound
- [ ] Vote makes "vote cast" sound
- [ ] Productive vote plays success chime
- [ ] Unproductive vote plays failure tone
- [ ] Warning plays triple beep (after 3 votes)
- [ ] AI takeover plays ominous drone
- [ ] Game over plays descending tones

*Note: If sounds don't work, ensure device isn't muted and try tapping screen first (browsers require user interaction before playing audio)*

## Performance Testing

### Game Duration
- [ ] Complete game takes ~5 minutes
- [ ] Each round takes 30-60 seconds
- [ ] Vote results show for 2.5 seconds
- [ ] No long loading times between rounds

### Multiple Games
- [ ] Play full game
- [ ] Dashboard clicks "START NEW GAME"
- [ ] Old room data deleted
- [ ] New room created instantly
- [ ] Ready for next pair of players
- [ ] Can complete 4+ games in 20 minutes

## Common Issues & Solutions

### "Firebase initialization failed"
- Check that you updated `js/firebase-config.js` with real credentials
- Verify Firebase project is active
- Check browser console for specific error

### "Room not found"
- Ensure room code is entered exactly (case-sensitive)
- Verify dashboard created room first
- Check Firebase Realtime Database is enabled

### Players can't join room
- Verify 2-player limit not exceeded
- Check that Firebase Anonymous Auth is enabled
- Try refreshing player phones

### Dashboard not updating
- Check browser console for errors
- Verify Firebase Database Rules are published
- Ensure room listener is active

### Sound not playing
- Unmute device
- Tap screen to activate audio context
- Check browser supports Web Audio API
- Try reloading page

### QR code not working
- Verify QR code points to correct URL
- Test with different camera app
- Try manual room code entry instead

## Installation Day Checklist

**Before Participants Arrive:**
- [ ] Laptop dashboard open and displaying
- [ ] "START NEW GAME" button clicked
- [ ] QR code visible and large
- [ ] Room code clearly displayed
- [ ] Both phones charged and ready
- [ ] Test run completed successfully
- [ ] Internet connection stable

**Between Games:**
- [ ] Click "START NEW GAME" on dashboard
- [ ] Verify new QR code appears
- [ ] Hand phones to next participants
- [ ] Monitor dashboard during game
- [ ] Note any interesting outcomes

**End of Day:**
- [ ] Close dashboard tab
- [ ] No cleanup needed (rooms auto-delete)
- [ ] Note total number of games played
- [ ] Document any technical issues

## Success Metrics

A successful installation test means:
- ✅ Both players can join room easily
- ✅ Game completes all 7 rounds without errors
- ✅ Voting and scoring work correctly
- ✅ AI takeover ending displays properly
- ✅ Dashboard shows all metrics in real-time
- ✅ New game resets everything cleanly
- ✅ 5-minute game duration achieved
- ✅ Mobile experience is smooth

## Troubleshooting Resources

- **Firebase Console**: Check Realtime Database for room data
- **Browser DevTools**: Console shows error messages
- **Network Tab**: Verify Firebase requests succeed
- **Firebase Status**: Check firebase.google.com/support/status

---

**Ready for your installation!** 🎮

If all tests pass, your interactive art experience is ready for public display.
