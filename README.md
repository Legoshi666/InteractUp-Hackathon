# InteractUp

React, TypeScript, Vite and Tailwind CSS. Needs Node 20 or later.

```
npm install
npm run dev      # local development
npm run build    # type-check and build to dist/
```

- **Design:** locked to the `commons` theme by `data-theme` in `index.html`. Layout changes for this site are in `src/site.css`.
- **Content** is in `src/data/content.ts`. Speaking topics are in `src/data/topics.ts`.
- **Posters:** put a WebP file in `public/assets/community/web/`, then set `file`, `w` and `h` on the event in `content.ts`. Without a file, the event shows a typeset notice.
- **Chapters** are sample entries. Replace `chapters` in `content.ts` with the real list, then remove the "Sample" labels in `src/sections/Chapters.tsx`.
- **Forms** open WhatsApp with the message filled in. There is no server.
- **Hosting:** `vercel.json` sends every route to `index.html`.
