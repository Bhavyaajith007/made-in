<<<<<<< HEAD
# Made in? 🌍

A browser game about where things come from.

- **Guess the origin:** you get an item (chess, Chihuahua, penicillin…) and pick the country it comes from.
- **Name the things:** you get a country and type everything you think came from there: games, dogs, food, music, people, inventions.

No build step, no dependencies, no backend. Plain HTML, CSS and JavaScript.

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
data/origins.json     items for "Guess the origin"
data/countries.json   things per country for "Name the things"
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

## Host it as a website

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
=======
# made-in
>>>>>>> e4fa09a420ce7b5eab95cf6d41782426a49fd5c9
