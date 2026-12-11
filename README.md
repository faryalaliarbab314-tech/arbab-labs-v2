# What's in here

The full course flow — **course card → course details → payment → course player** —
built to match your actual site (Archivo type, `#ec3013` red accent, zero
border-radius, hairline dividers) using your real `courses.js` schema.

Screenshots of the rendered pages are attached in the chat so you can see
exactly what this looks like before wiring it into your project.

## Files to copy into your project

| File | What to do |
|---|---|
| `app.js` | **Replace** your existing `app.js`. Adds the new routes, a `requireLogin` helper, a fixed `/login` POST that respects `?next=`, and a small middleware that puts `user` on `res.locals` so partials can read it without you passing it every time. |
| `models/User.js` | **Replace** — adds an `enrolledCourses` array. |
| `views/courses.ejs` | **Replace** your empty file — renders your existing `.course-grid` / `.card` markup, but pulled dynamically from MongoDB. |
| `views/course-details.ejs` | **New** — course details page with the Enroll button. |
| `views/payment.ejs` | **New** — dummy checkout page. |
| `views/learn.ejs` | **New** — the course player: a file-tree sidebar (sections as folders, lectures as `.mp4` files) + video, no footer, full height. |
| `views/partials/navbar.ejs`, `views/partials/footer.ejs` | **New** — pulled directly from your `index.ejs` nav/footer markup so every page matches exactly. Optional: you can refactor `index.ejs` itself to use these same partials instead of its inline copies, so you only maintain the nav in one place. |
| `public/theme.css` | **New** — the `:root` design tokens (colors, type, spacing) that used to live inline in `index.ejs`'s `<style>` block, pulled out so every page can use them. |
| `public/lms.css` | **New** — the extra component styles these new pages need (buy box, curriculum accordion, checkout form, player sidebar), built on the same tokens/classes as your `style.css`. |
| `public/style.css` | Your original file, included for reference — **don't need to replace it**, it's unchanged. |
| `views/index.ejs` | Included only so the preview below could be rendered — it's your homepage with the nav/footer swapped for `<%- include(...) %>` calls. **Optional** to adopt; skip if you'd rather leave your homepage as-is. |
| `seed.js` | Optional — run once to insert one sample course so you can test the flow immediately. |

> `render_preview.js`, `preview_server.js`, and `screenshot.js` are just what I used to generate the screenshots — you don't need them, feel free to delete.

## Important: add the two new stylesheets to every page's `<head>`

Any page using the new pieces needs all three stylesheets, in this order:

```html
<link rel="stylesheet" href="/theme.css" />
<link rel="stylesheet" href="/style.css" />
<link rel="stylesheet" href="/lms.css" />
```

If you adopt `views/index.ejs` as-is, it already has this. If you keep your
original `index.ejs`, its inline `<style>` block already defines the same
tokens `theme.css` does, so it doesn't need to change.

## How the flow works

1. `/courses` — lists every course from MongoDB using your existing card design. Click a card → `/courses/:slug`.
2. `/courses/:slug` — course details page. Shows **Enroll now** if logged in and not yet enrolled, **Log in to enroll** if logged out, or **Go to course** if already enrolled.
3. Enroll → posts to `/courses/:slug/enroll` → redirects to `/payment/:slug`.
4. `/payment/:slug` — dummy card form. No real payment gateway is wired up — submitting it always "succeeds," adds the course to `req.user.enrolledCourses` in MongoDB, then redirects to `/learn/:slug`. This is the spot to swap in **Stripe** (or similar) later.
5. `/learn/:slug` — the course player. Only reachable if enrolled (otherwise bounces back to the details page). Sidebar lists sections as folders, lectures as `.mp4` files; clicking a lecture swaps the video and updates a progress bar, all client-side.

## Before you run it

```bash
npm install
node seed.js        # inserts one sample course with a placeholder video
npm start            # or: node app.js
```

Then visit `http://localhost:8000/courses`, sign up / log in, and click through
the sample course.

## Things you'll want to change

- **Videos**: `seed.js` uses a public sample `.mp4` as a placeholder for every lecture. Swap `lecture.videoUrl` for your real hosted video URLs once you have them — nothing else needs to change.
- **Payment**: `/payment/:slug` (POST, in `app.js`) is where you'd integrate a real processor.
- **Free lectures**: the `isFree` flag on a lecture is in your schema for letting non-enrolled visitors preview a lecture before buying — that logic isn't wired into `/learn/:slug` yet (the whole course is locked until enrolled), but it's there if you want it later.
