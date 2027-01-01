# Put the idea chat and leaderboard online

Both run on [Cloudflare](https://dash.cloudflare.com/sign-up)'s free plan, in a Worker (the
server) with a D1 database (where ideas and scores are kept). A grown-up should own the account.

1. Make a Cloudflare account and confirm the email address.
2. **Storage & databases > D1 > Create database.** Name it `ag1-ideas`.
3. **Workers & Pages > Create > Start with Hello World.** Name it `ag1-ideas` and deploy it.
4. In the Worker: **Bindings > Add binding > D1 database.** Variable name `DB`, database `ag1-ideas`.
5. In the Worker: **Settings > Variables and Secrets > Add.** Type *Secret*, name `ADMIN_KEY`, and a long
   password of your own. Never put it in this project: everyone can read it here.
6. **Edit code**, replace everything with the contents of `worker.js`, and deploy.
7. Put the Worker's address (`https://ag1-ideas.<your name>.workers.dev`) in `ONLINE_SERVER` in
   `src/systems/Ideas.js`, and update the game.

Button names on Cloudflare may change a little over time.

**Deleting a message or a score:** open the Worker's address with `/admin` at the end and type your admin key.

**Limits:** 500 ideas are kept, and one place can send one idea every 4 seconds and 60 a day
(the same for scores). If the free
plan's daily limit is reached, the chat stops until the next day and ideas wait on the players' devices.

**Changing the server:** edit `rules.js`, `worker-main.js` or `src/systems/Clean.js`, run
`node server/build.js`, and paste `worker.js` again.

**Scores can be faked:** the game runs on the player's own computer, so someone who knows how to program could send a
made-up score. Delete it on the `/admin` page.
