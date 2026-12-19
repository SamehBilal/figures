// The site's own words in Arabic, in English, or both side by side as it was made ("mixed", the default).
// The pages are written in English with Arabic glosses ("Open / افتح"). English hides the glosses; Arabic keeps
// them, drops the English beside them, translates every other piece of English from the table below and turns the
// page right to left. Figures' own names, worlds and notes are never touched: only text that the table knows changes.
// Changing the choice reloads the page.
(function () {
  const KEY = 'ui-lang', MODES = ['mixed', 'en', 'ar'], html = document.documentElement;
  let mode = '';
  try { mode = localStorage.getItem(KEY) || ''; } catch (e) { /* storage refused: mixed */ }
  if (!MODES.includes(mode)) mode = 'mixed';
  html.dataset.ui = mode;
  if (mode === 'ar') { html.lang = 'ar'; html.dir = 'rtl'; }
  const api = window.I18N = { mode, modes: MODES, set(m) { try { localStorage.setItem(KEY, m); } catch (e) { /* nothing to keep it in */ } location.reload(); }, t: s => s };

  // The switch in the More menu, in every mode.
  document.addEventListener('click', e => {
    const b = e.target.closest?.('[data-ui]');
    if (b && b.dataset.ui !== mode) api.set(b.dataset.ui);
  });
  const mark = () => document.querySelectorAll('[data-ui]').forEach(b => b.setAttribute('aria-pressed', b.dataset.ui === mode));
  document.addEventListener('DOMContentLoaded', mark);
  if (mode === 'mixed') return;

  const AR = /[\u0600-\u06FF]/, LAT = /[A-Za-z]/;
  // Where the words are a figure's own, or the brand: left as they are.
  const KEEP = 'script, style, textarea, .logo, [data-raw], .fig, .mini';
  const keep = el => !!el.closest(KEEP) || !!el.closest('[dir=auto]');

  // ---------- Arabic counting ----------
  // One, two, three to ten, eleven and up.
  const N = {
    figure: ['مجسم واحد', 'مجسمان', 'مجسمات', 'مجسمًا'], picture: ['صورة واحدة', 'صورتان', 'صور', 'صورة'], world: ['عالم واحد', 'عالمان', 'عوالم', 'عالمًا'],
    match: ['نتيجة واحدة', 'نتيجتان', 'نتائج', 'نتيجة'], other: ['واحد آخر', 'اثنان آخران', 'أخرى', 'آخر'], maker: ['صانع واحد', 'صانعان', 'صانعين', 'صانعًا'],
    month: ['شهر', 'شهران', 'أشهر', 'شهرًا'], year: ['سنة', 'سنتان', 'سنوات', 'سنة'],
  };
  const count = (n, w) => {
    const f = N[w], v = +String(n).replace(/,/g, '');
    if (!f || isNaN(v)) return null;
    return v === 1 ? f[0] : v === 2 ? f[1] : v % 100 >= 3 && v % 100 <= 10 ? `${n} ${f[2]}` : `${n} ${f[3]}`;
  };
  const UNITS = { figure: 'figure', figures: 'figure', picture: 'picture', pictures: 'picture', world: 'world', worlds: 'world', match: 'match', matches: 'match', other: 'other', others: 'other', maker: 'maker', makers: 'maker', month: 'month', months: 'month', year: 'year', years: 'year' };
  const NUM = '(\\d[\\d,.]*)';
  const unit = s => { const m = s.match(new RegExp(`^${NUM} (figures?|pictures?|worlds?|matches|match|others?|makers?|months?|years?)$`)); return m && count(m[1], UNITS[m[2]]); };

  const MONTHS = { January: 'يناير', February: 'فبراير', March: 'مارس', April: 'أبريل', May: 'مايو', June: 'يونيو', July: 'يوليو', August: 'أغسطس', September: 'سبتمبر', October: 'أكتوبر', November: 'نوفمبر', December: 'ديسمبر' };
  const SHORT = Object.fromEntries(Object.entries(MONTHS).map(([k, v]) => [k.slice(0, 3), v]));

  // ---------- The words ----------
  const D = {
    // Lists and levels
    'Most wanted': 'الأهم', 'To buy': 'للشراء', 'I have': 'عندي', Ordered: 'في الطريق', 'To replace': 'بديل', 'Let go': 'أستغني', Worlds: 'عوالم', 'Worlds I love': 'عوالم أحبها',
    'Want to buy': 'أريد شراءها', 'On my shelf': 'على الرف', 'Letting go': 'سأستغني عنها', 'On the way': 'في الطريق', 'Not mine': 'ليس عندي', 'Had it': 'كان عندي',
    'Now now': 'حالًا', 'Must have': 'لازم', Soon: 'قريبًا', Maybe: 'ربما', 'Not set': 'غير محدد', 'Not marked yet': 'لم تُحدَّد بعد', 'Not marked': 'لم تُحدَّد',
    Anime: 'أنمي', Movie: 'فيلم', Movies: 'أفلام', Series: 'مسلسل', Game: 'لعبة', Games: 'ألعاب', Comics: 'قصص مصورة', Other: 'أخرى',
    // Top, menu and foot
    'Add figures': 'أضف مجسمات', More: 'المزيد', 'Shopping list': 'قائمة الشراء', 'Reports and charts': 'التقارير والرسوم', 'Add a list of figures': 'أضف قائمة مجسمات',
    'Find missing pictures': 'ابحث عن الصور الناقصة', 'Install the app': 'ثبّت التطبيق', 'App and offline': 'التطبيق ودون إنترنت', 'Save a backup file': 'احفظ نسخة احتياطية',
    'Restore from a backup': 'استرجع من نسخة احتياطية', 'Site language': 'لغة الموقع', Reports: 'تقارير', 'Save a backup': 'احفظ نسخة احتياطية', 'Back to top': 'إلى الأعلى',
    'Do I have it?': 'هل عندي؟', 'Search your figures by character, series, maker or barcode': 'ابحث في مجسماتك بالشخصية أو السلسلة أو الصانع أو الباركود',
    'More: add a list, back up, restore': 'المزيد: أضف قائمة، احفظ نسخة، استرجع', Sections: 'الأقسام', 'All lists': 'كل القوائم', 'Mogassamaty, back to the top': 'مجسماتي، إلى الأعلى',
    'Your figures are stored in this browser only. Save a backup file now and then.': 'مجسماتك محفوظة في هذا المتصفح فقط. احفظ نسخة احتياطية من حين لآخر.',
    'Every figure I have, want and am waiting for.': 'كل مجسم عندي أو أريده أو أنتظره.',
    'Most wanted figures. Use the arrow keys to browse and Enter to open.': 'المجسمات الأهم. تنقّل بالأسهم واضغط Enter للفتح.',
    'Previous figure': 'المجسم السابق', 'Next figure': 'المجسم التالي', 'Previous row': 'الصف السابق', 'Next row': 'الصف التالي', 'Drag the reel': 'اسحب البكرة',
    'Where they’re from': 'من أين هي', Screenshots: 'لقطات', Close: 'إغلاق', Open: 'افتح', Done: 'تم', Undo: 'تراجع', Refresh: 'حدّث', Print: 'اطبع', Install: 'ثبّت', 'Try again': 'حاول مجددًا',
    // The home page
    'Now. Not next month, now.': 'الآن. ليس الشهر القادم، الآن.', 'The shelf isn’t finished without it.': 'الرف لا يكتمل من دونه.', 'Soon, if the price is right.': 'قريبًا، إن كان السعر مناسبًا.',
    'Maybe. Ask me again tomorrow.': 'ربما. اسألني غدًا.', 'One day, all of them.': 'يومًا ما، كلها.', 'I keep coming back to this one.': 'أعود إليه كل مرة.',
    '“Do I have this one?”': '«هل هذا عندي؟»', '“On the shelf, where it belongs.”': '«على الرف، حيث مكانه.»', '“Mark a figure as most wanted and it rides here.”': '«علّم مجسمًا بأنه الأهم فيظهر هنا.»', '“Which ones do you have?”': '«أيها عندك؟»',
    'The reel is empty. Which figure do you want most?': 'البكرة فارغة. أي مجسم تريده أكثر؟', 'Add a figure': 'أضف مجسمًا', 'Paste a list': 'الصق قائمة',
    'Nothing to buy. Enjoy it while it lasts.': 'لا شيء للشراء. استمتع بذلك ما دام.', 'No orders on the way.': 'لا طلبات في الطريق.', 'Add an order': 'أضف طلبًا',
    'The figures you own will stand here.': 'ستقف مجسماتك هنا.', 'Add one you have': 'أضف مجسمًا عندك', 'Copies and broken figures go here until you replace them.': 'النسخ المقلدة والمجسمات المكسورة تظهر هنا حتى تستبدلها.',
    'Nothing to let go of. Open a figure and choose “Let it go” to put it here.': 'لا شيء للاستغناء عنه. افتح مجسمًا واختر «أستغني عنه» ليظهر هنا.',
    'Nobody here yet. Say which ones you want, and they line up here.': 'لا أحد هنا بعد. قل أيها تريد فتصطف هنا.', 'The figures you own will stand here. Which ones are yours?': 'ستقف مجسماتك هنا. أيها عندك؟',
    'Go through the figures': 'مرّ على المجسمات', 'Write where a figure comes from, and its anime, movie or game gets a place here.': 'اكتب من أين جاء المجسم، فيأخذ أنميه أو فيلمه أو لعبته مكانًا هنا.',
    'Which ones do you have?': 'أيها عندك؟', 'All figures': 'كل المجسمات', 'The figure': 'المجسم', 'Where it stands': 'أين يقف', 'See them together': 'اعرضها معًا',
    'The same character': 'الشخصية نفسها', 'From the same world': 'من العالم نفسه', 'No 3D here, so the hero shows only its cards.': 'لا ثلاثي الأبعاد هنا، فتظهر البطاقات فقط.',
    // What a figure is
    'You have it': 'عندك', 'You don’t have it': 'ليس عندك', 'It’s ordered': 'مطلوب', 'You had it and let it go': 'كان عندك واستغنيت عنه', 'on your most wanted': 'في الأهم',
    'on your buy list': 'في قائمة الشراء', 'on display': 'معروض', 'back in its box': 'في علبته', 'never opened': 'لم يُفتح', 'letting it go': 'ستستغني عنه',
    'now now': 'حالًا', 'must have': 'لازم', soon: 'قريبًا', maybe: 'ربما', 'Out this month': 'يصدر هذا الشهر', 'Out this year': 'يصدر هذا العام',
    'the original': 'الأصل', 'a whole one': 'واحدًا سليمًا',
    // Search
    'You already have it': 'عندك بالفعل', 'It’s ordered already': 'طلبته بالفعل', 'Not yet. It’s on your buy list': 'ليس بعد. إنه في قائمة الشراء', 'No exact match. Is it one of these?': 'لا تطابق تام. هل هو أحد هذه؟',
    'It’s listed, but you haven’t marked if you have it': 'إنه في القائمة، لكنك لم تحدد إن كان عندك', 'Add to buy list': 'أضف إلى قائمة الشراء', 'Add as one I have': 'أضف كمجسم عندي',
    'All results, by category': 'كل النتائج حسب الفئة', 'Search results': 'نتائج البحث', 'Close search results': 'أغلق نتائج البحث', 'Every match': 'كل النتائج', 'Show every match': 'اعرض كل النتائج', 'Show all': 'اعرض الكل',
    'Type a character, a series, a maker or a barcode.': 'اكتب شخصية أو سلسلة أو صانعًا أو باركود.', 'Where they are': 'أين هي', 'How close the match is': 'مدى التطابق', Kinds: 'الأنواع', Makers: 'الصانعون', Lines: 'الخطوط', Scales: 'المقاسات',
    'Exact match': 'تطابق تام', 'All the words': 'كل الكلمات', 'Some of the words': 'بعض الكلمات', 'you have': 'عندك', 'not marked yet': 'لم تُحدَّد بعد', 'on the way': 'في الطريق',
    world: 'عالم', worlds: 'عوالم', maker: 'صانع', makers: 'صانعون', 'exact match': 'تطابق تام', 'exact matches': 'تطابق تام', 'Share of each list': 'نصيب كل قائمة', match: 'نتيجة', matches: 'نتائج',
    // An opened figure
    'Made by': 'من صنع', 'Looking for': 'أبحث عن', 'To pay': 'للدفع', 'Nothing, it’s paid': 'لا شيء، مدفوع', 'It’s a copy, need the original': 'نسخة وأحتاج الأصل', 'Broken or missing parts': 'مكسور أو ناقص',
    'Let it go': 'أستغني عنه', 'In its box': 'في علبته', 'No notes yet. Use Edit to write some.': 'لا ملاحظات بعد. اكتب بعضها من «تعديل».', 'Not here': 'ليس هنا',
    'Have it': 'عندي', 'Want it': 'أريده', No: 'لا', 'No to it': 'لا', 'All marked': 'حُدّدت كلها', Edit: 'تعديل', 'I ordered it': 'طلبته', 'I got it': 'وصلني', 'It arrived': 'وصل',
    'Replaced it': 'استبدلته', 'It’s gone': 'خرج', 'Keep it': 'يبقى', 'Order cancelled': 'أُلغي الطلب', 'Look it up': 'ابحث عنه', 'MyFigureCollection ↗': 'MyFigureCollection ↗', 'Pictures ↗': 'صور ↗',
    // The figure form
    'Add a figure': 'أضف مجسمًا', 'Edit figure': 'عدّل المجسم', 'Choose a picture': 'اختر صورة', 'Or drop one here, or copy a picture from a store page and paste it.': 'أو أفلت صورة هنا، أو انسخ صورة من صفحة متجر والصقها.',
    'Remove picture': 'احذف الصورة', 'Character or figure': 'الشخصية أو المجسم', From: 'من', 'the anime, movie or game': 'الأنمي أو الفيلم أو اللعبة', 'Find the character': 'ابحث عن الشخصية',
    'From a built-in list, anilist.co and wikipedia.org': 'من قائمة مدمجة وanilist.co وwikipedia.org', Kind: 'النوع', 'Do you have it?': 'هل هو عندك؟', 'Not yet': 'ليس بعد', 'I have it': 'عندي',
    'I had it, it’s gone': 'كان عندي وخرج', 'It’s a copy, I need the original': 'نسخة وأحتاج الأصل', 'It’s broken or missing parts': 'مكسور أو ناقص', 'I want to let it go': 'أريد الاستغناء عنه',
    'rides the reel at the top': 'يظهر في البكرة أعلى الصفحة', 'How much do you want it?': 'ما مدى رغبتك فيه؟', 'Where does it stand?': 'أين يقف؟', 'On display': 'معروض', 'Back in its box': 'في علبته', 'Never opened': 'لم يُفتح',
    Maker: 'الصانع', Line: 'الخط', Scale: 'المقاس', 'Height (cm)': 'الطول (سم)', Price: 'السعر', Currency: 'العملة', 'Paid so far': 'المدفوع حتى الآن', Shop: 'المتجر', 'Release month': 'شهر الصدور',
    'Store links': 'روابط المتاجر', 'Add another link': 'أضف رابطًا آخر', 'More details': 'تفاصيل أكثر', Version: 'الإصدار', Barcode: 'الباركود', 'Version you want': 'الإصدار الذي تريده', 'Where it’s kept': 'أين يُحفظ',
    Notes: 'ملاحظات', Delete: 'احذف', Cancel: 'إلغاء', 'Save figure': 'احفظ المجسم', 'Save changes': 'احفظ التغييرات', 'Add it anyway': 'أضفه على أي حال', 'Add figure': 'أضف المجسم', Remove: 'احذف',
    'Write which character or figure it is first.': 'اكتب أولًا أي شخصية أو مجسم هو.', 'That isn’t a web address. Copy it from the store’s page, like https://store.com/figure': 'هذا ليس عنوان ويب. انسخه من صفحة المتجر، مثل https://store.com/figure',
    // Quick add and a list
    'These are': 'هذه', 'How much do you want them?': 'ما مدى رغبتك فيها؟', Character: 'الشخصية', Add: 'أضف', 'Fill in all the details': 'املأ كل التفاصيل', 'Add them as': 'أضفها كـ',
    'Enter adds it and clears the box for the next one. Pick a suggestion to get its picture too.': 'Enter يضيفه ويفرّغ الخانة للتالي. اختر اقتراحًا لتأخذ صورته أيضًا.',
    'One figure per line: character - series - line': 'مجسم في كل سطر: الشخصية - السلسلة - الخط', Suggestions: 'اقتراحات', Show: 'اعرض', Find: 'ابحث',
    'Nobody by that name is waiting to be marked.': 'لا أحد بهذا الاسم ينتظر التحديد.', 'Type the character’s name first.': 'اكتب اسم الشخصية أولًا.', 'Looking for more…': 'أبحث عن المزيد…',
    'Nothing found. Fill it in yourself and add a picture.': 'لم أجد شيئًا. املأه بنفسك وأضف صورة.', 'Already saved here or repeated in the list, so skipped:': 'محفوظ هنا من قبل أو مكرر في القائمة، فتُرك:',
    'You’re offline, so these come from the built-in list. The picture is fetched when you’re back online.': 'أنت دون إنترنت، فهذه من القائمة المدمجة. تُجلب الصورة حين تتصل.',
    'Couldn’t reach the catalogues, and the built-in list doesn’t have this one. Fill it in yourself.': 'تعذّر الوصول إلى الفهارس، والقائمة المدمجة لا تعرفه. املأه بنفسك.',
    // Messages
    'Changes saved': 'حُفظت التغييرات', 'Figure added': 'أُضيف المجسم', 'Figure deleted': 'حُذف المجسم', 'You have one': 'عندك واحد', 'Already listed': 'موجود في القائمة', 'Keeping it': 'سيبقى',
    'On your buy list': 'في قائمة الشراء', 'Ordered. It’s on its way.': 'طُلب. إنه في الطريق.', 'Marked as gone. Search will still remember it.': 'عُلّم أنه خرج. سيتذكره البحث.',
    'Marked as not yours. Search will still remember it.': 'عُلّم أنه ليس لك. سيتذكره البحث.', 'Back on the buy list': 'عاد إلى قائمة الشراء', 'Marked as replaced': 'عُلّم أنه استُبدل',
    'That picture couldn’t be opened. Try a JPG or PNG.': 'تعذّر فتح هذه الصورة. جرّب JPG أو PNG.', 'That picture couldn’t be downloaded. You can add one yourself.': 'تعذّر تنزيل الصورة. يمكنك إضافة واحدة بنفسك.',
    'That page only gave its address, not the picture. Copy the picture and paste it here instead.': 'أعطت الصفحة عنوانها فقط لا الصورة. انسخ الصورة والصقها هنا.',
    'Every figure has a picture': 'لكل مجسم صورة', 'Couldn’t reach the catalogues. Try again when you’re online.': 'تعذّر الوصول إلى الفهارس. حاول حين تتصل.',
    'No sure matches found. You can add your own pictures.': 'لم أجد تطابقًا أكيدًا. يمكنك إضافة صورك.', 'That isn’t a Mogassamaty backup file.': 'هذا ليس ملف نسخة احتياطية من مجسماتي.',
    'Everything in that backup is already here': 'كل ما في هذه النسخة موجود هنا', 'Still to pay on orders': 'الباقي على الطلبات',
    'That wasn’t saved: this browser refused to store it. Save a backup file and free up some space.': 'لم يُحفظ: رفض المتصفح تخزينه. احفظ نسخة احتياطية وأفرغ بعض المساحة.',
    'This browser isn’t letting the page store anything, so figures can’t be saved. Leave private browsing, or open it in another browser.': 'هذا المتصفح لا يسمح للصفحة بحفظ شيء، فلا يمكن حفظ المجسمات. اخرج من التصفح الخاص أو افتحها في متصفح آخر.',
    'Nothing to buy. Figures you want, and ones that need replacing, show up here.': 'لا شيء للشراء. المجسمات التي تريدها والتي تحتاج بديلًا تظهر هنا.',
    // Reports
    'Where everything stands': 'أين يقف كل شيء', 'Pokémon, region by region': 'بوكيمون، منطقة بمنطقة', 'Worlds with the most figures': 'العوالم الأكثر مجسمات',
    'To buy: how much you want it': 'للشراء: ما مدى رغبتك', 'Most expensive to buy': 'الأغلى للشراء', 'Where they stand': 'أين تقف', 'Figures that need something': 'مجسمات تحتاج شيئًا',
    'Need the original': 'تحتاج الأصل', 'To let go': 'للاستغناء', 'New on the shelf': 'جديد على الرف', 'By the month you added or marked them.': 'حسب شهر إضافتها أو تحديدها.',
    'Orders, by release month': 'الطلبات حسب شهر الصدور', 'Show charts': 'اعرض الرسوم', 'Show numbers': 'اعرض الأرقام', 'No figures on this list yet.': 'لا مجسمات في هذه القائمة بعد.',
    'figures on my shelf': 'مجسمًا على الرف', 'to buy': 'للشراء', 'on the way': 'في الطريق', 'worlds on the shelf': 'عالمًا على الرف', 'spent on the shelf': 'أُنفق على الرف', 'marked so far': 'حُدّد حتى الآن',
    // The app and offline
    'Install Mogassamaty': 'ثبّت مجسماتي', 'Mogassamaty app': 'تطبيق مجسماتي', 'Offline saving works on the published site.': 'الحفظ دون إنترنت يعمل على الموقع المنشور.',
    'Getting ready to save the app for offline…': 'أستعد لحفظ التطبيق للعمل دون إنترنت…', 'Saved on this device. Everything opens without internet.': 'محفوظ على هذا الجهاز. كل شيء يفتح دون إنترنت.',
    'Mogassamaty is installed. Open it from your home screen or apps.': 'مجسماتي مثبّت. افتحه من الشاشة الرئيسية أو التطبيقات.', 'Your lists': 'قوائمك', 'A figure': 'مجسم', 'A world': 'عالم',
    'A newer version of this page is ready.': 'نسخة أحدث من هذه الصفحة جاهزة.', 'You’re offline. Your figures, search and changes all still work.': 'أنت دون إنترنت. مجسماتك والبحث والتغييرات كلها تعمل.',
    'Without internet you can open, search, add, edit, move and back up figures, print the shopping list, and add your own pictures. Character suggestions come from a built-in list. Only finding pictures online and opening store links need a connection.': 'دون إنترنت يمكنك فتح المجسمات والبحث فيها وإضافتها وتعديلها ونقلها وحفظ نسخة منها، وطباعة قائمة الشراء، وإضافة صورك. اقتراحات الشخصيات من قائمة مدمجة. البحث عن الصور وفتح روابط المتاجر فقط يحتاجان اتصالًا.',
    'Your phone is set to save data, so the pictures haven’t been downloaded yet (about 35 MB).': 'هاتفك مضبوط على توفير البيانات، فلم تُنزَّل الصور بعد (نحو 35 ميغابايت).',
    'The app on iPhone and iPad keeps its own list. If you changed anything here, save a backup first and restore it in the app.': 'التطبيق على iPhone وiPad يحتفظ بقائمته. إن غيّرت شيئًا هنا، احفظ نسخة أولًا واسترجعها في التطبيق.',
    "Open the browser’s menu.": 'افتح قائمة المتصفح.', Tap: 'اضغط', Share: 'مشاركة', 'in the browser.': 'في المتصفح.', Choose: 'اختر', 'Add to Home Screen': 'إضافة إلى الشاشة الرئيسية', 'Install app': 'تثبيت التطبيق', 'Add to Home screen': 'إضافة إلى الشاشة الرئيسية', or: 'أو',
    Arabic: 'عربي', English: 'إنجليزي', Figure: 'مجسم', figure: 'مجسم', 'Anime figure': 'مجسم أنمي', 'Movie figure': 'مجسم فيلم', 'Series figure': 'مجسم مسلسل', 'Game figure': 'مجسم لعبة', 'Comics figure': 'مجسم قصص مصورة',
  };
  const look = (t, ctx) => { for (const c of ctx) if (D[`${c}:${t}`]) return D[`${c}:${t}`]; return D[t] || D[t[0].toUpperCase() + t.slice(1)] || null; };
  const needs = s => { const p = s.split(' and ').map(x => D[x]); return p.every(Boolean) ? p.join(' و') : null; };

  // ---------- Sentences with numbers or names in them ----------
  let ctx = [];
  const T = s => core(s, ctx) ?? s;
  const R = [
    // A quoted line: “The shelf isn’t finished without it.”
    [/^“([\s\S]+)”$/, m => { const v = core(m[1], ctx); return v && `«${v}»`; }],
    [/^You have it, but need (.+)$/, m => needs(m[1]) && `عندك، لكن تحتاج ${needs(m[1])}`],
    [/^replaces yours: need (.+)$/, m => needs(m[1]) && `بدل الذي عندك: تحتاج ${needs(m[1])}`],
    [/^You have one of these: (.+)$/, m => `عندك واحد منها: ${m[1]}`],
    [/^You have (\d+) of these (\d+)$/, m => `عندك ${m[1]} من هذه الـ${m[2]}`],
    [/^(.+) is ordered already$/, m => `${m[1]} مطلوب بالفعل`],
    [/^Not yet\. (\d+) are on your buy list$/, m => `ليس بعد. ${m[1]} في قائمة الشراء`],
    [/^Not yet\. (.+) is on your buy list$/, m => `ليس بعد. ${m[1]} في قائمة الشراء`],
    [new RegExp(`^${NUM} figures? like this, not marked yet$`), m => `${count(m[1], 'figure')} هكذا، لم تُحدَّد بعد`],
    [new RegExp(`^${NUM} figures? marked as (yours|not yours)$`), m => `عُلّم ${count(m[1], 'figure')} ${m[2] === 'yours' ? 'أنها لك' : 'أنها ليست لك'}`],
    [/^(.+) is on your shelf$/, m => `${m[1]} على رفك`],
    [/^(\d[\d,]*) left to mark$/, m => `باقٍ ${m[1]}`],
    [/^I have all (\d+)$/, m => `كلها عندي (${m[1]})`],
    [/^Mark which figures I have \(([\d,]+)\)$/, m => `حدّد المجسمات التي عندي (${m[1]})`],
    [new RegExp(`^${NUM} figures? not marked yet$`), m => `${count(m[1], 'figure')} لم تُحدَّد بعد`],
    [/^Last backup: (.+)$/, m => `آخر نسخة احتياطية: ${m[1]}`],
    [/^Finding pictures, (\d+) to go$/, m => `أبحث عن الصور، باقٍ ${m[1]}`],
    [new RegExp(`^Looking for ${NUM} pictures? of the characters\\. You can keep using the page\\.$`), m => `أبحث عن ${count(m[1], 'picture')} للشخصيات. يمكنك مواصلة استخدام الصفحة.`],
    [new RegExp(`^You’re offline\\. ${NUM} pictures? will be looked for when you’re back online\\.$`), m => `أنت دون إنترنت. سأبحث عن ${count(m[1], 'picture')} حين تتصل.`],
    [/^Saving pictures for offline: ([\d,]+) of ([\d,]+)$/, m => `أحفظ الصور للعمل دون إنترنت: ${m[1]} من ${m[2]}`],
    [/^([\d,]+) of ([\d,]+) pictures saved\. The rest download when you’re online\.$/, m => `حُفظت ${m[1]} من ${m[2]} صورة. الباقي يُنزَّل حين تتصل.`],
    [/^Out ([A-Z][a-z]{2}) (\d{4})$/, m => SHORT[m[1]] && `يصدر ${SHORT[m[1]]} ${m[2]}`],
    [/^Was due ([A-Z][a-z]{2}) (\d{4})$/, m => SHORT[m[1]] && `كان موعده ${SHORT[m[1]]} ${m[2]}`],
    [/^Released ([A-Z][a-z]{2}) (\d{4})$/, m => SHORT[m[1]] && `صدر ${SHORT[m[1]]} ${m[2]}`],
    [/^Out (\d{4})$/, m => `يصدر ${m[1]}`],
    [/^EGP ([\d,.]+)$/, m => `${m[1]} جنيه`],
    [/^(.+) between us\.$/, m => `${T(m[1])} بيننا.`],
    [/^(.+) for the lot$/, m => `${T(m[1])} للكل`],
    [/^(.+) still to pay$/, m => `${T(m[1])} باقٍ للدفع`],
    [/^(.+) for those with a price$/, m => `${T(m[1])} للتي لها سعر`],
    [/^Only those priced in (.+)\.$/, m => `فقط التي سعرها بـ${m[1]}.`],
    [/^of ([\d,]+) in the catalogue$/, m => `من ${m[1]} في الكتالوج`],
    [/^([\d,]+) of the ([\d,]+) listed here, ([\d.]+%)$/, m => `${m[1]} من ${m[2]} هنا، ${m[3]}`],
    [/^How much you want (.+)$/, m => `ما مدى رغبتك في ${m[1]}`],
    [/^Remove (.+)$/, m => `احذف ${m[1]}`],
    [/^Open (.+)$/, m => `افتح ${m[1]}`],
    [/^matches? for “(.+)”$/, m => `للبحث عن «${m[1]}»`],
    [/^Nothing on any of your lists matches$/, () => 'لا شيء في قوائمك يطابق'],
    [new RegExp(`^You have ${NUM} of ${NUM}, (\\d+%)$`), m => `عندك ${m[1]} من ${m[2]}، ${m[3]}`],
    [new RegExp(`^${NUM} of ${NUM} you have$`), m => `عندك ${m[1]} من ${m[2]}`],
    [new RegExp(`^(.+), (\\d+%) of ${NUM}$`), m => unit(m[1]) && `${unit(m[1])}، ${m[2]} من ${m[3]}`],
    [/^(.+) with none written\.$/, m => unit(m[1]) && `${unit(m[1])} بلا قيمة مكتوبة.`],
    [/^(\d+)% match$/, m => `تطابق ${m[1]}%`],
    [/^([A-Z][a-z]+) (\d{4})$/, m => MONTHS[m[1]] && `${MONTHS[m[1]]} ${m[2]}`],
    [/^([A-Z][a-z]{2}) (\d{4})$/, m => SHORT[m[1]] && `${SHORT[m[1]]} ${m[2]}`],
    [/^([A-Z][a-z]{2})$/, m => SHORT[m[1]] || null],
    [new RegExp(`^${NUM} of ${NUM}$`), m => `${m[1]} من ${m[2]}`],
    [/^(\d+)%$/, m => m[0]],
    [/^(.+), ([\d.]+%)$/, m => `${T(m[1])}، ${m[2]}`],
    [/^([^:]+): (.+)$/, m => { const a = core(m[1], ctx), b = core(m[2], ctx); return a || b ? `${a || m[1]}: ${b || m[2]}` : null; }],
    [/^(.+), (\d[\d,.]* \w+)$/, m => unit(m[2]) && `${T(m[1])}، ${unit(m[2])}`],
    [/^(.*)\. ([^.]+)$/, m => { const b = core(m[2], ctx); return b && `${m[1]}. ${b}`; }],
  ];
  function core(t, c) {
    if (!LAT.test(t)) return null;
    const hit = look(t, c) || unit(t);
    if (hit) return hit;
    for (const [re, f] of R) { const m = t.match(re); if (m) { const v = f(m); if (v) return v; } }
    if (t.endsWith('.') && !t.endsWith('..')) { const v = core(t.slice(0, -1), c); if (v) return v + '.'; }
    if (t.includes(' · ')) { const p = t.split(' · '), v = p.map(x => LAT.test(x) ? core(x, c) : x); if (v.every(Boolean)) return v.join(' · '); }
    // A label read aloud, made of parts: "Title, Read: 60 pages, Left: 143 pages". The parts it knows change.
    if (t.includes(', ')) { const p = t.split(', '), v = p.map(x => core(x, c)); if (v.some(Boolean)) return p.map((x, i) => v[i] || x).join('، '); }
    return null;
  }
  // "Now now / حالًا", "Arabic / عربي (3)": the side for this mode, keeping a count at the end.
  function side(t) {
    const m = t.match(/^(.*[A-Za-z].*?) \/ ([^A-Za-z]*[\u0600-\u06FF][^A-Za-z]*?)(\s*\(\d[\d,]*\))?$/);
    return m && (mode === 'en' ? m[1] : m[2]) + (m[3] || '');
  }
  function say(s, c) {
    const m = s.match(/^(\s*)([\s\S]*?)(\s*)$/), t = m[2].replace(/\s+/g, ' ');
    if (!t || !LAT.test(t)) return null;
    let v = side(t);
    if (v == null && mode === 'ar') { ctx = c; v = core(t, c); }
    return v == null ? null : m[1] + v + m[3];
  }
  const where = el => { const c = []; if (el.closest('#reports, #rpList, #results')) c.push('rp'); const p = el.closest('legend, h3, dt, th'); if (p) c.push(p.localName); return c; };
  api.t = s => (mode === 'ar' ? say(s, []) : side(s)) ?? s;

  // ---------- The glosses ----------
  // An Arabic gloss beside English words, as in "Open / <span lang=ar>افتح</span>".
  const glossy = n => n.nodeType === 3 && LAT.test(n.data);
  function gloss(el) {
    if (el.dataset.g || el === html || el === document.body || el.localName === 'a' || el.closest('.logo, .fig, [dir=auto], [data-raw]')) return;
    el.dataset.g = '1';
    if (el.matches('.sec-head > p.lbl')) {
      const h = el.parentElement.querySelector('.sec-h');
      if (mode === 'ar' && h) h.textContent = el.textContent;
      el.hidden = true;
      return;
    }
    // "Add books<span class=wide-only> / <span ar>…</span></span>": the English is outside the wrapper.
    let host = el;
    const sib = x => { const a = []; for (let n = x.previousSibling; n; n = n.previousSibling) a.push(n); return a; };
    if (!sib(el).some(glossy) && el.parentElement?.matches('.wide-only')) host = el.parentElement;
    const before = sib(host);
    if (!before.some(glossy)) return;
    if (mode === 'en') {
      if (host !== el) host.hidden = true;
      else { el.hidden = true; const t = before.find(n => n.nodeType === 3); if (t) t.data = t.data.replace(/\s*\/\s*$/, ''); }
      return;
    }
    host.classList.remove('wide-only');
    if (host !== el) sib(el).forEach(n => { if (n.nodeType === 3) n.data = ''; });
    let rest = '';
    for (const n of before) {
      if (n.nodeType === 3) { const left = n.data.replace(/[A-Za-z][A-Za-z’'.,:;!?&-]*|\//g, '').trim(); if (left) rest = left + ' ' + rest; n.data = n.data.trim() ? ' ' : n.data; }
      else if (n.localName === 'br') n.hidden = true;
    }
    // What is left of the English, a number in brackets say, goes after the Arabic unless the Arabic has it already.
    rest = rest.split(/\s+/).filter(w => w && !el.textContent.includes(w.replace(/[()]/g, ''))).join(' ');
    if (rest) el.after(' ' + rest);
  }

  // ---------- Walking the page ----------
  const ATTRS = ['placeholder', 'aria-label', 'data-tip', 'title', 'data-rtip'];
  function text(n) {
    const el = n.parentElement;
    if (!el || !LAT.test(n.data) || keep(el)) return;
    const v = say(n.data, where(el));
    if (v != null && v !== n.data) n.data = v;
  }
  function attr(el, a) {
    const s = el.getAttribute(a);
    if (!s || !LAT.test(s) || el.closest('[data-raw]')) return;
    const c = where(el), v = s.split('\n').map(l => say(l, c) ?? l).join('\n');
    if (v !== s) el.setAttribute(a, v);
  }
  function run(root) {
    if (root.nodeType === 3) return text(root);
    if (root.nodeType !== 1) return;
    if (root.matches('.ar, [lang=ar]')) gloss(root);
    root.querySelectorAll('.ar, [lang=ar]').forEach(gloss);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), all = [];
    while (w.nextNode()) all.push(w.currentNode);
    all.forEach(text);
    for (const a of ATTRS) { if (root.hasAttribute(a)) attr(root, a); root.querySelectorAll(`[${a}]`).forEach(el => attr(el, a)); }
  }
  new MutationObserver(list => {
    for (const m of list) {
      if (m.type === 'childList') m.addedNodes.forEach(n => n.isConnected && run(n));
      else if (m.type === 'characterData') text(m.target);
      else attr(m.target, m.attributeName);
    }
  }).observe(html, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  document.addEventListener('DOMContentLoaded', () => run(document.body));
})();
