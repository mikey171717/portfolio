# Mike John Migore: Portfolio

A single-page portfolio built with plain HTML, CSS, and JavaScript. No frameworks and no build step, so it runs on GitHub Pages or Netlify as-is.

```
portfolio/
├── index.html              page structure, SEO and Open Graph tags
├── css/style.css           all styling (dark site; Portfolio, Contact and footer in light colours)
├── js/data.js              ALL the content: edit this file
├── js/main.js              renders data.js into the page
├── assets/
│   ├── profile.png         your photo
│   ├── resume.pdf          the "Download Resume" file (phone and address removed)
│   ├── og-image.png        preview image for links shared on Facebook, LinkedIn, etc.
│   ├── favicon.svg, favicon-32.png, apple-touch-icon.png
│   ├── projects/           project thumbnails and screenshots
│   └── certificates/       certificate PDFs + a .jpg preview of each
└── README.md
```

To preview it, double-click `index.html`. Everything works from a local file.

---

## 1. Add a new project

1. Put a thumbnail in `assets/projects/`, for example `assets/projects/my-app/thumb.png`. A 16:10 image around 1200 × 750 px looks best. Add screenshots for the gallery in the same folder.
2. Open `js/data.js` and find `projects: [`.
3. Copy one whole project block (from `{` to `},`), paste it where you want it in the list, and edit it:

```js
{
  id: "my-app",                         // short unique name, no spaces
  title: "My App",
  category: ["Web"],                    // any of: "Mobile", "Web", "AI/ML", "Desktop"
  summary: "One or two sentences shown on the card.",
  description: "The full story, shown in the Details window.",
  role: "Full-stack developer",
  team: "Solo project",
  date: "Jan 2027 – Mar 2027",
  tech: ["HTML", "CSS", "JavaScript"],
  thumbnail: "assets/projects/my-app/thumb.png",
  thumbnailAlt: "Home screen of My App showing a task list",
  links: {
    demo: "https://my-app.netlify.app",  // leave "" if there's no demo
    github: "https://github.com/you/my-app"
  },
  features: ["Feature one", "Feature two"],
  results: ["What it achieved"],
  gallery: [
    { src: "assets/projects/my-app/screen-1.png", alt: "Describe the screenshot", caption: "Dashboard" }
  ]
},
```

Notes:
- Projects appear in the same order as in the file. A project with both `featured: true` and a `showcase` block gets the wide panel at the top of Projects (its text, four key facts and three phone images). The others go in the carousel below it.
- A project can be in several categories: `category: ["Mobile", "AI/ML"]`.
- To add a new filter button, such as "Game", add it to `projectCategories` too.
- Every project is shown. If a filter has more than 9 projects, the first 9 show plus a "Show all" button.
- Empty links show as greyed-out "not available yet" buttons, never broken links.
- When you replace a placeholder (`[PROJECT 2]` and so on), delete its `placeholder: true` line. To remove a placeholder entirely, delete its whole block.

**Replace the capstone placeholders.** The Beyond the Crack thumbnail is an illustration, and its 3 gallery images are placeholders. Save real app screenshots as `assets/projects/beyond-the-crack/screen-1.png` (and 2, 3), then change the `.svg` paths in `data.js` to `.png`. Add the GitHub or demo link to `links` if you have one.

## 2. Add a new certificate

1. Save the certificate in `assets/certificates/`, for example `sql-basics.pdf`.
2. Save a picture of it next to it, for example `sql-basics.jpg`. An easy way: open the PDF, take a screenshot of the page, and crop it. About 1600 px wide is plenty.
3. In `js/data.js`, find `certificates: [` and add a line:

```js
{ title: "SQL Basics", issuer: "Cisco Networking Academy", topic: "Database", date: "Jan 15, 2027", file: "assets/certificates/sql-basics.pdf", preview: "assets/certificates/sql-basics.jpg" },
```

- "View Certificate" opens the `preview` image in a pop-up viewer. Its "Open PDF" button opens the PDF in a new tab.
- No preview image? Leave `preview` out: the card shows a "PDF" label and "View Certificate" opens the PDF directly.
- Certificate is only an image? Put the image in `file` and leave `preview` out.
- The issuer filter buttons are built automatically from the `issuer` values, so spell an issuer the same way every time.
- Optional `issuerNote` adds a small line under the issuer.

