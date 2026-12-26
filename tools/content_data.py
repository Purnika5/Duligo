# -*- coding: utf-8 -*-
"""Vocabulary / phrase data per lesson.
vocab line:  target | romanization (Telugu only, else empty) | english
phrase line: target | romanization | english
"""
def L(vocab, phrases):
    def parse(block):
        out = []
        for line in block.strip().splitlines():
            t, r, e = [x.strip() for x in line.split('|')]
            out.append((t, r, e))
        return out
    return {'vocab': parse(vocab), 'phrases': parse(phrases)}

LESSONS = {
# ---------------------------------------------------------------- TELUGU
'te_basics_1': L('''
నమస్కారం|Namaskaram|Hello / Greetings
శుభోదయం|Shubhodayam|Good morning
శుభ సాయంత్రం|Shubha sayantram|Good evening
శుభ రాత్రి|Shubha ratri|Good night
ధన్యవాదాలు|Dhanyavadalu|Thank you
మిత్రుడు|Mitrudu|Friend
నేను|Nenu|I
మీరు|Meeru|You (polite)
''','''
నేను బాగున్నాను|Nenu bagunnanu|I am fine
మీరు ఎలా ఉన్నారు|Meeru ela unnaru|How are you?
నా పేరు రవి|Naa peru Ravi|My name is Ravi
'''),
'te_basics_2': L('''
దయచేసి|Dayachesi|Please
క్షమించండి|Kshaminchandi|Sorry / Excuse me
అవును|Avunu|Yes
కాదు|Kaadu|No
సరే|Sare|Okay
స్వాగతం|Swagatam|Welcome
వీడ్కోలు|Veedkolu|Goodbye
మళ్ళీ కలుద్దాం|Malli kaluddam|See you again
''','''
మీ పేరు ఏమిటి|Mee peru emiti|What is your name?
మీరు ఎక్కడ ఉన్నారు|Meeru ekkada unnaru|Where are you?
మీకు తెలుగు వచ్చా|Meeku Telugu vachcha|Do you know Telugu?
'''),
'te_courtesy_1': L('''
సహాయం|Sahayam|Help
సంతోషం|Santosham|Happiness
మంచిది|Manchidi|Good / Fine
ఫరవాలేదు|Paravaledu|It's okay / No problem
శుభాకాంక్షలు|Shubhakankshalu|Best wishes
అవసరం లేదు|Avasaram ledu|Not needed
ఇదిగో|Idigo|Here you are
చాలా బాగుంది|Chaala bagundi|Very good
''','''
మీకు ధన్యవాదాలు|Meeku dhanyavadalu|Thank you (polite)
నాకు సహాయం కావాలి|Naaku sahayam kavali|I need help
చాలా బాగుంది|Chaala bagundi|It is very good
'''),
'te_daily_1': L('''
తినడం|Tinadam|Eating
తాగడం|Taagadam|Drinking
నిద్ర|Nidra|Sleep
పని|Pani|Work
చదువు|Chaduvu|Study
ఇల్లు|Illu|House / Home
పాఠశాల|Paathashaala|School
ఉదయం|Udayam|Morning
''','''
నేను పని చేస్తున్నాను|Nenu pani chestunnanu|I am working
నేను ఇంటికి వెళ్తున్నాను|Nenu intiki veltunnanu|I am going home
నేను చదువుతున్నాను|Nenu chaduvutunnanu|I am studying
'''),
'te_time_1': L('''
సమయం|Samayam|Time
ఈ రోజు|Ee roju|Today
రేపు|Repu|Tomorrow
నిన్న|Ninna|Yesterday
మధ్యాహ్నం|Madhyahnam|Afternoon
రాత్రి|Ratri|Night
ఒకటి|Okati|One
రెండు|Rendu|Two
మూడు|Moodu|Three
పది|Padi|Ten
''','''
సమయం ఎంత అయ్యింది|Samayam entha ayyindi|What time is it?
ఈ రోజు సోమవారం|Ee roju somavaram|Today is Monday
రేపు కలుద్దాం|Repu kaluddam|Let's meet tomorrow
'''),
'te_food_1': L('''
నీళ్లు|Neellu|Water
అన్నం|Annam|Rice / Food
పాలు|Paalu|Milk
రొట్టె|Rotte|Bread
పండు|Pandu|Fruit
కూరగాయలు|Kooragayalu|Vegetables
పప్పు|Pappu|Lentils / Dal
ఉప్పు|Uppu|Salt
''','''
నాకు నీళ్లు కావాలి|Naaku neellu kavali|I want water
నాకు ఆకలిగా ఉంది|Naaku aakaligaa undi|I am hungry
అన్నం చాలా రుచిగా ఉంది|Annam chaala ruchiga undi|The food is very tasty
'''),
'te_food_2': L('''
హోటల్|Hotel|Hotel / Restaurant
బిల్లు|Billu|Bill
మెనూ|Menu|Menu
టీ|Tee|Tea
కాఫీ|Kaafee|Coffee
కారం|Kaaram|Spicy
రుచి|Ruchi|Taste
చక్కెర|Chakkera|Sugar
''','''
ఒక టీ ఇవ్వండి|Oka tee ivvandi|Please give one tea
బిల్లు ఎంత|Billu entha|How much is the bill?
కారం తక్కువగా వేయండి|Kaaram takkuvaga veyandi|Please add less spice
'''),
'te_travel_1': L('''
ఎడమ|Edama|Left
కుడి|Kudi|Right
నేరుగా|Neruga|Straight
దగ్గర|Daggara|Near
దూరం|Dooram|Far
రోడ్డు|Roddu|Road
బస్ స్టాండ్|Bus stand|Bus stand
ఆసుపత్రి|Aasupatri|Hospital
''','''
బస్ స్టాండ్ ఎక్కడ ఉంది|Bus stand ekkada undi|Where is the bus stand?
ఎడమ వైపు తిరగండి|Edama vaipu tiragandi|Turn left
ఇది చాలా దూరం|Idi chaala dooram|This is very far
'''),
'te_travel_2': L('''
రైలు|Railu|Train
బస్సు|Bassu|Bus
విమానం|Vimaanam|Airplane
టికెట్|Ticket|Ticket
స్టేషన్|Station|Station
ఆటో|Auto|Auto-rickshaw
ప్రయాణం|Prayanam|Journey
డబ్బులు|Dabbulu|Money
''','''
ఒక టికెట్ ఇవ్వండి|Oka ticket ivvandi|Give me one ticket
రైలు ఎప్పుడు వస్తుంది|Railu eppudu vastundi|When does the train come?
నేను హైదరాబాద్ వెళ్తున్నాను|Nenu Hyderabad veltunnanu|I am going to Hyderabad
'''),
'te_family_1': L('''
అమ్మ|Amma|Mother
నాన్న|Nanna|Father
అన్న|Anna|Elder brother
అక్క|Akka|Elder sister
తమ్ముడు|Tammudu|Younger brother
చెల్లి|Chelli|Younger sister
తాత|Taata|Grandfather
అమ్మమ్మ|Ammamma|Maternal grandmother
''','''
ఇది నా కుటుంబం|Idi naa kutumbam|This is my family
నా అమ్మ ఇంట్లో ఉంది|Naa amma intlo undi|My mother is at home
మా నాన్న డాక్టర్|Maa nanna doctor|My father is a doctor
'''),
# ---------------------------------------------------------------- ENGLISH  (expression | | meaning)
'en_basics_1': L('''
Hello||a common greeting
Goodbye||said when you are leaving
Nice to meet you||said when meeting someone for the first time
My name is||how you start introducing yourself
How are you?||a question about someone's wellbeing
I'm fine, thanks||a polite reply about how you feel
Good morning||a greeting used before noon
See you later||a casual way to say goodbye
''','''
My name is Sam||Tell someone your name is Sam
Nice to meet you Anna||Say you are glad to meet Anna
How are you today||Ask someone about their day
'''),
'en_basics_2': L('''
Excuse me||used to politely get someone's attention
Could you help me?||a polite request for assistance
Where is the restroom?||asking for the location of a toilet
What time is it?||asking about the current time
Can you repeat that?||asking someone to say it again
I don't understand||said when you cannot follow
Sorry?||used when you did not hear something
How much is this?||asking for a price
''','''
Excuse me where is the bus stop||Politely ask where the bus stop is
Could you say that again please||Politely ask someone to repeat
What time does the shop open||Ask about the opening time
'''),
'en_courtesy_1': L('''
Please||a polite word added to requests
Thank you||said to show gratitude
You're welcome||a reply to thanks
No problem||a casual reply meaning it is fine
After you||politely letting someone go first
Bless you||said after someone sneezes
Pardon me||a polite way to apologize
My pleasure||a warm reply to thanks
''','''
Thank you very much||Thank someone warmly
You are welcome anytime||Reply to thanks kindly
After you please||Let someone go first
'''),
'en_cafe_1': L('''
Latte||coffee with steamed milk
Espresso||a small, strong coffee
Decaf||coffee without caffeine
To go||food or drink you take away
Refill||another serving of the same drink
Receipt||paper showing what you paid
Tip||extra money for good service
Menu||the list of food and drinks
''','''
I would like a coffee please||Politely order a coffee
Can I get that to go||Ask for your order to take away
Could I have the menu please||Politely ask for the menu
'''),
'en_dinner_1': L('''
Appetizer||a small dish before the main course
Main course||the largest dish of a meal
Dessert||a sweet dish at the end of a meal
Reservation||a table booked in advance
Waiter||a person who serves food at a table
Check||the bill you pay at the end (US)
Well done||cooked thoroughly
Vegetarian||a meal without meat
''','''
A table for two please||Ask for a table for two people
I have a reservation||Say you booked a table
Could we have the check please||Ask for the bill
'''),
'en_work_1': L('''
Meeting||a gathering to discuss work
Deadline||the time by which work must be finished
Colleague||a person you work with
Schedule||a plan of times and tasks
Manager||a person who leads a team
Report||a document with information about work
Resume||a summary of your education and experience
Interview||a formal talk to get a job
''','''
I have a meeting at noon||Say you have a meeting at twelve
The deadline is on Friday||Say when the work is due
Let me check my schedule||Say you will look at your plans
'''),
'en_travel_1': L('''
Passport||an official ID for international travel
Boarding pass||a ticket that lets you get on a plane
Gate||the place where you wait to board a plane
Luggage||bags you take on a trip
Customs||where officials check goods entering a country
Delay||when something happens later than planned
Layover||a short stop between two flights
Departure||the act of leaving
''','''
Where is gate twelve||Ask where gate twelve is
My flight is delayed||Say your flight is late
I need to check my luggage||Say you must hand in your bags
'''),
'en_idioms_1': L('''
Piece of cake||something very easy
Break the ice||start a conversation in a social setting
Under the weather||feeling a little sick
Hit the books||study hard
Once in a blue moon||very rarely
Spill the beans||reveal a secret
Cost an arm and a leg||be very expensive
Call it a day||stop working for now
''','''
It was a piece of cake||Say the task was very easy
I am feeling under the weather||Say you feel a bit ill
Let us call it a day||Suggest stopping work
'''),
# ---------------------------------------------------------------- SPANISH
'basics_1': L('''
Hola||Hello
Buenos días||Good morning
Buenas tardes||Good afternoon
Buenas noches||Good evening / Good night
Adiós||Goodbye
Por favor||Please
Gracias||Thank you
De nada||You're welcome
''','''
Mucho gusto||Nice to meet you
¿Cómo estás?||How are you?
Me llamo Ana||My name is Ana
Estoy bien, gracias||I am fine, thank you
'''),
'cafe_1': L('''
El café||The coffee
El té||The tea
La leche||The milk
El agua||The water
El pan||The bread
El jugo||The juice
La cuenta||The bill
El azúcar||The sugar
''','''
Quiero un café, por favor||I would like a coffee, please
La cuenta, por favor||The bill, please
Un vaso de agua||A glass of water
'''),
'people_1': L('''
Yo||I
Tú||You (informal)
Él||He
Ella||She
Nosotros||We
El hombre||The man
La mujer||The woman
El niño||The boy
La niña||The girl
''','''
Yo soy estudiante||I am a student
Ella es mi amiga||She is my friend
Nosotros somos amigos||We are friends
'''),
'es_family_1': L('''
La madre||The mother
El padre||The father
El hermano||The brother
La hermana||The sister
El abuelo||The grandfather
La abuela||The grandmother
El hijo||The son
La hija||The daughter
''','''
Esta es mi familia||This is my family
Mi madre es doctora||My mother is a doctor
Tengo dos hermanos||I have two brothers
'''),
'es_home_1': L('''
La casa||The house
La cocina||The kitchen
El dormitorio||The bedroom
El baño||The bathroom
La mesa||The table
La silla||The chair
La puerta||The door
La ventana||The window
''','''
Mi casa es grande||My house is big
La cocina está limpia||The kitchen is clean
Abre la puerta||Open the door
'''),
'es_transport_1': L('''
El autobús||The bus
El tren||The train
El avión||The plane
El taxi||The taxi
El aeropuerto||The airport
El billete||The ticket
La estación||The station
La maleta||The suitcase
''','''
Un billete, por favor||One ticket, please
¿A qué hora sale el tren?||What time does the train leave?
Voy al aeropuerto||I am going to the airport
'''),
'es_directions_1': L('''
A la izquierda||To the left
A la derecha||To the right
Todo recto||Straight ahead
Cerca||Near
Lejos||Far
La calle||The street
El hotel||The hotel
El banco||The bank
''','''
¿Dónde está el hotel?||Where is the hotel?
Gire a la izquierda||Turn left
El banco está cerca||The bank is near
'''),
'es_time_1': L('''
Hoy||Today
Mañana||Tomorrow
Ayer||Yesterday
La hora||The time / hour
Uno||One
Dos||Two
Tres||Three
Diez||Ten
''','''
¿Qué hora es?||What time is it?
Hoy es lunes||Today is Monday
Nos vemos mañana||See you tomorrow
'''),
'es_daily_1': L('''
Trabajar||To work
Comer||To eat
Dormir||To sleep
Estudiar||To study
Leer||To read
Correr||To run
Hablar||To speak
Escuchar||To listen
''','''
Yo trabajo todos los días||I work every day
Ella estudia español||She studies Spanish
Nosotros comemos juntos||We eat together
'''),
# ---------------------------------------------------------------- FRENCH
'fr_greet_1': L('''
Bonjour||Hello / Good day
Bonsoir||Good evening
Bonne nuit||Good night
Au revoir||Goodbye
Salut||Hi / Bye (casual)
S'il vous plaît||Please
Merci||Thank you
De rien||You're welcome
''','''
Comment allez-vous?||How are you? (formal)
Je vais bien, merci||I am fine, thank you
Enchanté de vous rencontrer||Nice to meet you
'''),
'fr_intro_1': L('''
Je||I
Tu||You (informal)
Il||He
Elle||She
Nous||We
Vous||You (formal / plural)
L'homme||The man
La femme||The woman
L'ami||The friend
''','''
Je m'appelle Marie||My name is Marie
Je suis étudiant||I am a student
Elle est mon amie||She is my friend
'''),
'fr_polite_1': L('''
Excusez-moi||Excuse me
Pardon||Sorry
Oui||Yes
Non||No
Peut-être||Maybe
Bienvenue||Welcome
À bientôt||See you soon
Bonne journée||Have a nice day
''','''
Parlez-vous anglais?||Do you speak English?
Je ne comprends pas||I do not understand
Pouvez-vous m'aider?||Can you help me?
'''),
'fr_cafe_1': L('''
Le café||The coffee
Le thé||The tea
Le lait||The milk
L'eau||The water
Le pain||The bread
Le jus||The juice
Le sucre||The sugar
Le croissant||The croissant
''','''
Un café, s'il vous plaît||A coffee, please
Je voudrais un croissant||I would like a croissant
L'addition, s'il vous plaît||The bill, please
'''),
'fr_food_1': L('''
Le menu||The menu
La table||The table
Le fromage||The cheese
La soupe||The soup
Le poulet||The chicken
Le poisson||The fish
Le dessert||The dessert
Le vin||The wine
''','''
Une table pour deux||A table for two
Je suis végétarien||I am vegetarian
C'est délicieux||It is delicious
'''),
'fr_transport_1': L('''
Le train||The train
L'avion||The plane
Le bus||The bus
Le métro||The subway
La gare||The train station
L'aéroport||The airport
Le billet||The ticket
La valise||The suitcase
''','''
Un billet pour Paris||A ticket to Paris
Où est la gare?||Where is the station?
Le train part à midi||The train leaves at noon
'''),
'fr_city_1': L('''
À gauche||To the left
À droite||To the right
Tout droit||Straight ahead
Près||Near
Loin||Far
La rue||The street
L'hôtel||The hotel
La banque||The bank
''','''
Où est l'hôtel?||Where is the hotel?
Tournez à gauche||Turn left
La banque est près d'ici||The bank is near here
'''),
# ---------------------------------------------------------------- GERMAN
'de_greet_1': L('''
Hallo||Hello
Guten Morgen||Good morning
Guten Tag||Good day
Guten Abend||Good evening
Gute Nacht||Good night
Auf Wiedersehen||Goodbye
Tschüss||Bye (casual)
Bitte||Please / You're welcome
''','''
Wie geht's?||How are you?
Mir geht es gut, danke||I am fine, thank you
Freut mich||Nice to meet you
'''),
'de_intro_1': L('''
Ich||I
Du||You (informal)
Er||He
Sie||She
Wir||We
Ihr||You all
Der Mann||The man
Die Frau||The woman
Der Freund||The friend
''','''
Ich heiße Anna||My name is Anna
Ich bin Student||I am a student
Sie ist meine Freundin||She is my friend
'''),
'de_polite_1': L('''
Danke||Thank you
Entschuldigung||Excuse me / Sorry
Ja||Yes
Nein||No
Vielleicht||Maybe
Willkommen||Welcome
Bis bald||See you soon
Schönen Tag||Have a nice day
''','''
Sprechen Sie Englisch?||Do you speak English?
Ich verstehe nicht||I do not understand
Können Sie mir helfen?||Can you help me?
'''),
'de_cafe_1': L('''
Der Kaffee||The coffee
Der Tee||The tea
Die Milch||The milk
Das Wasser||The water
Das Brot||The bread
Der Saft||The juice
Der Zucker||The sugar
Die Brezel||The pretzel
''','''
Einen Kaffee, bitte||A coffee, please
Ich möchte eine Brezel||I would like a pretzel
Die Rechnung, bitte||The bill, please
'''),
'de_food_1': L('''
Die Speisekarte||The menu
Der Tisch||The table
Der Käse||The cheese
Die Suppe||The soup
Das Hähnchen||The chicken
Der Fisch||The fish
Der Nachtisch||The dessert
Das Bier||The beer
''','''
Einen Tisch für zwei||A table for two
Ich bin Vegetarier||I am vegetarian
Das schmeckt lecker||It tastes delicious
'''),
'de_transport_1': L('''
Der Zug||The train
Das Flugzeug||The plane
Der Bus||The bus
Die U-Bahn||The subway
Der Bahnhof||The train station
Der Flughafen||The airport
Die Fahrkarte||The ticket
Der Koffer||The suitcase
''','''
Eine Fahrkarte nach Berlin||A ticket to Berlin
Wo ist der Bahnhof?||Where is the train station?
Der Zug ist pünktlich||The train is on time
'''),
'de_city_1': L('''
Links||Left
Rechts||Right
Geradeaus||Straight ahead
Nah||Near
Weit||Far
Die Straße||The street
Das Hotel||The hotel
Die Bank||The bank
''','''
Wo ist das Hotel?||Where is the hotel?
Gehen Sie links||Go left
Die Bank ist in der Nähe||The bank is nearby
'''),

# ---------------------------------------------------------------- JAPANESE (phrases are split into chunks with spaces for the sentence builder)
'ja_greet_1': L('''
こんにちは|Konnichiwa|Hello / Good afternoon
おはよう|Ohayou|Good morning
こんばんは|Konbanwa|Good evening
おやすみなさい|Oyasumi nasai|Good night
さようなら|Sayounara|Goodbye
ありがとう|Arigatou|Thank you
どういたしまして|Douitashimashite|You're welcome
はじめまして|Hajimemashite|Nice to meet you
''','''
お元気 ですか|Ogenki desu ka|How are you?
元気 です|Genki desu|I am fine
ありがとう ございます|Arigatou gozaimasu|Thank you very much
'''),
'ja_intro_1': L('''
私|Watashi|I
あなた|Anata|You
彼|Kare|He
彼女|Kanojo|She
友達|Tomodachi|Friend
先生|Sensei|Teacher
学生|Gakusei|Student
男の人|Otoko no hito|Man
女の人|Onna no hito|Woman
''','''
私は 学生です|Watashi wa gakusei desu|I am a student
私の 名前は ケンです|Watashi no namae wa Ken desu|My name is Ken
彼女は 先生です|Kanojo wa sensei desu|She is a teacher
'''),
'ja_polite_1': L('''
はい|Hai|Yes
いいえ|Iie|No
すみません|Sumimasen|Excuse me / Sorry
お願いします|Onegaishimasu|Please
ごめんなさい|Gomennasai|I am sorry
大丈夫|Daijoubu|It's okay / Fine
いただきます|Itadakimasu|Said before eating
またね|Mata ne|See you
''','''
英語を 話せますか|Eigo o hanasemasu ka|Can you speak English?
わかりません|Wakarimasen|I do not understand
手伝って ください|Tetsudatte kudasai|Please help me
'''),
'ja_food_1': L('''
水|Mizu|Water
お茶|Ocha|Tea
コーヒー|Koohii|Coffee
ご飯|Gohan|Rice / Meal
パン|Pan|Bread
牛乳|Gyuunyuu|Milk
魚|Sakana|Fish
肉|Niku|Meat
''','''
水を ください|Mizu o kudasai|Please give me water
コーヒーを お願いします|Koohii o onegaishimasu|Coffee, please
お茶が 好きです|Ocha ga suki desu|I like tea
'''),
'ja_restaurant_1': L('''
メニュー|Menyuu|Menu
お会計|Okaikei|The bill
おいしい|Oishii|Delicious
野菜|Yasai|Vegetables
卵|Tamago|Egg
寿司|Sushi|Sushi
ラーメン|Raamen|Ramen
果物|Kudamono|Fruit
''','''
これは おいしいです|Kore wa oishii desu|This is delicious
メニューを ください|Menyuu o kudasai|Please give me the menu
お会計を お願いします|Okaikei o onegaishimasu|The bill, please
'''),
'ja_transport_1': L('''
電車|Densha|Train
バス|Basu|Bus
飛行機|Hikouki|Airplane
タクシー|Takushii|Taxi
駅|Eki|Station
空港|Kuukou|Airport
切符|Kippu|Ticket
地下鉄|Chikatetsu|Subway
''','''
駅は どこですか|Eki wa doko desu ka|Where is the station?
切符を ください|Kippu o kudasai|One ticket, please
空港に 行きます|Kuukou ni ikimasu|I am going to the airport
'''),
'ja_city_1': L('''
左|Hidari|Left
右|Migi|Right
まっすぐ|Massugu|Straight ahead
近い|Chikai|Near
遠い|Tooi|Far
道|Michi|Road / Street
ホテル|Hoteru|Hotel
銀行|Ginkou|Bank
''','''
ホテルは どこですか|Hoteru wa doko desu ka|Where is the hotel?
左に 曲がって ください|Hidari ni magatte kudasai|Please turn left
銀行は 近いです|Ginkou wa chikai desu|The bank is near
'''),
# ---------------------------------------------------------------- ITALIAN
'it_greet_1': L('''
Ciao||Hello / Bye
Buongiorno||Good morning
Buonasera||Good evening
Buonanotte||Good night
Arrivederci||Goodbye
Per favore||Please
Grazie||Thank you
Prego||You're welcome
''','''
Come stai?||How are you?
Sto bene, grazie||I am fine, thank you
Piacere di conoscerti||Nice to meet you
'''),
'it_intro_1': L('''
Io||I
Tu||You (informal)
Lui||He
Lei||She
Noi||We
Voi||You all
L'uomo||The man
La donna||The woman
L'amico||The friend
''','''
Mi chiamo Marco||My name is Marco
Io sono studente||I am a student
Lei è mia amica||She is my friend
'''),
'it_polite_1': L('''
Scusi||Excuse me
Mi dispiace||I am sorry
Sì||Yes
No||No
Forse||Maybe
Benvenuto||Welcome
A presto||See you soon
Buona giornata||Have a nice day
''','''
Parla inglese?||Do you speak English?
Non capisco||I do not understand
Può aiutarmi?||Can you help me?
'''),
'it_cafe_1': L('''
Il caffè||The coffee
Il tè||The tea
Il latte||The milk
L'acqua||The water
Il pane||The bread
Il succo||The juice
Lo zucchero||The sugar
Il cornetto||The croissant
''','''
Un caffè, per favore||A coffee, please
Vorrei un cornetto||I would like a croissant
Il conto, per favore||The bill, please
'''),
'it_food_1': L('''
Il menu||The menu
Il tavolo||The table
Il formaggio||The cheese
La zuppa||The soup
Il pollo||The chicken
Il pesce||The fish
Il dolce||The dessert
Il vino||The wine
''','''
Un tavolo per due||A table for two
Sono vegetariano||I am vegetarian
È delizioso||It is delicious
'''),
'it_transport_1': L('''
Il treno||The train
L'aereo||The plane
L'autobus||The bus
La metro||The subway
La stazione||The station
L'aeroporto||The airport
Il biglietto||The ticket
La valigia||The suitcase
''','''
Un biglietto per Roma||A ticket to Rome
Dov'è la stazione?||Where is the station?
Il treno parte a mezzogiorno||The train leaves at noon
'''),
'it_city_1': L('''
A sinistra||To the left
A destra||To the right
Sempre dritto||Straight ahead
Vicino||Near
Lontano||Far
La strada||The street
L'albergo||The hotel
La banca||The bank
''','''
Dov'è l'albergo?||Where is the hotel?
Giri a sinistra||Turn left
La banca è vicina||The bank is near
'''),
}

