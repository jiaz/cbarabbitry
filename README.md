# CBA Rabbitry — Website Cheat Sheet

Your website lives in this folder. It's built with **Hugo** and auto-deploys to Cloudflare Pages whenever you push to GitHub.

---

## How to Add a New Bunny

1. Copy an existing bunny file from `content/bunnies-for-adoption/available/`
2. Rename it (e.g., `snowflake.md`)
3. Edit the top section (called "front matter"):

```markdown
---
title: "Snowflake"
grade: "P"           # A = pet ($99+), P = premium ($299+), S = show ($599+)
price: 299
color: "Blue Tort"
sex: "Doe"           # Doe = female, Buck = male
dob: "2025-09-15"
available: true
featured_image: "/images/bunnies/snowflake.jpg"
---

Write a description of the bunny here.
```

4. Add the bunny's photo to `static/images/bunnies/` (name it `snowflake.jpg`)
5. Push to GitHub → site updates automatically in ~1 minute

---

## How to Add a CBA Family Photo

1. Use only adopter-submitted photos approved for the public gallery. All files in `static/images/families/` are public. Remove location metadata and avoid private details in the image or caption.
2. Place the JPEG, PNG, WebP, or GIF in `static/images/families/`. Hugo picks up photos automatically on the next build. A descriptive name such as `snowflake-01.jpg` gives the photo a readable default label.
3. Optionally, add a bunny name, descriptive alt text, or a caption in `content/cba-family/_index.md`. Use the lowercase path relative to the photos folder as the key. No entry is needed to display a photo.

```yaml
photo_details:
  "snowflake-01.jpg":
    bunny: "Snowflake"
    alt: "Snowflake sitting on a blue blanket beside a woven tunnel"
    caption: "Snowflake’s favorite spot for an afternoon nap."
```

Hugo creates an optimized image for each slide. Set `cover_photo` in the page’s front matter to keep a specific photo first. At each build the other photos are shuffled, with photos of the same bunny kept apart whenever possible, including when the carousel loops. A configured placeholder is shown only if the placeholder file exists and there are no family photos.

---

## How to Mark a Bunny as Sold

1. Open the bunny's file in `content/bunnies-for-adoption/available/`
2. Change `available: true` to `available: false`
3. Push to GitHub

---

## How to Update Contact Info / Prices

- **Contact info and site-wide settings:** Edit `hugo.toml`
- **Page text:** Edit the `.md` file in `content/` for that page
- **Sales policy:** Edit `content/sales-policy/_index.md`

---

## How to Add a Partner

Edit `content/partner-friends/_index.md` and add a new section following the existing format.

---

## Updating Your API Keys

After setting up Web3Forms and Cloudflare Turnstile, update `hugo.toml`:

```toml
[params]
  web3forms_key = "your-actual-key-here"
  turnstile_site_key = "your-actual-key-here"
```

### Stripe Payment Link editing key (local only)

The waitlist page uses the public Stripe Payment Link URL in `hugo.toml`. Its checkout questions are managed in Stripe. To let an agent update those questions from this computer:

1. In the [Stripe API keys dashboard](https://dashboard.stripe.com/apikeys), select **live mode** and create a **restricted API key**. Give it **Payment Links: Write** permission and leave other permissions at **None**. If Stripe asks who will use it, select **Authorizing agent access**. A key with this permission can edit any Payment Link in the account.
2. From this repository in an interactive terminal (or Git Bash on Windows), run:

   ```bash
   bash scripts/setup-stripe-key.sh
   ```

3. Paste the `rk_live_...` key at the prompt. Asterisks appear to confirm the input without showing the key; press Enter to save it. The command saves it at `~/.config/cbarabbitry/stripe-payment-links.key` with access limited to your user. It does not put the key in Git or the website.

On a new computer, repeat these steps with a **new restricted key** so each host's access can be revoked separately. Tell the agent the file path when requesting a Stripe edit. Never paste the key into chat or commit it to the repository. To replace a rotated key, run the same command again.

---

## Deploying (Push to GitHub)

```bash
git add .
git commit -m "Add new bunny Snowflake"
git push
```

Cloudflare Pages picks it up and publishes within ~60 seconds.

---

## Running Locally (Preview Before Publishing)

### Quick start

```bash
bash dev.sh
```

This starts Hugo and opens a Cloudflare Tunnel so the site is live at **https://dev.cbarabbitry.com** — useful for testing on mobile or sharing a preview link. Press Ctrl+C to stop.

> If you just want a local-only preview without the tunnel, run `hugo server` and open `http://localhost:1313`.

---

### New machine setup

Do this once on any new machine before running `dev.sh`.

**1. Install prerequisites**

| Tool | Install |
|------|---------|
| [Hugo](https://gohugo.io/installation/) (extended) | `winget install Hugo.Hugo.Extended` |
| [Git](https://git-scm.com/) | `winget install Git.Git` |
| [cloudflared](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/) | `winget install Cloudflare.cloudflared` |

**2. Clone the repo and initialise the theme**

```bash
git clone https://github.com/jiaz/cbarabbitry.git
cd cbarabbitry
git submodule update --init --recursive
```

**3. Add the Cloudflare Tunnel credentials**

The tunnel config in `.cloudflared/config.yml` references a credentials file that is **not stored in git** (it contains a secret key). You need to copy it from an existing machine or re-authenticate:

- **Copy from existing machine:** grab `~/.cloudflared/ddb9ef18-b4dd-4fe2-a413-491dad1c3e27.json` and place it at the same path on the new machine.
- **Or re-authenticate:** run `cloudflared tunnel login` then `cloudflared tunnel token ddb9ef18-b4dd-4fe2-a413-491dad1c3e27` and follow the prompts.

**4. Run**

```bash
bash dev.sh
```

---

## File Structure Quick Reference

```
content/                    ← All your text/pages
  bunnies-for-adoption/
    available/              ← One file per bunny (add/edit here)
  sales-policy/_index.md   ← Your sales policy
  contact/_index.md        ← Contact page text
  ...

static/
  images/
    bunnies/               ← Bunny photos go here
    partners/              ← Partner org photos
  css/custom.css           ← Colors and styling

hugo.toml                  ← Site title, contact info, API keys
```

---

## Need Help?

Contact your web developer or refer to the [Hugo documentation](https://gohugo.io/documentation/).
