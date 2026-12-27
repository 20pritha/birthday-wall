# Birthday wall

A shared board where friends leave a note, a doodle or a song link. No login needed to post.

- Draw with a pen, shapes and stamps; tap a doodle to watch it redraw itself
- Design the card: colour, pattern, shape and lettering
- Drag your own card anywhere, react to everyone else's

## Preview

```
python3 -m http.server 8437 --bind 127.0.0.1
```

Open http://127.0.0.1:8437. With no database set, cards stay in your browser.

## Go live

1. Create a Supabase project and run `schema.sql` in its SQL Editor.
2. Put the project URL and the **public** (anon / publishable) key in `config.js`. Never commit the secret key.
3. Host the folder on any static host, such as GitHub Pages.

To moderate, add a user under Authentication, then run
`insert into public.hosts values ('USER-ID');`. Open the site with `#host` at the end and sign in.
Authors can move and delete their own cards from the browser they posted with.
