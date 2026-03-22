# 🚀 Deploying Monarch to Vercel

Follow these steps exactly. Takes about 5 minutes.

---

## Step 1 — Get Your API Keys

### Anthropic API Key (Required)
1. Go to https://console.anthropic.com
2. Sign up / log in
3. Click **API Keys** in the left sidebar
4. Click **Create Key** → copy the key (starts with `sk-ant-...`)
5. New accounts get free credits — enough for hundreds of reports

### GNews API Key (Optional but recommended)
1. Go to https://gnews.io
2. Click **Get API Key** → sign up free
3. Copy your key from the dashboard
4. Free tier = 100 requests/day (each company search = 1 request)
5. **Skip this if you don't want news** — the app still works using AI's training knowledge

---

## Step 2 — Push Code to GitHub

```bash
# Inside the monarch-vercel folder:
git init
git add .
git commit -m "Initial commit — Monarch Intelligence Platform"

# Create a new repo on github.com, then:
git remote add origin https://github.com/YOUR_USERNAME/monarch.git
git branch -M main
git push -u origin main
```

---

## Step 3 — Deploy on Vercel

1. Go to https://vercel.com → **Sign up with GitHub** (free)
2. Click **Add New → Project**
3. Find your `monarch` repo → click **Import**
4. Vercel auto-detects the settings. You'll see:
   - Framework: **Vite**
   - Build Command: `npm run build`
   - Output Directory: `dist`
5. **Before clicking Deploy** — click **Environment Variables**
6. Add these variables one by one:

| Name | Value |
|------|-------|
| `ANTHROPIC_API_KEY` | `sk-ant-your-key-here` |
| `GNEWS_API_KEY` | `your-gnews-key` *(optional)* |

7. Click **Deploy** 🎉

---

## Step 4 — Wait ~60 seconds

Vercel builds your app and deploys it globally.
You'll get a URL like: `https://monarch-xyz.vercel.app`

---

## That's it!

Open your URL and search any company name.

---

## If Something Goes Wrong

**"ANTHROPIC_API_KEY is not set"**
→ Go to Vercel Dashboard → Your Project → Settings → Environment Variables → add the key → **Redeploy**

**"Failed to generate report"**
→ Check Vercel Function Logs: Dashboard → Your Project → Deployments → click latest → Functions tab

**Blank page**
→ Check browser console. Most likely a build error. Check the Vercel build logs.

**Yahoo Finance returns no data**
→ This happens for private companies (Stripe, SpaceX, OpenAI). The AI still generates a full report using training knowledge — financial metrics will show N/A.

---

## Updating the App Later

Just push to GitHub — Vercel auto-redeploys:
```bash
git add .
git commit -m "your changes"
git push
```
