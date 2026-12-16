# Mogassamaty · مجسماتي

A personal figure tracker for the anime, movies and games I love: what I have, what I want, and what is on its way. Search it before buying a figure.
It is the sister of [books](https://github.com/SamehBilal/books), and shares its look: fonts, colours, menus, buttons and pop-ups.

Open `index.html` in a browser. There is nothing to install.

The first time it opens it is filled with dummy figures (`js/samples.js`, with made-up prices and dates) so every section shows. Remove them with
**More > Remove sample figures** before adding your own: they count in searches and duplicate warnings. They don't come back.

## Sections
| Section | What goes there | Design from the `templates` repo |
|---|---|---|
| Most wanted | The figures you want most | Nederburg Stories 3D Hero (Sohrab Zia), with the bicycle wheel turned into a film reel |
| The lists | Want to buy, Ordered, On my shelf, To replace, Letting go. Each can be narrowed to anime, movies, series, games or comics | Simple Multi-Item Slider with CSS Animations and jQuery (Codrops), without the jQuery |
| Worlds I love | One column for each anime, movie or game | Character Showcase Gallery (pleasedonotdisturb) |
| A figure, and a world | Details, orders, notes and related figures; everyone from one world on a turntable | Amber: parallel page transitions (isma, Codrops) |

Most wanted: drag the reel, or use the arrow keys. A world: drag the turntable, or press left, right and Enter. Escape goes back.

## Pictures
A figure without a picture gets a 3D stand-in: one of twelve poses in three colours, modelled in `js/sculpt.js`. Pick them under **Edit > Stand-in figure**.
Add a real picture by choosing, dropping or pasting one, or with **Find the character**. On the turntable it stands as an acrylic stand.
**More > Find missing pictures** looks for every figure without one, and only uses a sure match. These are pictures of the character, not of the figure itself.

## Adding figures
- **Add figures** (quick): type a character, press Enter, type the next. `Levi - Attack on Titan - figma` fills in the series and the line too.
- **More > Add a list of figures**: one per line, the same way. Also takes columns pasted from Excel.

The same character by another maker, or in another line or scale, is a different figure: you are told about it, not stopped.

## Buying
Each figure to buy has a level: **Now now**, **Must have**, **Soon** or **Maybe**. Orders show their release month and what is still to pay, and turn red when late.
**Store links** open the figure in each shop. **More > Shopping list** adds up what is owed on orders and what is left to buy, shop by shop, and prints.

## The app, and offline
Published at a web address (https), the page installs as an app: **More > Install the app**. On iPhone and iPad use Share, then Add to Home Screen.
The installed app has shortcuts for search, adding and the shopping list, takes links shared from a store's app, and opens backup files.

Everything works without internet: opening, searching, adding, editing, orders, the 3D pages, the shopping list, backups and your own pictures.
Suggestions then come from `js/known.js`, a built-in list of about 750 characters in English and Arabic; add your own worlds to it.
Only two things need a connection: pictures from the catalogues (ones you ask for offline are fetched when you are back online) and opening store links.

After changing any file run `node tests/sw.test.js --stamp`, or installed copies keep the old version. Try offline mode on localhost with `index.html?sw`.
`node tools/screenshots.js` retakes the pictures shown when installing.

Figures added on one device don't appear on another by themselves: move them with a backup file.

## Your data
Figures are stored in the browser (IndexedDB), separately for each browser, device and address. Use **More > Save a backup file** regularly.
**Restore from a backup** merges: the newer version of each figure wins and nothing is removed.

The names you look up are sent to anilist.co and wikipedia.org. That happens as you type in quick add, and when you press one of the two find buttons. Nothing else leaves the browser.

## Code
- `js/app.js`: lists, forms and actions. `js/pages.js`: the move between pages. `js/stage.js`: the turntable. `js/wheel.js`: the reel. `js/slider.js`: the lists' slider.
- `js/sculpt.js`: the stand-ins. `js/picture.js`: how a figure looks in a list. `js/lookup.js`: AniList and Wikipedia. `js/store.js`: saving. `js/match.js`: search and duplicates. `js/known.js`: the built-in characters. `js/pwa.js` and `sw.js`: the app and its offline copy. `js/splash.js`: the opening logo.
- `css/app.css`: page and forms. `css/home.css`: the home page. `css/lab.css`: figure and world pages.
- Tests: `node --test`
- Libraries: three.js and GSAP. Fonts: Amiri and Noto Kufi Arabic (Open Font License).

The Codrops designs may be used and built upon, but not republished as they are.
