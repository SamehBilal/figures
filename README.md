# Mogassamaty · مجسماتي

A personal figure tracker for the anime, movies and games I love: what I have, what I want, and what is on its way. Search it before buying a figure.
It is the sister of [books](https://github.com/SamehBilal/books), and shares its look: fonts, colours, menus, buttons and pop-ups.

Open `index.html` in a browser. There is nothing to install.

It comes with a catalogue: every Pokémon (1,025), over 400 Marvel heroes and villains, and 137 anime characters from 21 series (Attack on Titan, Solo Leveling, Demon Slayer, Bleach, Jujutsu Kaisen, Naruto and more), each with a picture.
The anime characters, and the few Pokémon and Marvel ones Good Smile Company makes, show a photo of a real figure (mostly Pop Up Parade, figma and Nendoroid) with a link to it and its price in yen. The rest show a picture of the character. They start as **not marked yet**,
and don't count as yours until you say so. Press **Which ones do you have?** above the lists and choose **Have it**, **Want it** or **No**. You can pick one region or side at a time,
search by name in English (and Arabic for the best known), and answer for a whole group at once. Search results have the same three buttons.

Press Enter in the search box, or **All results, by category**, for a full page of every match, counted by list, world, kind, maker, line and scale. Press a bar to see only those figures.

## Sections
| Section | What goes there | Design from the `templates` repo |
|---|---|---|
| Most wanted | The figures you want most | Nederburg Stories 3D Hero (Sohrab Zia), with the bicycle wheel turned into a film reel |
| The lists | Want to buy, Ordered, On my shelf, To replace, Letting go. Each can be narrowed to anime, movies, series, games or comics | Simple Multi-Item Slider with CSS Animations and jQuery (Codrops), without the jQuery |
| Worlds I love | One column for each anime, movie or game | Character Showcase Gallery (pleasedonotdisturb) |
| A figure, and a world | Details, orders, notes and related figures; everyone from one world on a turntable | Amber: parallel page transitions (isma, Codrops) |

Most wanted: drag the reel, or use the arrow keys. A world: drag the turntable, or press left, right and Enter. Escape goes back.

## Pictures
Catalogue figures have theirs in `assets/figures`. Anything else shows a plain silhouette with its initials until you add a picture: choose, drop or paste one, or use **Find the character**.
On the turntable every picture stands as an acrylic stand.
**More > Find missing pictures** looks for every figure of yours without one, and only uses a sure match. These are pictures of the character, not of the figure itself.

## Adding figures
- **Add figures** (quick): type a character, press Enter, type the next. `Levi - Attack on Titan - figma` fills in the series and the line too.
- **More > Add a list of figures**: one per line, the same way. Also takes columns pasted from Excel.

The same character by another maker, or in another line or scale, is a different figure: you are told about it, not stopped.
Adding someone from the catalogue who isn't marked yet marks them, instead of adding them twice.

## Buying
Each figure to buy has a level: **Now now**, **Must have**, **Soon** or **Maybe**. Orders show their release month and what is still to pay, and turn red when late.
**Store links** open the figure in each shop. **More > Shopping list** adds up what is owed on orders and what is left to buy, shop by shop, and prints.

## Site language
**More > Site language** shows the site in Arabic (right to left), in English, or in both side by side as before. It changes the site's own words only, never the figures' names.

## Reports
**Reports** shows how many you have, want and are waiting for, how complete each Pokémon region and side of Marvel is, makers, scales, money, and new figures month by month.
Press any bar or square to see the figures behind it. **Show numbers** turns the charts into tables.

## The app, and offline
Published at a web address (https), the page installs as an app: **More > Install the app**. On iPhone and iPad use Share, then Add to Home Screen.
The installed app has shortcuts for search, adding, the shopping list and reports, takes links shared from a store's app, and opens backup files.

After the first visit it saves every picture of the catalogue too (about 30 MB, in the background); **More > Install the app** shows how far it is. With data saving on, it asks first.

Everything works without internet: opening, searching, adding, editing, orders, the 3D pages, reports, the shopping list, backups and your own pictures.
Suggestions then come from `js/known.js`, a built-in list of characters in English and Arabic, and from the catalogue. Add your own worlds to it.
Opened straight from the disk instead of a web address, the reel and the turntable show flat pictures, because browsers keep picture files out of 3D there.
Only two things need a connection: pictures from the catalogues (ones you ask for offline are fetched when you are back online) and opening store links.

After changing any file run `node tests/sw.test.js --stamp`, or installed copies keep the old version. Try offline mode on localhost with `index.html?sw`.
`node tools/screenshots.js` retakes the pictures shown when installing.

Figures added on one device don't appear on another by themselves: move them with a backup file.

## Your data
Figures are stored in the browser (IndexedDB), separately for each browser, device and address. Use **More > Save a backup file** regularly.
**Restore from a backup** merges: the newer version of each figure wins and nothing is removed. Catalogue figures you haven't marked are left out, since every copy of the app has them.

The names you look up are sent to anilist.co and wikipedia.org. That happens as you type in quick add, and when you press one of the two find buttons. Nothing else leaves the browser.

## Code
- `js/app.js`: lists, forms and actions. `js/pages.js`: the move between pages. `js/stage.js`: the turntable. `js/wheel.js`: the reel. `js/slider.js`: the lists' slider.
- `js/catalog.js`: the Pokémon, Marvel and anime catalogue, and the real figures (REAL); raise its VERSION after adding names, and browsers that have it get the new ones and the new photos. `js/results.js`: the search results page. `js/i18n.js`: the site language. `js/reports.js`: the reports. `js/studio.js`: light and shadows for the 3D parts. `js/picture.js`: how a figure looks in a list. `js/lookup.js`: AniList and Wikipedia. `js/store.js`: saving. `js/match.js`: search and duplicates. `js/known.js`: the built-in characters. `js/pwa.js` and `sw.js`: the app and its offline copy. `js/splash.js`: the opening logo.
- `css/app.css`: page and forms. `css/home.css`: the home page. `css/lab.css`: figure and world pages. `css/reports.css`: the reports.
- Tests: `node --test`
- Libraries: three.js and GSAP. Fonts: Amiri and Noto Kufi Arabic (Open Font License).

The Codrops designs may be used and built upon, but not republished as they are.

Photos of real figures come from Good Smile Company (goodsmile.com, © their makers and licensors). Pokémon names and pictures come from PokeAPI (Pokémon HOME renders, © Nintendo, Creatures Inc., GAME FREAK inc.). Marvel names and pictures come from akabab/superhero-api and Wikipedia (© Marvel). They are here for personal use.
