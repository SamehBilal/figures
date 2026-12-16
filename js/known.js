// Well-known characters, so typing a name gives suggestions without internet too.
// One world per line: kind | name | Arabic name | characters. A character is Name=Arabic, where the Arabic is optional. Add your own worlds here.
// Pokémon and Marvel are in js/catalog.js, with their pictures.
(function () {
  const CATALOG = typeof module !== 'undefined' ? require('./catalog.js') : window.Catalog;
  const LIST = `
anime|Pokémon|بوكيمون|Ash Ketchum=آش
anime|One Piece|ون بيس|Monkey D. Luffy=لوفي,Roronoa Zoro=زورو,Nami=نامي,Usopp=يوسوب,Sanji=سانجي,Tony Tony Chopper=تشوبر,Nico Robin=روبين,Franky=فرانكي,Brook=بروك,Jinbe=جينبي,Portgas D. Ace=ايس,Sabo=سابو,Trafalgar Law=لو,Shanks=شانكس,Boa Hancock=هانكوك,Dracule Mihawk=ميهوك,Kaido=كايدو,Yamato=ياماتو,Donquixote Doflamingo=دوفلامينغو,Eustass Kid=كيد,Gol D. Roger=روجر,Edward Newgate=اللحية البيضاء
anime|Naruto Shippuden|ناروتو|Naruto Uzumaki=ناروتو,Sasuke Uchiha=ساسكي,Sakura Haruno=ساكورا,Kakashi Hatake=كاكاشي,Itachi Uchiha=ايتاتشي,Madara Uchiha=مادارا,Gaara=غارا,Hinata Hyuga=هيناتا,Jiraiya=جيرايا,Minato Namikaze=ميناتو,Rock Lee=روك لي,Pain=باين,Obito Uchiha=اوبيتو,Shikamaru Nara=شيكامارو,Tsunade=تسونادي,Orochimaru=اوروتشيمارو,Kurama=كوراما
anime|Dragon Ball Z|دراغون بول|Son Goku=غوكو,Vegeta=فيجيتا,Son Gohan=غوهان,Piccolo=بيكولو,Frieza=فريزا,Trunks=ترانكس,Cell=سيل,Majin Buu=ماجين بو,Krillin=كريلين,Bulma=بولما,Broly=برولي,Beerus=بيروس,Master Roshi=روشي,Android 18=اندرويد 18,Shenron=شينرون,Gogeta=غوجيتا,Vegito=فيجيتو
anime|Attack on Titan|هجوم العمالقة|Eren Yeager=ايرين,Mikasa Ackerman=ميكاسا,Armin Arlert=ارمين,Levi Ackerman=ليفاي,Erwin Smith=ايروين,Hange Zoe=هانجي,Annie Leonhart=آني,Reiner Braun=راينر,Armored Titan=العملاق المدرع,Colossal Titan=العملاق الضخم,Attack Titan=العملاق المهاجم,Beast Titan
anime|Demon Slayer|قاتل الشياطين|Tanjiro Kamado=تانجيرو,Nezuko Kamado=نيزوكو,Zenitsu Agatsuma=زينيتسو,Inosuke Hashibira=اينوسكي,Rengoku Kyojuro=رينغوكو,Giyu Tomioka=غيو,Shinobu Kocho=شينوبو,Tengen Uzui=تينغن,Muichiro Tokito=مويتشيرو,Mitsuri Kanroji=ميتسوري,Muzan Kibutsuji=موزان,Akaza=اكازا,Kokushibo
anime|Jujutsu Kaisen|جوجوتسو كايسن|Satoru Gojo=غوجو,Yuji Itadori=ايتادوري,Megumi Fushiguro=ميغومي,Nobara Kugisaki=نوبارا,Ryomen Sukuna=سوكونا,Kento Nanami=نانامي,Suguru Geto=غيتو,Toji Fushiguro=توجي,Yuta Okkotsu=يوتا,Maki Zenin=ماكي,Panda=باندا
anime|My Hero Academia|أكاديمية بطلي|Izuku Midoriya=ميدوريا,Katsuki Bakugo=باكوغو,Shoto Todoroki=تودوروكي,All Might=اول مايت,Ochaco Uraraka=اوراراكا,Tomura Shigaraki=شيغاراكي,Dabi=دابي,Endeavor=انديفور,Himiko Toga=توغا,Eijiro Kirishima
anime|Hunter x Hunter|القناص|Gon Freecss=غون,Killua Zoldyck=كيلوا,Kurapika=كورابيكا,Leorio Paradinight=ليوريو,Hisoka Morow=هيسوكا,Chrollo Lucilfer=كرولو,Meruem=ميرويم,Isaac Netero=نيتيرو
anime|Bleach|بليتش|Ichigo Kurosaki=ايتشيغو,Rukia Kuchiki=روكيا,Byakuya Kuchiki=بياكويا,Sosuke Aizen=ايزن,Kenpachi Zaraki=كينباتشي,Toshiro Hitsugaya=هيتسوغايا,Ulquiorra Cifer=اولكيورا,Grimmjow Jaegerjaquez,Kisuke Urahara=اوراهارا,Yoruichi Shihoin=يورويتشي
anime|Fullmetal Alchemist: Brotherhood|الخيميائي الفولاذي|Edward Elric=ادوارد الريك,Alphonse Elric=الفونس الريك,Roy Mustang=روي موستانغ,Winry Rockbell=وينري,Riza Hawkeye=ريزا,Scar=سكار,Greed=غريد
anime|Death Note|مذكرة الموت|Light Yagami=لايت,L Lawliet=ايل,Ryuk=ريوك,Misa Amane=ميسا,Near=نير
anime|Detective Conan|المحقق كونان|Conan Edogawa=كونان,Ran Mouri=ران,Kaito Kid=كايتو كيد,Kogoro Mouri=توغو موري,Heiji Hattori=هيجي,Ai Haibara=هايبرا,Shuichi Akai=اكاي
anime|Captain Tsubasa|الكابتن ماجد|Tsubasa Ozora=كابتن ماجد,Kojiro Hyuga=بسام,Genzo Wakabayashi=وليد,Taro Misaki=ياسين,Jun Misugi=عمر
anime|UFO Robot Grendizer|مغامرات الفضاء غرندايزر|Grendizer=غرندايزر,Duke Fleed=دوق فليد,Koji Kabuto=كوجي
anime|Mazinger Z|مازنجر|Mazinger Z=مازنجر,Great Mazinger=مازنجر الكبير
anime|Mobile Suit Gundam|غاندام|RX-78-2 Gundam=غاندام,Zaku II=زاكو,Char Aznable=شار,Unicorn Gundam=غاندام يونيكورن,Wing Gundam Zero,Strike Freedom Gundam,Barbatos Gundam,Nu Gundam,Sazabi,Gundam Aerial,Gundam Exia
anime|Neon Genesis Evangelion|ايفانجيليون|EVA Unit-01=ايفا 01,EVA Unit-00,EVA Unit-02=ايفا 02,Rei Ayanami=راي,Asuka Langley Soryu=اسكا,Shinji Ikari=شينجي,Kaworu Nagisa=كاورو,Misato Katsuragi=ميساتو
anime|Sailor Moon|سيلر مون|Usagi Tsukino=سيلر مون,Chibiusa,Ami Mizuno,Rei Hino,Makoto Kino,Minako Aino,Mamoru Chiba,Luna=لونا
anime|Spy x Family|عائلة الجاسوس|Anya Forger=آنيا,Loid Forger=لويد,Yor Forger=يور,Bond Forger=بوند,Damian Desmond=داميان
anime|Chainsaw Man|رجل المنشار|Denji=دينجي,Chainsaw Man=رجل المنشار,Power=باور,Makima=ماكيما,Aki Hayakawa=اكي,Pochita=بوتشيتا,Reze=ريزي,Kobeni Higashiyama
anime|Frieren: Beyond Journey's End|فريرين|Frieren=فريرين,Fern=فيرن,Stark=ستارك,Himmel=هيميل,Heiter,Eisen
anime|Solo Leveling|سولو ليفلنغ|Sung Jinwoo=جين وو,Igris=ايغريس,Beru=بيرو,Cha Hae-In=تشا هاي ان
anime|Berserk|بيرسيرك|Guts=غاتس,Griffith=غريفيث,Casca=كاسكا,Skull Knight=الفارس الجمجمة,Femto=فيمتو
anime|Vinland Saga|ملحمة فينلاند|Thorfinn=ثورفين,Askeladd=اسكيلاد,Thorkell=ثوركيل,Canute=كانوت
anime|Tokyo Ghoul|طوكيو غول|Ken Kaneki=كانيكي,Touka Kirishima=توكا,Rize Kamishiro=ريزي,Juuzou Suzuya=جوزو
anime|JoJo's Bizarre Adventure|مغامرات جوجو العجيبة|Jotaro Kujo=جوتارو,Dio Brando=ديو,Giorno Giovanna=جورنو,Joseph Joestar=جوزيف,Josuke Higashikata=جوسكي,Bruno Bucciarati,Star Platinum,Killer Queen
anime|Haikyu!!|هايكيو|Shoyo Hinata=هيناتا شويو,Tobio Kageyama=كاغياما,Kei Tsukishima=تسوكيشيما,Tetsuro Kuroo=كورو,Toru Oikawa=اويكاوا,Kotaro Bokuto=بوكوتو,Kenma Kozume=كينما
anime|Slam Dunk|سلام دانك|Hanamichi Sakuragi=حسان,Kaede Rukawa=رمزي,Takenori Akagi=اسماعيل,Hisashi Mitsui=ناصر,Ryota Miyagi=رياض
anime|Cowboy Bebop|كاوبوي بيبوب|Spike Spiegel=سبايك,Faye Valentine=فاي,Jet Black=جيت,Ed,Ein=آين
anime|Code Geass|كود غياس|Lelouch Lamperouge=لولوش,C.C.=سي سي,Suzaku Kururugi=سوزاكو,Zero=زيرو,Lancelot
anime|Re:Zero|ري زيرو|Rem=ريم,Ram=رام,Emilia=ايميليا,Subaru Natsuki=سوبارو,Beatrice=بياتريس
anime|Sword Art Online|فن السيف|Kirito=كيريتو,Asuna Yuuki=اسونا,Sinon=سينون,Alice Zuberg=اليس
anime|One Punch Man|ون بنش مان|Saitama=سايتاما,Genos=جينوس,Tatsumaki=تاتسوماكي,Garou=غارو,Mumen Rider
anime|Mob Psycho 100|موب سايكو|Shigeo Kageyama=موب,Arataka Reigen=ريغن,Dimple
anime|Fate/stay night|فيت|Saber=سيبر,Rin Tohsaka=رين,Archer=ارتشر,Gilgamesh=جلجامش,Jeanne d'Arc=جان دارك,Artoria Pendragon=ارتوريا,Astolfo
anime|Cardcaptor Sakura|ساكورا|Sakura Kinomoto=ساكورا كينوموتو,Syaoran Li=شاوران,Kero=كيرو
anime|Digimon Adventure|أبطال الديجيتال|Agumon=اغومون,Greymon,WarGreymon,Gabumon=غابومون,MetalGarurumon,Omnimon,Patamon=باتامون,Taichi Yagami=تاي,Yamato Ishida=مات
anime|Yu-Gi-Oh!|يوغي يو|Yami Yugi=يوغي,Seto Kaiba=كايبا,Blue-Eyes White Dragon=التنين الأبيض ذو العيون الزرقاء,Dark Magician=الساحر الأسود,Dark Magician Girl=فتاة السحر الأسود,Red-Eyes Black Dragon,Exodia
anime|Beyblade|بي بليد|Tyson Granger=تايسون,Kai Hiwatari=كاي,Ray Kon=راي كون,Max Tate=ماكس
anime|Dandadan|داندادان|Okarun=اوكارون,Momo Ayase=مومو,Turbo Granny
anime|Blue Lock|بلو لوك|Yoichi Isagi=ايساغي,Meguru Bachira=باتشيرا,Seishiro Nagi=ناغي,Rin Itoshi=رين ايتوشي
anime|Oshi no Ko|اوشي نو كو|Ai Hoshino=آي هوشينو,Ruby Hoshino=روبي,Aqua Hoshino=اكوا,Kana Arima
movie|Spirited Away|المخطوفة|Chihiro Ogino=تشيهيرو,No-Face=بلا وجه,Haku=هاكو,Yubaba=يوبابا
movie|My Neighbor Totoro|جاري توتورو|Totoro=توتورو,Catbus=باص القط,Mei Kusakabe
movie|Howl's Moving Castle|قلعة هاول المتحركة|Howl=هاول,Sophie Hatter=صوفي,Calcifer=كالسيفر
movie|Princess Mononoke|الأميرة مونونوكي|San=سان,Ashitaka=اشيتاكا,Forest Spirit,Kodama
movie|Kiki's Delivery Service|خدمة كيكي للتوصيل|Kiki=كيكي,Jiji=جيجي
movie|Akira|اكيرا|Shotaro Kaneda=كانيدا,Tetsuo Shima=تيتسو
movie|Star Wars|حرب النجوم|Darth Vader=دارث فيدر,Luke Skywalker=لوك سكاي ووكر,Leia Organa=ليا,Han Solo=هان سولو,Yoda=يودا,Obi-Wan Kenobi=اوبي وان,Anakin Skywalker=اناكين,Darth Maul=دارث مول,Stormtrooper=ستورم تروبر,Clone Trooper=كلون تروبر,Boba Fett=بوبا فيت,Chewbacca=تشوباكا,C-3PO,R2-D2,Kylo Ren=كايلو رين,Ahsoka Tano=اهسوكا,General Grievous,Darth Sidious
series|The Mandalorian|الماندالوريان|The Mandalorian=الماندالوريان,Grogu=غروغو,Bo-Katan Kryze,IG-11
movie|The Lord of the Rings|سيد الخواتم|Gandalf the Grey=غاندالف,Aragorn=اراغورن,Legolas=ليغولاس,Gimli=غيملي,Frodo Baggins=فرودو,Samwise Gamgee=سام,Gollum=غولوم,Sauron=ساورون,Saruman=سارومان,Nazgul=نازغول,Balrog=بالروغ,Galadriel=غالادريل
movie|Harry Potter|هاري بوتر|Harry Potter=هاري بوتر,Hermione Granger=هيرميون,Ron Weasley=رون,Albus Dumbledore=دمبلدور,Severus Snape=سناب,Lord Voldemort=فولدمورت,Rubeus Hagrid=هاغريد,Dobby=دوبي,Sirius Black=سيريوس بلاك,Draco Malfoy=مالفوي,Bellatrix Lestrange,Hedwig=هيدويغ
movie|Godzilla|غودزيلا|Godzilla=غودزيلا,Mechagodzilla=ميكاغودزيلا,King Ghidorah=كينغ غيدورا,Mothra=موثرا,Rodan=رودان,King Kong=كينغ كونغ
movie|Alien|ايلين|Xenomorph=زينومورف,Alien Queen,Ellen Ripley=ريبلي,Facehugger
movie|Predator|بريداتور|Predator=بريداتور
movie|The Terminator|المدمر|T-800=المدمر,Sarah Connor=سارة كونور,T-1000
movie|RoboCop|روبوكوب|RoboCop=روبوكوب,ED-209
movie|Back to the Future|العودة إلى المستقبل|Marty McFly=مارتي ماكفلاي,Doc Brown=دكتور براون
movie|The Matrix|ماتريكس|Neo=نيو,Trinity=ترينيتي,Morpheus=مورفيوس,Agent Smith=العميل سميث
movie|John Wick|جون ويك|John Wick=جون ويك
movie|Indiana Jones|انديانا جونز|Indiana Jones=انديانا جونز
movie|Pirates of the Caribbean|قراصنة الكاريبي|Jack Sparrow=جاك سبارو,Davy Jones=ديفي جونز,Hector Barbossa=باربوسا
movie|Gladiator|المصارع|Maximus=ماكسيموس
movie|Dune|كثيب|Paul Atreides=بول اتريديس,Chani=تشاني,Feyd-Rautha,Baron Harkonnen
movie|Avatar|افاتار|Jake Sully=جيك سولي,Neytiri=نيتيري
movie|Jurassic Park|حديقة الديناصورات|Tyrannosaurus Rex=تي ركس,Velociraptor=فيلوسيرابتور,Alan Grant,Ian Malcolm
movie|Transformers|المتحولون|Optimus Prime=اوبتيموس برايم,Bumblebee=بامبلبي,Megatron=ميغاترون,Starscream=ستارسكريم,Soundwave,Grimlock
movie|Pacific Rim|باسيفيك ريم|Gipsy Danger=جيبسي دينجر,Crimson Typhoon,Striker Eureka,Knifehead
movie|Toy Story|حكاية لعبة|Woody=وودي,Buzz Lightyear=باز يطير,Jessie=جيسي,Rex,Alien
movie|The Incredibles|الخارقون|Mr. Incredible=السيد خارق,Elastigirl=المرأة المطاطية,Edna Mode=ادنا,Jack-Jack
movie|Monsters, Inc.|شركة المرعبين|James P. Sullivan=شلبي سوليفان,Mike Wazowski=مارد وشوشني,Boo=بو
movie|WALL-E|وول-إي|WALL-E=وول إي,EVE=ايف
movie|The Iron Giant|العملاق الحديدي|The Iron Giant=العملاق الحديدي
movie|Shrek|شريك|Shrek=شريك,Donkey=حمار,Puss in Boots=القط ذو الحذاء,Fiona=فيونا
movie|How to Train Your Dragon|كيف تروض تنينك|Toothless=توثليس,Hiccup=هيكاب
movie|Frozen|ملكة الثلج|Elsa=السا,Anna=آنا,Olaf=اولاف
movie|The Lion King|الأسد الملك|Simba=سيمبا,Mufasa=موفاسا,Scar=سكار الأسد,Timon=تيمون,Pumbaa=بومبا
movie|Kill Bill|اقتل بيل|The Bride=العروس,Gogo Yubari,O-Ren Ishii
movie|The Nightmare Before Christmas|الكابوس قبل عيد الميلاد|Jack Skellington=جاك سكيلينغتون,Sally=سالي,Oogie Boogie
comic|Batman|باتمان|Batman=باتمان,Joker=الجوكر,Harley Quinn=هارلي كوين,Catwoman=كات وومان,Robin=روبن,Bane=بين,Nightwing=نايت وينغ,Batgirl=بات غيرل,The Penguin=البطريق,Two-Face=ذو الوجهين,Red Hood=ريد هود,Alfred Pennyworth=الفريد,The Riddler=ريدلر,Deathstroke=ديثستروك
comic|DC Comics|دي سي|Superman=سوبرمان,Wonder Woman=المرأة الخارقة,The Flash=فلاش,Aquaman=اكوامان,Green Lantern=غرين لانترن,Cyborg=سايبورغ,Supergirl=سوبر غيرل,Shazam=شازام,Darkseid=داركسايد,Lex Luthor=ليكس لوثر,Raven=ريفن,Green Arrow,Constantine,Black Adam=بلاك آدم
comic|Teenage Mutant Ninja Turtles|سلاحف النينجا|Leonardo=ليوناردو,Raphael=رافاييل,Donatello=دوناتيلو,Michelangelo=مايكل انجلو,Shredder=شريدر,Master Splinter=سبلنتر
comic|Tintin|تان تان|Tintin=تان تان,Captain Haddock=كابتن هادوك,Snowy=ميلو
comic|Spawn|سباون|Spawn=سباون
comic|Hellboy|هيل بوي|Hellboy=هيل بوي
comic|Invincible|انفنسبل|Invincible=انفنسبل,Omni-Man=اومني مان,Atom Eve
series|Breaking Bad|بريكنغ باد|Walter White=والتر وايت,Jesse Pinkman=جيسي بينكمان,Saul Goodman=سول غودمان,Gus Fring=غاس فرينغ
series|Game of Thrones|صراع العروش|Jon Snow=جون سنو,Daenerys Targaryen=دينيريس,Tyrion Lannister=تيريون,Arya Stark=اريا,Ned Stark=نيد ستارك,The Night King=ملك الليل,Drogon=دروغون,The Hound=الهاوند,Jaime Lannister
series|Stranger Things|سترينجر ثينغز|Eleven=الفن,Dustin Henderson=داستن,Steve Harrington=ستيف,Jim Hopper=هوبر,Demogorgon=ديموغورغون,Vecna=فيكنا,Eddie Munson=ايدي
series|Arcane|اركين|Jinx=جينكس,Vi=فاي اركين,Caitlyn Kiramman=كيتلين,Jayce=جيس,Viktor=فيكتور,Silco=سيلكو
series|Avatar: The Last Airbender|أفاتار آخر مسخري الهواء|Aang=آنغ,Katara=كتارا,Zuko=زوكو,Toph Beifong=توف,Sokka=سوكا,Iroh=ايرو,Azula=ازولا,Appa=ابا,Korra=كورا
series|The Walking Dead|الموتى السائرون|Rick Grimes=ريك غرايمز,Daryl Dixon=داريل,Michonne=ميشون,Negan=نيغان
series|Peaky Blinders|بيكي بلايندرز|Thomas Shelby=توماس شيلبي
series|The Simpsons|عائلة سمبسون|Homer Simpson=هومر,Bart Simpson=بارت,Marge Simpson=مارج,Lisa Simpson=ليزا
series|SpongeBob SquarePants|سبونج بوب|SpongeBob SquarePants=سبونج بوب,Patrick Star=بسيط,Squidward Tentacles=شفيق,Mr. Krabs=سلطع برغر
series|Power Rangers|باور رينجرز|Red Ranger=الحارس الأحمر,Green Ranger=الحارس الأخضر,Megazord=ميغازورد
series|Kamen Rider|كامن رايدر|Kamen Rider Ichigo,Kamen Rider Black=كامن رايدر بلاك,Kamen Rider Kuuga,Kamen Rider Zero-One
series|Ultraman|الترامان|Ultraman=الترامان,Ultraman Tiga,Baltan
game|The Legend of Zelda|زيلدا|Link=لينك,Zelda=زيلدا,Ganondorf=غانوندورف,Majora's Mask
game|Super Mario|سوبر ماريو|Mario=ماريو,Luigi=لويجي,Princess Peach=الأميرة بيتش,Bowser=باوزر,Yoshi=يوشي,Toad=تود,Donkey Kong=دونكي كونغ
game|Sonic the Hedgehog|سونيك|Sonic=سونيك,Shadow=شادو,Tails=تيلز,Knuckles=ناكلز,Dr. Eggman
game|Final Fantasy VII|فاينل فانتسي 7|Cloud Strife=كلاود,Tifa Lockhart=تيفا,Aerith Gainsborough=ايريث,Sephiroth=سيفيروث,Zack Fair=زاك,Vincent Valentine=فينسنت,Barret Wallace=باريت
game|God of War|إله الحرب|Kratos=كريتوس,Atreus=اتريوس,Thor=ثور إله الحرب
game|The Witcher 3: Wild Hunt|ويتشر|Geralt of Rivia=غيرالت,Ciri=سيري,Yennefer=يينيفر,Triss Merigold=تريس,Eredin
game|Metal Gear Solid|ميتل غير|Solid Snake=سوليد سنيك,Big Boss=بيغ بوس,Raiden=رايدن,Gray Fox,Metal Gear REX
game|Resident Evil|ريزدنت ايفل|Leon S. Kennedy=ليون,Jill Valentine=جيل,Ada Wong=ايدا,Chris Redfield=كريس,Claire Redfield=كلير,Albert Wesker=ويسكر,Nemesis=نيميسيس,Lady Dimitrescu=ليدي ديميتريسكو
game|Street Fighter|ستريت فايتر|Ryu=ريو,Ken Masters=كين,Chun-Li=تشون لي,Guile=غايل,Akuma=اكوما,Cammy=كامي,M. Bison,Blanka
game|Tekken|تيكن|Jin Kazama=جين كازاما,Kazuya Mishima=كازويا,Heihachi Mishima=هيهاتشي,King=كينغ,Nina Williams=نينا,Yoshimitsu=يوشيميتسو
game|Mortal Kombat|مورتال كومبات|Scorpion=سكوربيون,Sub-Zero=سب زيرو,Raiden=رايدن مورتال,Liu Kang=ليو كانغ,Kitana=كيتانا
game|Halo|هيلو|Master Chief=ماستر تشيف,Cortana=كورتانا,Arbiter
game|Dark Souls|دارك سولز|Solaire of Astora=سولير,Artorias=ارتورياس
game|Elden Ring|الدن رينغ|Malenia=مالينيا,Radahn=رادان,Ranni the Witch=راني,Melina=ميلينا
game|Bloodborne|بلودبورن|The Hunter=الصياد,Lady Maria=ليدي ماريا
game|Assassin's Creed|اساسنز كريد|Ezio Auditore=ايزيو,Altaïr=الطائر,Bayek=بايك,Edward Kenway=ادوارد كينواي,Connor Kenway,Basim Ibn Ishaq=باسم
game|Ghost of Tsushima|شبح تسوشيما|Jin Sakai=جين ساكاي
game|The Last of Us|ذا لاست اوف اس|Joel Miller=جويل,Ellie=ايلي,Clicker=كليكر
game|Uncharted|انشارتد|Nathan Drake=نيثن دريك
game|Cyberpunk 2077|سايبربانك|Johnny Silverhand=جوني سيلفرهاند,V=في,Lucy=لوسي,Rebecca=ريبيكا,David Martinez=ديفيد مارتينيز
game|NieR: Automata|نير اوتوماتا|2B=تو بي,9S,A2
game|Persona 5|بيرسونا 5|Joker=جوكر بيرسونا,Ann Takamaki=آن,Morgana=مورغانا
game|Vocaloid|فوكالويد|Hatsune Miku=هاتسوني ميكو,Kagamine Rin=كاغاميني رين,Kagamine Len=كاغاميني لين,Megurine Luka=لوكا
game|Genshin Impact|غنشن امباكت|Raiden Shogun=رايدن شوغن,Zhongli=جونغلي,Hu Tao=هو تاو,Venti=فينتي,Ganyu=غانيو,Nahida=ناهيدا,Furina=فورينا,Paimon=بايمون,Klee=كلي
game|League of Legends|ليغ اوف ليجندز|Ahri=اهري,Yasuo=ياسو,Garen=غارين,Lux=لوكس,Darius=داريوس,Teemo=تيمو
game|Overwatch|اوفرواتش|Tracer=تريسر,D.Va=دي فا,Genji=غينجي,Hanzo=هانزو,Mercy=ميرسي,Reaper=ريبر,Reinhardt=راينهارت
game|Hollow Knight|هولو نايت|The Knight=الفارس,Hornet=هورنت,Grimm
game|Undertale|اندرتيل|Sans=سانز,Papyrus=بابيروس,Frisk,Undyne
game|Red Dead Redemption 2|ريد ديد ردمبشن|Arthur Morgan=آرثر مورغان,John Marston=جون مارستون
game|Crash Bandicoot|كراش|Crash Bandicoot=كراش,Spyro=سبايرو
game|Minecraft|ماينكرافت|Steve=ستيف ماينكرافت,Creeper=كريبر,Enderman=اندرمان
game|Doom|دوم|Doom Slayer=دوم سلاير,Cacodemon
game|Kingdom Hearts|كينغدوم هارتس|Sora=سورا,Riku=ريكو,Roxas=روكساس,Kairi=كايري
game|Devil May Cry|ديفل ماي كراي|Dante=دانتي,Vergil=فيرجل,Nero=نيرو`;

  const all = LIST.trim().split('\n').flatMap(line => {
    const [kind, from, fromAr, names] = line.split('|');
    return names.split(',').map(n => { const [name, ar = ''] = n.split('='); return { name, from, kind, ar, fromAr }; });
  }).concat(CATALOG.list);
  const give = (x, arabic) => ({ name: arabic && x.ar ? x.ar : x.name, from: arabic && x.ar ? x.fromAr : x.from, kind: x.kind, picture: x.picture || '', tint: x.tint || '', known: x });

  // Best matches first. Typing in Arabic gives the Arabic names.
  function find(q, most = 8) {
    const arabic = /\p{Script=Arabic}/u.test(q);
    return all.map(x => ({ x, n: Math.max(Match.score({ name: x.name, from: x.from }, q), x.ar ? Match.score({ name: Match.joined(x.ar), from: x.fromAr }, q) : 0) }))
      .filter(h => h.n >= Match.NEAR).sort((a, b) => b.n - a.n).slice(0, most).map(h => give(h.x, arabic));
  }
  // The character a figure's name means, when only one fits: "Luffy" is enough, "Joker" needs its series.
  function look(f) {
    const ar = /\p{Script=Arabic}/u.test(f.name), side = x => ar ? { name: x.ar, from: x.fromAr } : { name: x.name, from: x.from }, words = Match.norm(f.name).split(' ').filter(Boolean), from = Match.norm(f.from || '');
    let hits = all.filter(x => side(x).name && (!from || [x.from, x.fromAr].some(s => { const n = Match.norm(s); return n === from || n.startsWith(from + ' ') || from.startsWith(n + ' '); })) && words.length && words.every(w => Match.norm(side(x).name).split(' ').includes(w)));
    const whole = hits.filter(x => Match.norm(side(x).name) === words.join(' ')); if (whole.length) hits = whole;
    const x = hits[0]; return hits.length === 1 ? { name: x.name, series: x.from, from: ar ? x.fromAr : x.from, kind: x.kind } : null;
  }
  const api = { find, look, size: all.length, all };
  if (typeof module !== 'undefined') module.exports = api; else window.Known = api;
})();
