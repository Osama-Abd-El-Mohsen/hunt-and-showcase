# 🚀 Publishing Your Portfolio - Complete Guide

## 📋 Pre-Launch Checklist

- [ ] Update all content in Supabase (projects, skills, about, contact info)
- [ ] Test all links and forms
- [ ] Verify dark/light mode works
- [ ] Test on mobile devices
- [ ] Set favicon
- [ ] Update meta tags (title, description)
- [ ] Set environment variables for production

---

## 🌐 Deployment Platform Options

### **1. Vercel** ⭐ RECOMMENDED (Best for React/Vite)
**Best for**: Easy deployment, free tier, automatic previews

**Steps:**
1. Push your code to GitHub: `git push origin main`
2. Go to [vercel.com](https://vercel.com)
3. Click "New Project" → Import your GitHub repo
4. Set Environment Variables:
   - `VITE_SUPABASE_URL`: Your Supabase URL
   - `VITE_SUPABASE_PUBLISHABLE_KEY`: Your Supabase key
5. Click Deploy
6. Custom domain: Settings → Domains

**Build Command:** `bun run build` (or `npm run build`)
**Output Directory:** `dist`

---

### **2. Netlify**
**Best for**: Generous free tier, form handling, edge functions

**Steps:**
1. Go to [netlify.com](https://netlify.com)
2. Connect your GitHub repo
3. Set environment variables in Site Settings → Build & Deploy
4. Netlify auto-deploys on git push
5. Custom domain in Settings → Domain Management

**Build Command:** `bun run build`
**Output Directory:** `dist`

---

### **3. GitHub Pages**
**Best for**: Free, simple, portfolio sites

**Steps:**
1. Create a `gh-pages` branch
2. Add to `package.json`:
   ```json
   "deploy": "npm run build && gh-pages -d dist"
   ```
3. Install: `npm install --save-dev gh-pages`
4. Run: `npm run deploy`
5. Enable in Settings → Pages → Deploy from branch: `gh-pages`
6. Custom domain in repository Settings → Pages

---

### **4. AWS S3 + CloudFront**
**Best for**: Scale, CDN performance, custom infrastructure

**Steps:**
1. Create S3 bucket (enable static hosting)
2. Build: `npm run build`
3. Upload `dist` folder to S3
4. Create CloudFront distribution pointing to S3
5. Attach custom domain

---

### **5. Railway / Render**
**Best for**: Free backend hosting, full-stack needs

**Steps:**
1. Connect GitHub repo
2. Set environment variables
3. Set build command: `bun run build`
4. Set start directory: `dist`
5. Auto-deploys on push

---

## 🔑 Environment Variables (Production)

**For Vercel/Netlify/etc:**

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

Find these in Supabase Dashboard → Settings → API

---

## 📦 Custom Domain Setup

### **For Vercel:**
- Settings → Domains → Add Domain
- Follow DNS instructions from your registrar

### **For Netlify:**
- Site Settings → Domain Management
- Change your domain's nameservers OR add CNAME records

### **For GitHub Pages:**
- Repository Settings → Pages
- Add custom domain (creates CNAME file)

Popular registrars: **Namecheap, GoDaddy, Google Domains**

---

## 🔒 Security Checklist

- [ ] Supabase has Row Level Security (RLS) enabled
- [ ] Admin password is strong (in SiteSettingsContext)
- [ ] Sensitive data not exposed in frontend
- [ ] API keys marked as public (not secret)
- [ ] HTTPS enabled (automatic on all platforms)
- [ ] Environment variables NOT in git repository

---

## 📊 Post-Launch

### **Analytics**
- **Vercel Analytics**: Automatic in dashboard
- **Google Analytics**: Add to `main.tsx`:
  ```tsx
  import { useEffect } from 'react';
  useEffect(() => {
    window.gtag('config', 'GA_ID');
  }, []);
  ```

### **SEO**
- Meta tags in `index.html`:
  ```html
  <meta name="description" content="Your portfolio description">
  <meta name="keywords" content="developer, design, portfolio">
  ```

### **Performance**
- Run: `npm run build` and check size
- Use Lighthouse in Chrome DevTools
- Target: 90+ scores

---

## 🚨 Troubleshooting

**Blank page after deploy?**
- Check Environment Variables are set
- Verify build output is in correct folder
- Check browser console for errors

**Dark mode not working?**
- Ensure CSS variables in `index.css` are correct
- Check `src/contexts/ThemeContext.tsx`

**Supabase connection fails?**
- Verify `VITE_SUPABASE_URL` is correct
- Check that Supabase project is active
- Use browser DevTools Network tab to debug

---

## 💰 Cost Comparison

| Platform | Free Tier | When to Upgrade |
|----------|-----------|-----------------|
| **Vercel** | 100GB bandwidth/mo | >100GB bandwidth |
| **Netlify** | 300 build mins/mo | >300 build minutes |
| **GitHub Pages** | Unlimited | Never (for static) |
| **AWS** | 1 year free, then ~$1/mo | Production scale |
| **Railway** | $5 credit | >$5/mo usage |

---

## ✅ Quick Start (Recommended Path)

1. **Prepare Code:**
   ```bash
   git add .
   git commit -m "Ready for production"
   git push origin main
   ```

2. **Deploy to Vercel:**
   - Go to vercel.com
   - Import GitHub repo
   - Add Supabase environment variables
   - Click Deploy (takes 1-2 minutes)

3. **Add Custom Domain:**
   - Go to Vercel project settings
   - Add your domain
   - Update DNS at registrar

4. **Test Live:**
   - Visit your domain
   - Check mobile responsiveness
   - Test all features

---

**That's it! Your portfolio is live! 🎉**

Need help with any step? I can guide you through deployment.