# Trophy -> lessons whose vocabulary it reviews
TROPHIES = {
 'te_trophy_1': ['te_basics_1','te_basics_2','te_courtesy_1'],
 'te_trophy_2': ['te_daily_1','te_time_1'],
 'te_trophy_3': ['te_food_1','te_food_2'],
 'te_trophy_4': ['te_travel_1','te_travel_2'],
 'te_trophy_5': ['te_family_1','te_basics_1','te_food_1','te_travel_2'],
 'en_trophy_1': ['en_basics_1','en_basics_2','en_courtesy_1'],
 'en_trophy_2': ['en_cafe_1','en_dinner_1'],
 'en_trophy_3': ['en_work_1','en_basics_2'],
 'en_trophy_4': ['en_travel_1','en_basics_2'],
 'en_trophy_5': ['en_idioms_1','en_courtesy_1','en_work_1'],
 'unit1_review': ['basics_1','cafe_1','people_1'],
 'es_trophy_2': ['es_family_1','es_home_1'],
 'es_trophy_3': ['es_transport_1','es_directions_1'],
 'es_trophy_4': ['es_time_1','es_daily_1'],
 'fr_trophy_1': ['fr_greet_1','fr_intro_1','fr_polite_1'],
 'fr_trophy_2': ['fr_cafe_1','fr_food_1'],
 'fr_trophy_3': ['fr_transport_1','fr_city_1'],
 'de_trophy_1': ['de_greet_1','de_intro_1','de_polite_1'],
 'de_trophy_2': ['de_cafe_1','de_food_1'],
 'de_trophy_3': ['de_transport_1','de_city_1'],
 'ja_trophy_1': ['ja_greet_1','ja_intro_1','ja_polite_1'],
 'ja_trophy_2': ['ja_food_1','ja_restaurant_1'],
 'ja_trophy_3': ['ja_transport_1','ja_city_1'],
 'it_trophy_1': ['it_greet_1','it_intro_1','it_polite_1'],
 'it_trophy_2': ['it_cafe_1','it_food_1'],
 'it_trophy_3': ['it_transport_1','it_city_1'],
}

# group -> (course, language label, speech lang)
def course_of(gid):
    if gid.startswith('te_'): return 'te'
    if gid.startswith('en_'): return 'en'
    if gid.startswith('fr_'): return 'fr'
    if gid.startswith('de_'): return 'de'
    if gid.startswith('ja_'): return 'ja'
    if gid.startswith('it_'): return 'it'
    return 'es'
COURSE_META = {
 'te': ('Telugu','te-IN'), 'en': ('English','en-US'), 'es': ('Spanish','es-ES'),
 'fr': ('French','fr-FR'), 'de': ('German','de-DE'),
 'ja': ('Japanese','ja-JP'), 'it': ('Italian','it-IT'),
}
