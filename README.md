# Made in? 🌍

A browser game about where things come from.

- **Guess the origin:** you get an item (chess, Chihuahua, penicillin…) and pick the country it comes from.
- **Name the things:** you get a country and type everything you think came from there: games, dogs, food, music, people, inventions.

The core game is plain HTML, CSS and JavaScript with no build step. Optional AI
features use a Cloudflare Worker, Workers AI, and Wikipedia search for retrieved
evidence. The API has no paid key in the browser.

## Run locally

The game loads its data with `fetch`, so serve the folder instead of double-clicking `index.html`:

```bash
python3 -m http.server 8000      # then open http://localhost:8000
# or
npx serve
```

## Project structure

```
index.html            page structure
css/style.css         styles (colors are CSS variables at the top)
js/game.js            game logic
js/config.js          AI Worker URL (set after deploying the Worker)
data/origins.json     items for "Guess the origin"
data/countries.json   things per country for "Name the things"
worker/index.js       optional AI and Wikipedia retrieval API
wrangler.toml         Cloudflare Worker configuration
```

## Add content

Most contributions are just data edits.

`data/origins.json`, one more item:

```json
{ "item": "Basenji", "country": "Democratic Republic of the Congo", "fact": "A barkless hunting dog from Central Africa.", "category": "Dog" }
```

`data/countries.json`, one more thing under a country (`aliases` are alternative spellings that should also count):

```json
{ "name": "Samosa", "category": "Food", "aliases": ["samosas"] }
```

Guidelines: only add things with a reasonably clear origin, keep facts to one sentence, and use the country as it exists today (for example "Russia" with a note about the Soviet era in the fact).

## Host the static site

This is a static website, so it needs no server or build step. To host it free
with GitHub Pages:

1. Push this project to a GitHub repository on the `main` branch.
2. In the repository, open **Settings → Pages** and set **Build and deployment
   → Source** to **GitHub Actions**.
3. The included workflow deploys the site automatically. Check the **Actions**
   tab for the deployment status; once it succeeds, open the URL shown under
   **Settings → Pages**. It will usually be
   `https://<your-username>.github.io/<repo-name>/`.

Each later push to `main` updates the live site. To use your own domain, add it
in **Settings → Pages → Custom domain** and follow GitHub's DNS instructions.

## Optional: enable AI questions and source checks

The AI can generate origin questions for a country you enter and check unlisted
answers against relevant Wikipedia search snippets. It cites the retrieved
articles. AI answers can still be wrong; disputed or unsupported claims are
marked uncertain.

The AI backend uses Cloudflare Workers AI's free daily allocation and a
per-IP request limit. Wikipedia's public API is used for retrieval. Free service
is capped, not unlimited: Workers AI currently includes 10,000 Neurons per day
on the Free plan, and Workers Free includes 100,000 Worker requests per day.
When a free limit is reached, requests stop until it resets. Keep the account on
the **Workers Free** plan and do not upgrade or enable paid billing. Current limits are listed in
[Cloudflare Workers AI pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/)
and [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/).

1. Install Node.js LTS, create a free Cloudflare account, and open a VS Code
   terminal in the project folder.
2. Deploy the Worker:

   ```powershell
   npx wrangler@latest login
   npx wrangler@latest deploy
   ```

   The Worker and its AI binding are configured in `wrangler.toml`. The
   deployment prints a URL similar to
   `https://made-in-ai.<your-workers-subdomain>.workers.dev`.
3. Paste that URL into `js/config.js`:

   ```js
   window.MADE_IN_AI_API = "https://made-in-ai.<your-workers-subdomain>.workers.dev";
   ```

4. Commit and push the changes to GitHub. GitHub Pages will publish the updated
   frontend; the Worker remains deployed on Cloudflare. The configured
   `ALLOWED_ORIGIN` in `wrangler.toml` must match the website's origin if you
   publish under a different GitHub account or domain.

## Roadmap

- [ ] 15+ countries and more categories (people, dog breeds, foods, inventions)
- [ ] "Disputed origin" flag for things like pasta
- [ ] 10-question rounds with a final score, optional timer
- [ ] Hints and category filter in "Name the things"
- [ ] Save best streak in the browser (localStorage)
- [ ] Free online leaderboard (Supabase or Firebase)
- [ ] Fuzzy matching for typos

## License

MIT. See [LICENSE](LICENSE).