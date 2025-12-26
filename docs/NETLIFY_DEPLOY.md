# Netlify Deployment Guide

Simple step-by-step guide to deploy GBA Life on Netlify's free tier.

## Prerequisites

- Completed Firebase setup (see `FIREBASE_SETUP.md`)
- Netlify free account
- Project files ready to deploy

## Deployment Method: Drag & Drop (Easiest)

This is the simplest method for your installation - no Git or CLI required!

### Step 1: Prepare Your Files

1. Make sure `js/firebase-config.js` has your actual Firebase credentials
2. Verify all files are in the project folder
3. **Do NOT include** any of these:
   - `.git` folder
   - `node_modules` folder
   - `.env` files
   - Any test/development files

### Step 2: Deploy to Netlify

1. Go to [Netlify](https://app.netlify.com/)
2. Sign in to your account
3. On the main page, look for the **"Add new site"** dropdown
4. Click **"Deploy manually"**
5. **Drag your entire project folder** into the upload area
6. Wait for deployment (usually 30-60 seconds)
7. Your site is live! You'll get a URL like: `random-name-123.netlify.app`

### Step 3: Customize Your URL (Optional)

1. Click **"Site settings"**
2. Under "Site information", click **"Change site name"**
3. Enter your preferred name: `gba-life-installation`
4. Your new URL: `gba-life-installation.netlify.app`

## Testing Your Deployment

### Test on Desktop
1. Open your Netlify URL in a browser
2. Open browser console (F12)
3. Look for "Firebase initialized successfully"
4. Try creating a room

### Test on Mobile
1. Open the URL on your phone
2. Check that it's portrait-locked
3. Verify GBA styling looks correct
4. Test entering a room code

### Test Dashboard
1. Open `your-url.netlify.app/dashboard.html` on laptop
2. Verify QR code generator works
3. Check that room status displays

## Installation Setup

### For Your Art Installation:

1. **Laptop Dashboard**:
   - Open: `your-url.netlify.app/dashboard.html`
   - Bookmark this page
   - Keep it open during the installation
   - Click "New Game" between rounds

2. **Mobile Access**:
   - **Option A**: Print QR code displayed on dashboard
   - **Option B**: Display dashboard on screen where participants can scan
   - **Option C**: Create short URL like `bit.ly/gbalife` pointing to your site

3. **Room Code Display**:
   - Dashboard shows current room code in large text
   - Participants can manually type it if QR doesn't work

## Updating Your Site

To update after making changes:

1. Make your edits locally
2. Go to Netlify dashboard
3. Drag updated files to the same site
4. New version deploys automatically
5. Old version is replaced

**OR** use Deploys tab:
1. Go to "Deploys" tab in Netlify
2. Drag folder to "Drag and drop" area
3. Wait for build to complete

## What's the netlify.toml File For?

The `netlify.toml` file in your project root tells Netlify:
- Which folder to publish (defaults to root)
- How to handle redirects
- Headers and caching rules

For this project, it's optional but included for:
- Clean URLs (removes .html extensions)
- Better caching for performance
- Proper MIME types for audio files

You don't need to edit it - it works automatically!

## Free Tier Limits

Netlify Free Tier includes:
- **Bandwidth**: 100 GB/month
- **Build minutes**: 300/month (not needed for static sites)
- **Sites**: Unlimited
- **Deploy**: Unlimited deploys

For your installation:
- Each game session = ~500 KB transferred
- 100 games = ~50 MB
- Well under 100 GB limit!

## Troubleshooting

### Site loads but Firebase doesn't work
- Check browser console for errors
- Verify Firebase config in `firebase-config.js`
- Make sure database URL is included

### CSS/JS not loading
- Check that file paths are correct
- Netlify is case-sensitive (index.html ≠ Index.html)
- Verify all files uploaded successfully

### Mobile site looks wrong
- Test on actual device, not browser device mode
- Clear browser cache
- Check portrait orientation lock is working

### Dashboard QR code doesn't work
- Verify the QR code URL is correct
- Test QR code with phone camera
- Make sure it points to index.html, not dashboard

## Advanced: Custom Domain (Optional)

If you want your own domain:

1. Buy domain from registrar (Namecheap, Google Domains, etc.)
2. In Netlify, click "Domain settings"
3. Click "Add custom domain"
4. Follow DNS setup instructions
5. Enable HTTPS (automatic and free!)

## Performance Optimization

Your site should load fast, but if needed:

1. **Enable Asset Optimization** (Netlify settings):
   - CSS minification
   - JavaScript minification
   - Image optimization

2. **Check Lighthouse Score**:
   - Open Chrome DevTools
   - Run Lighthouse audit
   - Aim for 90+ on Performance

## Monitoring Usage

Track your installation usage:

1. In Netlify dashboard, click "Analytics"
2. See page views, bandwidth usage
3. Monitor during installation events
4. Verify staying within free tier

## Quick Deployment Checklist

Before each deployment:
- [ ] Firebase config updated with real credentials
- [ ] Test locally in browser
- [ ] Test on actual mobile device
- [ ] Verify dashboard displays correctly
- [ ] Check QR code generation works
- [ ] Test room creation and joining
- [ ] Verify game completes successfully
- [ ] Test "New Game" reset button

## Support

- **Netlify Docs**: https://docs.netlify.com/
- **Netlify Community**: https://answers.netlify.com/
- **Status Page**: https://www.netlifystatus.com/

---

## Next Steps

1. Deploy your site
2. Test with two phones + laptop
3. Run through complete game (5 min)
4. Verify reset works
5. Prepare for installation!

**Ready for your installation!** 🎮
