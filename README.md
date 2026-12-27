# Birthday Wall

Make a birthday wall, send one link, and let friends fill it with notes, doodles, songs and memories. Wishes stay sealed until the day.

- Friends need no account
- Walls for yourself, or a surprise for a friend with a secret handover link
- Design your own wall, cake, character and pets; friends can add a mini character too
- Optional quiz, time capsules, awards, recap and thank-you cards

## How it works

A static site (`index.html`, `style.css`, `art.js`, `app.js`) talks to Supabase. There is no build step. Run `./stamp.sh` before each release so browsers fetch matching files.

`supabase/schema.sql` creates the database. Visitors have no direct table access: every read and write goes through functions that decide what each person may see. If your database is older than the code, run the files in `supabase/updates/` in order. `supabase/test.sql` checks those rules and undoes itself.

## Run it yourself

1. Create a Supabase project and run `supabase/schema.sql` in the SQL Editor.
2. Put your project URL and **publishable** key in `config.js`, and the URL in the Content-Security-Policy tag in `index.html`. Never commit the secret key.
3. In Supabase, set Authentication > URL Configuration > Site URL to your site's address.
4. Serve the folder: `python3 -m http.server 8437 --bind 127.0.0.1`

Reports from visitors land in the `reports` table.
