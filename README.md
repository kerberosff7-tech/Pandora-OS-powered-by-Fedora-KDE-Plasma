1: # Fedora Cosmic Atomic — Boot Front-Screen Play (Fedora 45)
2: 
3: [![Live Layout Preview](https://img.shields.io/badge/Live%20Preview-Fedora%20Cosmic%20Atomic-blueviolet?style=for-the-badge&logo=fedora)](https://iosumay.github.io/fedora-cosmic-atomic-boot)
4: [![CodePen Export](https://img.shields.io/badge/CodePen-Export-black?style=for-the-badge&logo=codepen)](https://codepen.io/iosumay)
5: 
6: Full-screen interactive cosmic nine-tailed fox and twin celestial goddesses visualization designed as a boot/startup front-screen play for **Fedora 45** (Workstation, COSMIC, and **Fedora Cosmic Atomic / Silverblue**).
7: 
8: ## 📺 How to Display Layout Preview in Your GitHub Repository
9: 
10: To display the live layout preview badge, website link, and GitHub Pages deployment in your GitHub repository:
11: 
12: 1. **Enable GitHub Pages**:
13:    - Go to your GitHub repository **Settings** -> **Pages**.
14:    - Under **Build and deployment**, select **Source** as **GitHub Actions**.
15: 2. **Set Repository About / Website**:
16:    - On your GitHub repository main page (`github.com/iosumay/fedora-cosmic-atomic-boot`), click the **⚙️ (gear icon)** next to **About** on the right sidebar.
17:    - Paste `https://iosumay.github.io/fedora-cosmic-atomic-boot` into the **Website** field.
18:    - Check **"Use your release page"** or display on the main repo page.
19: 3. **Push to Main**:
20:    - Pushing to `main` automatically runs `.github/workflows/release-fedora45.yml`, publishing your layout preview and static bundle instantly.


## 1. Push to GitHub (`github.com/iosumay/fedora-cosmic-atomic-boot`)

If using AI Studio's **Save to GitHub** button, select or create your repository directly. From a local terminal:

```bash
git init -b main
git add .
git commit -m "Fedora 45 Cosmic Atomic boot front-screen visualization"
git remote add origin https://github.com/iosumay/fedora-cosmic-atomic-boot.git
git push -u origin main
```

Pushing to `main` automatically triggers `.github/workflows/release-fedora45.yml` to:
- Publish the live boot front screen and CORS-enabled assets to **GitHub Pages** (`https://iosumay.github.io/fedora-cosmic-atomic-boot/`).
- Build `fedora-cosmic-atomic-boot-installer.sh`, `fedora-cosmic-atomic-boot-dist.tar.gz`, and `codepen-export/`.

## 2. Quick Install on Fedora 45

```bash
chmod +x fedora-cosmic-atomic-boot-installer.sh
./fedora-cosmic-atomic-boot-installer.sh --fedora45-boot
```

Optional timed boot intro (auto-closes after N seconds):

```bash
./fedora-cosmic-atomic-boot-installer.sh --fedora45-boot --duration 15
```

Disable startup playback or uninstall completely:

```bash
./fedora-cosmic-atomic-boot-installer.sh --disable-boot
./fedora-cosmic-atomic-boot-installer.sh --uninstall
```

4: ## 3. Publish on CodePen (`codepen.io/iosumay`)
43: 
44: Run `npm run export` (already generated in `codepen-export/`), then create a new Pen on CodePen and paste:
45: 1. `codepen-export/codepen.html` into the **HTML** panel
46: 2. `codepen-export/codepen.css` into the **CSS** panel
47: 3. `codepen-export/codepen.js` into the **JS** panel
48: 
49: `codepen.js` defaults `window.__FCA_ASSET_BASE__` to `https://iosumay.github.io/fedora-cosmic-atomic-boot` (enable GitHub Pages in your repository Settings -> Pages -> GitHub Actions so the fox and goddess textures load over CORS cleanly).
50: 
51: ## 4. Google Shell Activation & Home Page Setup
52: 
53: To use Fedora Cosmic Atomic as your Google Cloud Shell workspace and browser home page:
54: 
55: ```bash
56: chmod +x google-shell-activation.sh
57: ./google-shell-activation.sh
58: ```
59: 
60: In Google Cloud Shell:
61: 1. Click **Web Preview** -> **Preview on port 3000**.
62: 2. Set the resulting live URL as your browser home page or bookmark it as your personal cosmic dashboard.