## 3. Deploy on GitHub Pages

1. Create a GitHub account if you don't have one, then click **New repository**.
   - Name it `your-username.github.io` to get the address `https://your-username.github.io/`. Any other name, such as `portfolio`, gives `https://your-username.github.io/portfolio/`.
   - Make it **Public**.
2. Upload the files: on the new repository page click **uploading an existing file**, drag in **everything inside** the `portfolio` folder (so `index.html` sits at the top level, not inside a folder), and click **Commit changes**.
   Or with Git:
   ```
   cd portfolio
   git init
   git add .
   git commit -m "First version of my portfolio"
   git branch -M main
   git remote add origin https://github.com/your-username/your-username.github.io.git
   git push -u origin main
   ```
3. In the repository go to **Settings → Pages**. Under **Build and deployment**, set **Source** to *Deploy from a branch*, branch **main**, folder **/ (root)**, and click **Save**.
4. Wait a minute or two, then open the address shown on that page.
5. In `index.html`, replace each `https://your-username.github.io/` (canonical link, `og:url`, `og:image`) with your real address, so link previews show your photo. Commit again.

**Netlify instead:** sign in at netlify.com, open **Sites**, and drag the `portfolio` folder onto the page. That's the whole deploy.

To update the live site later, edit `js/data.js` (and add images), then upload or push again.

## Before you publish: checklist

- [ ] Add your GitHub, LinkedIn, and Facebook links in `contact.socials` in `js/data.js`. Until then they show as greyed-out labels.
- [ ] Contact form: create a free form at formspree.io, copy its endpoint (looks like `https://formspree.io/f/abcdwxyz`), and paste it into `contact.formspreeEndpoint`. Until then, "Send message" opens the visitor's email app with the message filled in.
- [ ] Replace the 3 placeholder capstone screenshots.
- [ ] Fill in or delete `[PROJECT 2]`, `[PROJECT 3]`, `[PROJECT 4]`.
- [ ] Set your live address in `index.html` (step 5 above).
- [ ] If you update your resume, export it to PDF **without your phone number and home address** and save it as `assets/resume.pdf`.

## Features

- Dark by default, with a light mode from the moon/sun button in the menu bar. The site remembers the visitor's choice.
- Hero: your photo sits in a glowing violet orb, circled by the tools you use (edit `profile.orbit` in `js/data.js`; 6 to 8 fit best). The orb tilts toward the mouse. The role line types itself (edit `profile.roles`).
- A soft violet glow in the background drifts with the mouse, and card borders light up near the pointer.
- About: the stat cards come from `profile.stats`. Use `value: "auto:certificates"` to show the certificate count automatically. The education timeline fills with a violet line as visitors scroll.
- Skills: a tool listed in a project's `tech` gets a large tile that names the project. Tools not used in a project show as small "From coursework" pills. Below them is a "What I can help with" row (edit `expertise` in `js/data.js`).
- Certificates: "View Certificate" opens a viewer where visitors can step through every certificate with the arrows, the arrow keys, a swipe, or the numbered buttons.
- Keyboard-friendly: skip link, visible focus outlines, and Esc closes every pop-up.
- Respects "reduce motion": the entrance, orbit, scan line, and glow all stop for visitors who ask for that.

## Changing the look

All colors live at the top of `css/style.css`: the first block for dark mode and `[data-theme="light"]` for light mode. `--grad` is the violet gradient used for headings and buttons, and `--accent` is the solid violet for focus outlines and small details. The fonts are Unbounded for headings and Manrope for text, both loaded from Google Fonts in `index.html`.

This design takes its general mood (dark, violet glow, wide headings) from moncy.dev, but all of its code, layout and graphics were written fresh for this site. None of that project's code or 3D assets are used, which its license forbids.

**Earlier designs** are saved, complete, next to this folder:
- `portfolio-night-shift`: the dark monochrome design with falling code and the swinging ID badge.
- `portfolio-sticker-book`: the playful lavender design with draggable stickers.

Each has its own `js/data.js` with the same content. To switch, publish that folder instead of this one. If you've edited `js/data.js` here since, copy it over the one in that folder first. The night-shift copy doesn't use `profile.orbit`, and the sticker-book copy uses `profile.stickers`.
