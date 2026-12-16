// Well-known characters, so typing a name gives suggestions without internet too.
// One world per line: kind | name | Arabic name | characters. A character is Name=Arabic:pose, where the last two are optional;
// the pose is which stand-in it gets (see js/sculpt.js). Add your own worlds here.
(function () {
  const LIST = `
anime|One Piece|ون بيس|Monkey D. Luffy=لوفي:pirate,Roronoa Zoro=زورو:swordsman,Nami=نامي,Usopp=يوسوب:pirate,Sanji=سانجي,Tony Tony Chopper=تشوبر:creature,Nico Robin=روبين,Franky=فرانكي,Brook=بروك:swordsman,Jinbe=جينبي,Portgas D. Ace=ايس:pirate,Sabo=سابو:pirate,Trafalgar Law=لو:swordsman,Shanks=شانكس:swordsman,Boa Hancock=هانكوك,Dracule Mihawk=ميهوك:swordsman,Kaido=كايدو:samurai,Yamato=ياماتو:samurai,Donquixote Doflamingo=دوفلامينغو,Eustass Kid=كيد,Gol D. Roger=روجر:pirate,Edward Newgate=اللحية البيضاء:pirate
anime|Naruto Shippuden|ناروتو|Naruto Uzumaki=ناروتو:ninja,Sasuke Uchiha=ساسكي:swordsman,Sakura Haruno=ساكورا:ninja,Kakashi Hatake=كاكاشي:ninja,Itachi Uchiha=ايتاتشي:ninja,Madara Uchiha=مادارا:samurai,Gaara=غارا:ninja,Hinata Hyuga=هيناتا:ninja,Jiraiya=جيرايا:ninja,Minato Namikaze=ميناتو:ninja,Rock Lee=روك لي:ninja,Pain=باين:ninja,Obito Uchiha=اوبيتو:ninja,Shikamaru Nara=شيكامارو:ninja,Tsunade=تسونادي,Orochimaru=اوروتشيمارو,Kurama=كوراما:creature
anime|Dragon Ball Z|دراغون بول|Son Goku=غوكو:hero,Vegeta=فيجيتا:hero,Son Gohan=غوهان:hero,Piccolo=بيكولو:hero,Frieza=فريزا:creature,Trunks=ترانكس:swordsman,Cell=سيل:creature,Majin Buu=ماجين بو:creature,Krillin=كريلين,Bulma=بولما,Broly=برولي:hero,Beerus=بيروس:creature,Master Roshi=روشي,Android 18=اندرويد 18,Shenron=شينرون:kaiju,Gogeta=غوجيتا:hero,Vegito=فيجيتو:hero
anime|Attack on Titan|هجوم العمالقة|Eren Yeager=ايرين,Mikasa Ackerman=ميكاسا:swordsman,Armin Arlert=ارمين,Levi Ackerman=ليفاي:swordsman,Erwin Smith=ايروين:hero,Hange Zoe=هانجي,Annie Leonhart=آني,Reiner Braun=راينر,Armored Titan=العملاق المدرع:kaiju,Colossal Titan=العملاق الضخم:kaiju,Attack Titan=العملاق المهاجم:kaiju,Beast Titan:kaiju
anime|Demon Slayer|قاتل الشياطين|Tanjiro Kamado=تانجيرو:swordsman,Nezuko Kamado=نيزوكو,Zenitsu Agatsuma=زينيتسو:swordsman,Inosuke Hashibira=اينوسكي:swordsman,Rengoku Kyojuro=رينغوكو:swordsman,Giyu Tomioka=غيو:swordsman,Shinobu Kocho=شينوبو:swordsman,Tengen Uzui=تينغن:swordsman,Muichiro Tokito=مويتشيرو:swordsman,Mitsuri Kanroji=ميتسوري:swordsman,Muzan Kibutsuji=موزان,Akaza=اكازا,Kokushibo:samurai
anime|Jujutsu Kaisen|جوجوتسو كايسن|Satoru Gojo=غوجو,Yuji Itadori=ايتادوري,Megumi Fushiguro=ميغومي,Nobara Kugisaki=نوبارا,Ryomen Sukuna=سوكونا,Kento Nanami=نانامي:swordsman,Suguru Geto=غيتو,Toji Fushiguro=توجي:swordsman,Yuta Okkotsu=يوتا:swordsman,Maki Zenin=ماكي:swordsman,Panda=باندا:creature
anime|My Hero Academia|أكاديمية بطلي|Izuku Midoriya=ميدوريا:hero,Katsuki Bakugo=باكوغو:hero,Shoto Todoroki=تودوروكي:hero,All Might=اول مايت:hero,Ochaco Uraraka=اوراراكا:hero,Tomura Shigaraki=شيغاراكي,Dabi=دابي,Endeavor=انديفور:hero,Himiko Toga=توغا,Eijiro Kirishima:hero
anime|Hunter x Hunter|القناص|Gon Freecss=غون,Killua Zoldyck=كيلوا,Kurapika=كورابيكا:swordsman,Leorio Paradinight=ليوريو,Hisoka Morow=هيسوكا,Chrollo Lucilfer=كرولو,Meruem=ميرويم:creature,Isaac Netero=نيتيرو
anime|Bleach|بليتش|Ichigo Kurosaki=ايتشيغو:swordsman,Rukia Kuchiki=روكيا:swordsman,Byakuya Kuchiki=بياكويا:swordsman,Sosuke Aizen=ايزن:swordsman,Kenpachi Zaraki=كينباتشي:swordsman,Toshiro Hitsugaya=هيتسوغايا:swordsman,Ulquiorra Cifer=اولكيورا:swordsman,Grimmjow Jaegerjaquez:swordsman,Kisuke Urahara=اوراهارا:swordsman,Yoruichi Shihoin=يورويتشي:ninja
anime|Fullmetal Alchemist: Brotherhood|الخيميائي الفولاذي|Edward Elric=ادوارد الريك:hero,Alphonse Elric=الفونس الريك:knight,Roy Mustang=روي موستانغ,Winry Rockbell=وينري,Riza Hawkeye=ريزا,Scar=سكار,Greed=غريد
anime|Death Note|مذكرة الموت|Light Yagami=لايت,L Lawliet=ايل,Ryuk=ريوك:creature,Misa Amane=ميسا:idol,Near=نير
anime|Detective Conan|المحقق كونان|Conan Edogawa=كونان,Ran Mouri=ران,Kaito Kid=كايتو كيد:hero,Kogoro Mouri=توغو موري,Heiji Hattori=هيجي,Ai Haibara=هايبرا,Shuichi Akai=اكاي
anime|Captain Tsubasa|الكابتن ماجد|Tsubasa Ozora=كابتن ماجد,Kojiro Hyuga=بسام,Genzo Wakabayashi=وليد,Taro Misaki=ياسين,Jun Misugi=عمر
anime|UFO Robot Grendizer|مغامرات الفضاء غرندايزر|Grendizer=غرندايزر:robot,Duke Fleed=دوق فليد:hero,Koji Kabuto=كوجي
anime|Mazinger Z|مازنجر|Mazinger Z=مازنجر:robot,Great Mazinger=مازنجر الكبير:robot
anime|Mobile Suit Gundam|غاندام|RX-78-2 Gundam=غاندام:robot,Zaku II=زاكو:robot,Char Aznable=شار,Unicorn Gundam=غاندام يونيكورن:robot,Wing Gundam Zero:robot,Strike Freedom Gundam:robot,Barbatos Gundam:robot,Nu Gundam:robot,Sazabi:robot,Gundam Aerial:robot,Gundam Exia:robot
anime|Neon Genesis Evangelion|ايفانجيليون|EVA Unit-01=ايفا 01:robot,EVA Unit-00:robot,EVA Unit-02=ايفا 02:robot,Rei Ayanami=راي,Asuka Langley Soryu=اسكا:idol,Shinji Ikari=شينجي,Kaworu Nagisa=كاورو,Misato Katsuragi=ميساتو
anime|Sailor Moon|سيلر مون|Usagi Tsukino=سيلر مون:idol,Chibiusa:idol,Ami Mizuno,Rei Hino,Makoto Kino,Minako Aino,Mamoru Chiba:hero,Luna=لونا:creature
anime|Spy x Family|عائلة الجاسوس|Anya Forger=آنيا:idol,Loid Forger=لويد,Yor Forger=يور,Bond Forger=بوند:creature,Damian Desmond=داميان
anime|Chainsaw Man|رجل المنشار|Denji=دينجي,Chainsaw Man=رجل المنشار:creature,Power=باور,Makima=ماكيما,Aki Hayakawa=اكي:swordsman,Pochita=بوتشيتا:creature,Reze=ريزي,Kobeni Higashiyama
anime|Frieren: Beyond Journey's End|فريرين|Frieren=فريرين:wizard,Fern=فيرن:wizard,Stark=ستارك:swordsman,Himmel=هيميل:hero,Heiter:wizard,Eisen:knight
anime|Solo Leveling|سولو ليفلنغ|Sung Jinwoo=جين وو:swordsman,Igris=ايغريس:knight,Beru=بيرو:creature,Cha Hae-In=تشا هاي ان:swordsman
anime|Berserk|بيرسيرك|Guts=غاتس:swordsman,Griffith=غريفيث:knight,Casca=كاسكا:swordsman,Skull Knight=الفارس الجمجمة:knight,Femto=فيمتو:knight
anime|Vinland Saga|ملحمة فينلاند|Thorfinn=ثورفين:swordsman,Askeladd=اسكيلاد:swordsman,Thorkell=ثوركيل,Canute=كانوت:hero
anime|Tokyo Ghoul|طوكيو غول|Ken Kaneki=كانيكي,Touka Kirishima=توكا,Rize Kamishiro=ريزي,Juuzou Suzuya=جوزو
anime|JoJo's Bizarre Adventure|مغامرات جوجو العجيبة|Jotaro Kujo=جوتارو,Dio Brando=ديو,Giorno Giovanna=جورنو,Joseph Joestar=جوزيف,Josuke Higashikata=جوسكي,Bruno Bucciarati,Star Platinum,Killer Queen
anime|Haikyu!!|هايكيو|Shoyo Hinata=هيناتا شويو,Tobio Kageyama=كاغياما,Kei Tsukishima=تسوكيشيما,Tetsuro Kuroo=كورو,Toru Oikawa=اويكاوا,Kotaro Bokuto=بوكوتو,Kenma Kozume=كينما
anime|Slam Dunk|سلام دانك|Hanamichi Sakuragi=حسان,Kaede Rukawa=رمزي,Takenori Akagi=اسماعيل,Hisashi Mitsui=ناصر,Ryota Miyagi=رياض
anime|Cowboy Bebop|كاوبوي بيبوب|Spike Spiegel=سبايك,Faye Valentine=فاي,Jet Black=جيت,Ed,Ein=آين:creature
anime|Code Geass|كود غياس|Lelouch Lamperouge=لولوش:hero,C.C.=سي سي,Suzaku Kururugi=سوزاكو,Zero=زيرو:hero,Lancelot:robot
anime|Re:Zero|ري زيرو|Rem=ريم,Ram=رام,Emilia=ايميليا,Subaru Natsuki=سوبارو,Beatrice=بياتريس:idol
anime|Sword Art Online|فن السيف|Kirito=كيريتو:swordsman,Asuna Yuuki=اسونا:swordsman,Sinon=سينون,Alice Zuberg=اليس:knight
anime|One Punch Man|ون بنش مان|Saitama=سايتاما:hero,Genos=جينوس:robot,Tatsumaki=تاتسوماكي,Garou=غارو,Mumen Rider
anime|Mob Psycho 100|موب سايكو|Shigeo Kageyama=موب,Arataka Reigen=ريغن,Dimple:creature
anime|Fate/stay night|فيت|Saber=سيبر:knight,Rin Tohsaka=رين:idol,Archer=ارتشر,Gilgamesh=جلجامش:knight,Jeanne d'Arc=جان دارك:knight,Artoria Pendragon=ارتوريا:knight,Astolfo
anime|Cardcaptor Sakura|ساكورا|Sakura Kinomoto=ساكورا كينوموتو:wizard,Syaoran Li=شاوران:swordsman,Kero=كيرو:creature
anime|Pokémon|بوكيمون|Pikachu=بيكاتشو:creature,Charizard=تشاريزارد:kaiju,Bulbasaur=بولباسور:creature,Squirtle=سكويرتل:creature,Charmander=تشارماندر:creature,Eevee=ايفي:creature,Mewtwo=ميوتو:creature,Mew=ميو:creature,Gengar=غينغار:creature,Snorlax=سنورلاكس:creature,Lucario=لوكاريو:creature,Rayquaza:kaiju,Greninja:creature,Ash Ketchum=آش
anime|Digimon Adventure|أبطال الديجيتال|Agumon=اغومون:creature,Greymon:kaiju,WarGreymon:kaiju,Gabumon=غابومون:creature,MetalGarurumon:robot,Omnimon:robot,Patamon=باتامون:creature,Taichi Yagami=تاي,Yamato Ishida=مات
anime|Yu-Gi-Oh!|يوغي يو|Yami Yugi=يوغي,Seto Kaiba=كايبا:hero,Blue-Eyes White Dragon=التنين الأبيض ذو العيون الزرقاء:kaiju,Dark Magician=الساحر الأسود:wizard,Dark Magician Girl=فتاة السحر الأسود:wizard,Red-Eyes Black Dragon:kaiju,Exodia:kaiju
anime|Beyblade|بي بليد|Tyson Granger=تايسون,Kai Hiwatari=كاي,Ray Kon=راي كون,Max Tate=ماكس
anime|Dandadan|داندادان|Okarun=اوكارون,Momo Ayase=مومو,Turbo Granny:creature
anime|Blue Lock|بلو لوك|Yoichi Isagi=ايساغي,Meguru Bachira=باتشيرا,Seishiro Nagi=ناغي,Rin Itoshi=رين ايتوشي
anime|Oshi no Ko|اوشي نو كو|Ai Hoshino=آي هوشينو:idol,Ruby Hoshino=روبي:idol,Aqua Hoshino=اكوا,Kana Arima
movie|Spirited Away|المخطوفة|Chihiro Ogino=تشيهيرو,No-Face=بلا وجه:creature,Haku=هاكو,Yubaba=يوبابا
movie|My Neighbor Totoro|جاري توتورو|Totoro=توتورو:creature,Catbus=باص القط:creature,Mei Kusakabe:idol
movie|Howl's Moving Castle|قلعة هاول المتحركة|Howl=هاول:wizard,Sophie Hatter=صوفي,Calcifer=كالسيفر:creature
movie|Princess Mononoke|الأميرة مونونوكي|San=سان,Ashitaka=اشيتاكا:swordsman,Forest Spirit:creature,Kodama:creature
movie|Kiki's Delivery Service|خدمة كيكي للتوصيل|Kiki=كيكي:wizard,Jiji=جيجي:creature
movie|Akira|اكيرا|Shotaro Kaneda=كانيدا,Tetsuo Shima=تيتسو:hero
movie|Star Wars|حرب النجوم|Darth Vader=دارث فيدر:knight,Luke Skywalker=لوك سكاي ووكر:swordsman,Leia Organa=ليا,Han Solo=هان سولو,Yoda=يودا:wizard,Obi-Wan Kenobi=اوبي وان:swordsman,Anakin Skywalker=اناكين:swordsman,Darth Maul=دارث مول:swordsman,Stormtrooper=ستورم تروبر:trooper,Clone Trooper=كلون تروبر:trooper,Boba Fett=بوبا فيت:trooper,Chewbacca=تشوباكا:creature,C-3PO:robot,R2-D2:robot,Kylo Ren=كايلو رين:knight,Ahsoka Tano=اهسوكا:swordsman,General Grievous:robot,Darth Sidious:wizard
series|The Mandalorian|الماندالوريان|The Mandalorian=الماندالوريان:trooper,Grogu=غروغو:creature,Bo-Katan Kryze:trooper,IG-11:robot
movie|The Lord of the Rings|سيد الخواتم|Gandalf the Grey=غاندالف:wizard,Aragorn=اراغورن:swordsman,Legolas=ليغولاس:hero,Gimli=غيملي:knight,Frodo Baggins=فرودو,Samwise Gamgee=سام,Gollum=غولوم:creature,Sauron=ساورون:knight,Saruman=سارومان:wizard,Nazgul=نازغول:knight,Balrog=بالروغ:kaiju,Galadriel=غالادريل
movie|Harry Potter|هاري بوتر|Harry Potter=هاري بوتر:wizard,Hermione Granger=هيرميون:wizard,Ron Weasley=رون:wizard,Albus Dumbledore=دمبلدور:wizard,Severus Snape=سناب:wizard,Lord Voldemort=فولدمورت:wizard,Rubeus Hagrid=هاغريد,Dobby=دوبي:creature,Sirius Black=سيريوس بلاك:wizard,Draco Malfoy=مالفوي:wizard,Bellatrix Lestrange:wizard,Hedwig=هيدويغ:creature
movie|Godzilla|غودزيلا|Godzilla=غودزيلا:kaiju,Mechagodzilla=ميكاغودزيلا:robot,King Ghidorah=كينغ غيدورا:kaiju,Mothra=موثرا:kaiju,Rodan=رودان:kaiju,King Kong=كينغ كونغ:kaiju
movie|Alien|ايلين|Xenomorph=زينومورف:creature,Alien Queen:kaiju,Ellen Ripley=ريبلي,Facehugger:creature
movie|Predator|بريداتور|Predator=بريداتور:creature
movie|The Terminator|المدمر|T-800=المدمر:robot,Sarah Connor=سارة كونور,T-1000
movie|RoboCop|روبوكوب|RoboCop=روبوكوب:robot,ED-209:robot
movie|Back to the Future|العودة إلى المستقبل|Marty McFly=مارتي ماكفلاي,Doc Brown=دكتور براون
movie|The Matrix|ماتريكس|Neo=نيو:hero,Trinity=ترينيتي,Morpheus=مورفيوس,Agent Smith=العميل سميث
movie|John Wick|جون ويك|John Wick=جون ويك
movie|Indiana Jones|انديانا جونز|Indiana Jones=انديانا جونز:pirate
movie|Pirates of the Caribbean|قراصنة الكاريبي|Jack Sparrow=جاك سبارو:pirate,Davy Jones=ديفي جونز:pirate,Hector Barbossa=باربوسا:pirate
movie|Gladiator|المصارع|Maximus=ماكسيموس:knight
movie|Dune|كثيب|Paul Atreides=بول اتريديس,Chani=تشاني,Feyd-Rautha,Baron Harkonnen
movie|Avatar|افاتار|Jake Sully=جيك سولي:creature,Neytiri=نيتيري:creature
movie|Jurassic Park|حديقة الديناصورات|Tyrannosaurus Rex=تي ركس:kaiju,Velociraptor=فيلوسيرابتور:kaiju,Alan Grant,Ian Malcolm
movie|Transformers|المتحولون|Optimus Prime=اوبتيموس برايم:robot,Bumblebee=بامبلبي:robot,Megatron=ميغاترون:robot,Starscream=ستارسكريم:robot,Soundwave:robot,Grimlock:robot
movie|Pacific Rim|باسيفيك ريم|Gipsy Danger=جيبسي دينجر:robot,Crimson Typhoon:robot,Striker Eureka:robot,Knifehead:kaiju
movie|Toy Story|حكاية لعبة|Woody=وودي:pirate,Buzz Lightyear=باز يطير:trooper,Jessie=جيسي:pirate,Rex:kaiju,Alien:creature
movie|The Incredibles|الخارقون|Mr. Incredible=السيد خارق:hero,Elastigirl=المرأة المطاطية:hero,Edna Mode=ادنا,Jack-Jack
movie|Monsters, Inc.|شركة المرعبين|James P. Sullivan=شلبي سوليفان:creature,Mike Wazowski=مارد وشوشني:creature,Boo=بو:idol
movie|WALL-E|وول-إي|WALL-E=وول إي:robot,EVE=ايف:robot
movie|The Iron Giant|العملاق الحديدي|The Iron Giant=العملاق الحديدي:robot
movie|Shrek|شريك|Shrek=شريك:creature,Donkey=حمار:creature,Puss in Boots=القط ذو الحذاء:creature,Fiona=فيونا
movie|How to Train Your Dragon|كيف تروض تنينك|Toothless=توثليس:kaiju,Hiccup=هيكاب
movie|Frozen|ملكة الثلج|Elsa=السا,Anna=آنا:idol,Olaf=اولاف:creature
movie|The Lion King|الأسد الملك|Simba=سيمبا:creature,Mufasa=موفاسا:creature,Scar=سكار الأسد:creature,Timon=تيمون:creature,Pumbaa=بومبا:creature
movie|Kill Bill|اقتل بيل|The Bride=العروس:swordsman,Gogo Yubari,O-Ren Ishii:samurai
movie|The Nightmare Before Christmas|الكابوس قبل عيد الميلاد|Jack Skellington=جاك سكيلينغتون,Sally=سالي,Oogie Boogie:creature
comic|Batman|باتمان|Batman=باتمان:hero,Joker=الجوكر,Harley Quinn=هارلي كوين:idol,Catwoman=كات وومان,Robin=روبن:hero,Bane=بين,Nightwing=نايت وينغ:ninja,Batgirl=بات غيرل:hero,The Penguin=البطريق,Two-Face=ذو الوجهين,Red Hood=ريد هود,Alfred Pennyworth=الفريد,The Riddler=ريدلر,Deathstroke=ديثستروك:swordsman
comic|DC Comics|دي سي|Superman=سوبرمان:hero,Wonder Woman=المرأة الخارقة:knight,The Flash=فلاش:hero,Aquaman=اكوامان:hero,Green Lantern=غرين لانترن:hero,Cyborg=سايبورغ:robot,Supergirl=سوبر غيرل:hero,Shazam=شازام:hero,Darkseid=داركسايد,Lex Luthor=ليكس لوثر,Raven=ريفن:hero,Green Arrow:hero,Constantine,Black Adam=بلاك آدم:hero
comic|Spider-Man|سبايدرمان|Spider-Man=سبايدرمان:hero,Miles Morales=مايلز موراليس:hero,Venom=فينوم:creature,Green Goblin=غرين غوبلن,Doctor Octopus=دكتور اوكتوبوس,Spider-Gwen=سبايدر غوين:hero,Carnage=كارنج:creature,Mysterio=ميستيريو:hero,Kraven the Hunter,The Lizard:kaiju
comic|Marvel|مارفل|Iron Man=آيرون مان:robot,Captain America=كابتن امريكا:hero,Thor=ثور:hero,Hulk=هالك:creature,Black Widow=بلاك ويدو,Hawkeye=هوك آي,Doctor Strange=دكتور سترينج:wizard,Black Panther=بلاك بانثر:hero,Thanos=ثانوس,Loki=لوكي:hero,Scarlet Witch=سكارليت ويتش:hero,Vision=فيجن:hero,Deadpool=ديدبول:swordsman,Groot=غروت:creature,Rocket Raccoon=روكيت:creature,Star-Lord=ستار لورد,Moon Knight=مون نايت:hero,Daredevil=ديرديفل:ninja,The Punisher=بانيشر,Ghost Rider=غوست رايدر,Doctor Doom=دكتور دوم:knight,Silver Surfer,Winter Soldier=جندي الشتاء,Ant-Man=انت مان:hero,Captain Marvel=كابتن مارفل:hero,Ultron=الترون:robot,War Machine:robot
comic|X-Men|اكس من|Wolverine=وولفرين:ninja,Magneto=ماغنيتو:hero,Cyclops=سايكلوبس:hero,Storm=ستورم:hero,Professor X=البروفيسور اكس,Jean Grey=جين غراي:hero,Rogue=روغ,Gambit=غامبيت,Nightcrawler=نايت كرولر:ninja,Beast:creature,Mystique=ميستيك,Cable
comic|Teenage Mutant Ninja Turtles|سلاحف النينجا|Leonardo=ليوناردو:ninja,Raphael=رافاييل:ninja,Donatello=دوناتيلو:ninja,Michelangelo=مايكل انجلو:ninja,Shredder=شريدر:samurai,Master Splinter=سبلنتر:creature
comic|Tintin|تان تان|Tintin=تان تان,Captain Haddock=كابتن هادوك:pirate,Snowy=ميلو:creature
comic|Spawn|سباون|Spawn=سباون:hero
comic|Hellboy|هيل بوي|Hellboy=هيل بوي
comic|Invincible|انفنسبل|Invincible=انفنسبل:hero,Omni-Man=اومني مان:hero,Atom Eve:hero
series|Breaking Bad|بريكنغ باد|Walter White=والتر وايت,Jesse Pinkman=جيسي بينكمان,Saul Goodman=سول غودمان,Gus Fring=غاس فرينغ
series|Game of Thrones|صراع العروش|Jon Snow=جون سنو:swordsman,Daenerys Targaryen=دينيريس,Tyrion Lannister=تيريون,Arya Stark=اريا:swordsman,Ned Stark=نيد ستارك:swordsman,The Night King=ملك الليل:knight,Drogon=دروغون:kaiju,The Hound=الهاوند:knight,Jaime Lannister:knight
series|Stranger Things|سترينجر ثينغز|Eleven=الفن,Dustin Henderson=داستن,Steve Harrington=ستيف,Jim Hopper=هوبر,Demogorgon=ديموغورغون:creature,Vecna=فيكنا:creature,Eddie Munson=ايدي
series|Arcane|اركين|Jinx=جينكس:idol,Vi=فاي اركين,Caitlyn Kiramman=كيتلين,Jayce=جيس:hero,Viktor=فيكتور:wizard,Silco=سيلكو
series|Avatar: The Last Airbender|أفاتار آخر مسخري الهواء|Aang=آنغ:wizard,Katara=كتارا,Zuko=زوكو:ninja,Toph Beifong=توف,Sokka=سوكا:swordsman,Iroh=ايرو,Azula=ازولا,Appa=ابا:creature,Korra=كورا
series|The Walking Dead|الموتى السائرون|Rick Grimes=ريك غرايمز,Daryl Dixon=داريل,Michonne=ميشون:swordsman,Negan=نيغان
series|Peaky Blinders|بيكي بلايندرز|Thomas Shelby=توماس شيلبي
series|The Simpsons|عائلة سمبسون|Homer Simpson=هومر,Bart Simpson=بارت,Marge Simpson=مارج,Lisa Simpson=ليزا
series|SpongeBob SquarePants|سبونج بوب|SpongeBob SquarePants=سبونج بوب:creature,Patrick Star=بسيط:creature,Squidward Tentacles=شفيق:creature,Mr. Krabs=سلطع برغر:creature
series|Power Rangers|باور رينجرز|Red Ranger=الحارس الأحمر:trooper,Green Ranger=الحارس الأخضر:trooper,Megazord=ميغازورد:robot
series|Kamen Rider|كامن رايدر|Kamen Rider Ichigo:trooper,Kamen Rider Black=كامن رايدر بلاك:trooper,Kamen Rider Kuuga:trooper,Kamen Rider Zero-One:trooper
series|Ultraman|الترامان|Ultraman=الترامان:trooper,Ultraman Tiga:trooper,Baltan:kaiju
game|The Legend of Zelda|زيلدا|Link=لينك:swordsman,Zelda=زيلدا,Ganondorf=غانوندورف:knight,Majora's Mask:creature
game|Super Mario|سوبر ماريو|Mario=ماريو,Luigi=لويجي,Princess Peach=الأميرة بيتش,Bowser=باوزر:kaiju,Yoshi=يوشي:kaiju,Toad=تود,Donkey Kong=دونكي كونغ:creature
game|Sonic the Hedgehog|سونيك|Sonic=سونيك:creature,Shadow=شادو:creature,Tails=تيلز:creature,Knuckles=ناكلز:creature,Dr. Eggman
game|Final Fantasy VII|فاينل فانتسي 7|Cloud Strife=كلاود:swordsman,Tifa Lockhart=تيفا,Aerith Gainsborough=ايريث,Sephiroth=سيفيروث:swordsman,Zack Fair=زاك:swordsman,Vincent Valentine=فينسنت:hero,Barret Wallace=باريت
game|God of War|إله الحرب|Kratos=كريتوس,Atreus=اتريوس,Thor=ثور إله الحرب
game|The Witcher 3: Wild Hunt|ويتشر|Geralt of Rivia=غيرالت:swordsman,Ciri=سيري:swordsman,Yennefer=يينيفر,Triss Merigold=تريس,Eredin:knight
game|Metal Gear Solid|ميتل غير|Solid Snake=سوليد سنيك,Big Boss=بيغ بوس,Raiden=رايدن:ninja,Gray Fox:ninja,Metal Gear REX:robot
game|Resident Evil|ريزدنت ايفل|Leon S. Kennedy=ليون,Jill Valentine=جيل,Ada Wong=ايدا,Chris Redfield=كريس,Claire Redfield=كلير,Albert Wesker=ويسكر,Nemesis=نيميسيس:creature,Lady Dimitrescu=ليدي ديميتريسكو
game|Street Fighter|ستريت فايتر|Ryu=ريو,Ken Masters=كين,Chun-Li=تشون لي:idol,Guile=غايل,Akuma=اكوما,Cammy=كامي,M. Bison,Blanka:creature
game|Tekken|تيكن|Jin Kazama=جين كازاما,Kazuya Mishima=كازويا,Heihachi Mishima=هيهاتشي,King=كينغ,Nina Williams=نينا,Yoshimitsu=يوشيميتسو:samurai
game|Mortal Kombat|مورتال كومبات|Scorpion=سكوربيون:ninja,Sub-Zero=سب زيرو:ninja,Raiden=رايدن مورتال:wizard,Liu Kang=ليو كانغ,Kitana=كيتانا:ninja
game|Halo|هيلو|Master Chief=ماستر تشيف:trooper,Cortana=كورتانا,Arbiter:creature
game|Dark Souls|دارك سولز|Solaire of Astora=سولير:knight,Artorias=ارتورياس:knight
game|Elden Ring|الدن رينغ|Malenia=مالينيا:knight,Radahn=رادان:knight,Ranni the Witch=راني:wizard,Melina=ميلينا
game|Bloodborne|بلودبورن|The Hunter=الصياد:pirate,Lady Maria=ليدي ماريا:pirate
game|Assassin's Creed|اساسنز كريد|Ezio Auditore=ايزيو:ninja,Altaïr=الطائر:ninja,Bayek=بايك:ninja,Edward Kenway=ادوارد كينواي:pirate,Connor Kenway:ninja,Basim Ibn Ishaq=باسم:ninja
game|Ghost of Tsushima|شبح تسوشيما|Jin Sakai=جين ساكاي:samurai
game|The Last of Us|ذا لاست اوف اس|Joel Miller=جويل,Ellie=ايلي,Clicker=كليكر:creature
game|Uncharted|انشارتد|Nathan Drake=نيثن دريك
game|Cyberpunk 2077|سايبربانك|Johnny Silverhand=جوني سيلفرهاند,V=في,Lucy=لوسي,Rebecca=ريبيكا:idol,David Martinez=ديفيد مارتينيز
game|NieR: Automata|نير اوتوماتا|2B=تو بي:swordsman,9S:swordsman,A2:swordsman
game|Persona 5|بيرسونا 5|Joker=جوكر بيرسونا:hero,Ann Takamaki=آن:idol,Morgana=مورغانا:creature
game|Vocaloid|فوكالويد|Hatsune Miku=هاتسوني ميكو:idol,Kagamine Rin=كاغاميني رين:idol,Kagamine Len=كاغاميني لين,Megurine Luka=لوكا
game|Genshin Impact|غنشن امباكت|Raiden Shogun=رايدن شوغن:samurai,Zhongli=جونغلي,Hu Tao=هو تاو:idol,Venti=فينتي,Ganyu=غانيو,Nahida=ناهيدا,Furina=فورينا:pirate,Paimon=بايمون,Klee=كلي:idol
game|League of Legends|ليغ اوف ليجندز|Ahri=اهري,Yasuo=ياسو:swordsman,Garen=غارين:knight,Lux=لوكس:wizard,Darius=داريوس:knight,Teemo=تيمو:creature
game|Overwatch|اوفرواتش|Tracer=تريسر,D.Va=دي فا,Genji=غينجي:ninja,Hanzo=هانزو:samurai,Mercy=ميرسي,Reaper=ريبر:hero,Reinhardt=راينهارت:knight
game|Hollow Knight|هولو نايت|The Knight=الفارس:creature,Hornet=هورنت:creature,Grimm:hero
game|Undertale|اندرتيل|Sans=سانز,Papyrus=بابيروس,Frisk,Undyne:knight
game|Red Dead Redemption 2|ريد ديد ردمبشن|Arthur Morgan=آرثر مورغان:pirate,John Marston=جون مارستون:pirate
game|Crash Bandicoot|كراش|Crash Bandicoot=كراش:creature,Spyro=سبايرو:kaiju
game|Minecraft|ماينكرافت|Steve=ستيف ماينكرافت,Creeper=كريبر:creature,Enderman=اندرمان:creature
game|Doom|دوم|Doom Slayer=دوم سلاير:trooper,Cacodemon:creature
game|Kingdom Hearts|كينغدوم هارتس|Sora=سورا,Riku=ريكو:swordsman,Roxas=روكساس:swordsman,Kairi=كايري
game|Devil May Cry|ديفل ماي كراي|Dante=دانتي:swordsman,Vergil=فيرجل:swordsman,Nero=نيرو:swordsman`;

  const all = LIST.trim().split('\n').flatMap(line => {
    const [kind, from, fromAr, names] = line.split('|');
    return names.split(',').map(n => { const [who, pose = ''] = n.split(/:(?=[a-z]+$)/), [name, ar = ''] = who.split('='); return { name, from, kind, pose, ar, fromAr }; });
  });
  // The drawn colours of the sample figures are used for the same characters here.
  const painted = x => { const s = (window.SAMPLES || []).find(s => s.pose === x.pose && Match.norm(s.name) === Match.norm(x.name)); return s ? s.paint : []; };
  const give = (x, arabic) => ({ name: arabic && x.ar ? x.ar : x.name, from: arabic && x.ar ? x.fromAr : x.from, kind: x.kind, pose: x.pose, paint: painted(x), picture: '', known: x });

  // Best matches first. Typing in Arabic gives the Arabic names.
  function find(q, most = 8) {
    const arabic = /\p{Script=Arabic}/u.test(q);
    return all.map(x => ({ x, n: Math.max(Match.score({ name: x.name, from: x.from }, q), x.ar ? Match.score({ name: x.ar, from: x.fromAr }, q) : 0) }))
      .filter(h => h.n >= Match.NEAR).sort((a, b) => b.n - a.n).slice(0, most).map(h => give(h.x, arabic));
  }
  // The character a figure's name means, when only one fits: "Luffy" is enough, "Joker" needs its series.
  function look(f) {
    const ar = /\p{Script=Arabic}/u.test(f.name), side = x => ar ? { name: x.ar, from: x.fromAr } : { name: x.name, from: x.from }, words = Match.norm(f.name).split(' ').filter(Boolean), from = Match.norm(f.from || '');
    let hits = all.filter(x => side(x).name && (!from || [x.from, x.fromAr].some(s => { const n = Match.norm(s); return n === from || n.startsWith(from + ' ') || from.startsWith(n + ' '); })) && words.length && words.every(w => Match.norm(side(x).name).split(' ').includes(w)));
    const whole = hits.filter(x => Match.norm(side(x).name) === words.join(' ')); if (whole.length) hits = whole;
    const x = hits[0]; return hits.length === 1 ? { name: x.name, series: x.from, from: ar ? x.fromAr : x.from, kind: x.kind, pose: x.pose, paint: painted(x) } : null;
  }
  const api = { find, look, size: all.length, all };
  if (typeof module !== 'undefined') module.exports = api; else window.Known = api;
})();
