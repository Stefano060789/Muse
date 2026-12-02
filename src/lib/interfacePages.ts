import type { StoryLanguageCode } from './storyLanguage'

const english = {
  myselfEyebrow: 'Personal touches · Optional',
  myselfTitle: 'Myself',
  myselfSubtitle: 'Tell Tellumia about yourself. Your latest five memories help shape new stories.',
  myselfPrivacy: 'Saved only in this browser. Sent to AI only when you consent to creating a story; you can leave them out.',
  aboutYourself: 'About yourself',
  aboutPlaceholder: 'People, places, feelings, things you love…',
  voiceInputLanguage: 'Voice input language',
  speechPrivacy: 'Speaking may use an online speech service. Review the text before saving.',
  savePersonalTouches: 'Save personal touches',
  exploreTopic: 'Explore a topic',
  topicPrompt: 'Choose a gentle conversation prompt, then write or speak about your own experience.',
  showTopic: 'Show me a topic',
  yourReflection: 'Your reflection',
  reflectionPlaceholder: 'Take your time. Share only what you want to remember.',
  saveReflection: 'Save this reflection to memories',
  yourMemories: 'Your memories',
  memory: 'Memory',
  saveMemory: 'Save memory',
  removeMemory: 'Remove memory',
  noMemories: 'No memories yet.',
  forgetMemories: 'Forget all memories',
  createMyStory: 'Create My Story →',
  createGiftStory: 'Create a story for someone',
  myStoriesEyebrow: 'Your next adventure',
  myStoriesTitle: 'My stories',
  myStoriesSubtitle: 'Start something new, or pick up where you left off.',
  startNewStory: 'Start a new story',
  yourStories: 'Your stories',
  syncingStories: 'Syncing stories...',
  syncAccountStories: 'Sync account stories',
  loadingStories: 'Loading your stories...',
  emptyPersonalStories: 'No personal stories here yet. Start your first adventure above, or sync your account stories.',
  storyCompleted: 'Story completed',
  inProgress: 'In progress',
  readChapter: 'Read Chapter',
  continueToChapter: 'Continue to Chapter',
  readSavedScenes: 'Read saved scenes',
  readStory: 'Read story',
  continueStory: 'Continue story',
  visitArchive: 'Visit the archive',
  archiveEyebrow: 'Your collection',
  archiveTitle: 'Archive',
  archiveSubtitle: 'Reread your saved stories and find the gifts you have created.',
  storiesForMe: 'Stories for me',
  giftsForOthers: 'Gift stories for others',
  privacyAndStorage: 'Privacy and storage',
  loadingLibrary: 'Loading this browser’s library…',
  emptyLibrary: 'No stories saved here yet.',
  noPersonalStories: 'No personal stories saved in this browser.',
  storyDetails: 'Story details',
  removeFromBrowser: 'Remove from this browser',
  noGiftStories: 'No gift stories saved in this browser.',
  createGift: 'Create a gift story',
  giftEyebrow: 'A story to give',
  giftTitle: 'Create and share a story',
  giftSubtitle: 'Create an interactive story and send its private link to your group. Choose cooperative play for one shared adventure: everyone sees the same progress and takes turns from their own device. Tellumia members use their profile name; guests choose a display name.',
  giftTagline: 'A personal mystery. A surprise worth finding.',
  personalStoryEyebrow: 'A story for you',
  personalStoryTitle: 'Create a story for yourself',
  personalStoryMoodSubtitle: 'This story is just for you. Choose a feeling and Tellumia will create an interactive adventure that you shape as you play.',
  personalStoryDetailsSubtitle: 'Tell Tellumia what you need or add personal touches; you will write or speak your choices inside the story.',
  personalStoryReviewSubtitle: 'Review your choices before Tellumia begins writing.',
  chooseMood: 'Choose a mood',
  makeItYours: 'Make it yours',
  reviewAndCreate: 'Review & create',
  createStoryLanguage: 'Story language',
  interfaceLanguageNote: 'This changes the Tellumia interface. Your story language is selected separately.'
} as const

type PageCopyKey = keyof typeof english
type PageCopy = Record<PageCopyKey, string>

const copies: Record<StoryLanguageCode, PageCopy> = {
  'en-US': english,
  'it-IT': {
    myselfEyebrow: 'Tocchi personali · Facoltativi', myselfTitle: 'Io', myselfSubtitle: 'Racconta a Tellumia qualcosa di te. I tuoi ultimi cinque ricordi aiutano a dare forma alle nuove storie.', myselfPrivacy: 'Salvati solo in questo browser. Inviati all’IA solo se acconsenti alla creazione di una storia; puoi escluderli.', aboutYourself: 'Parla di te', aboutPlaceholder: 'Persone, luoghi, emozioni, cose che ami…', voiceInputLanguage: 'Lingua dell’input vocale', speechPrivacy: 'La dettatura può usare un servizio vocale online. Rivedi il testo prima di salvarlo.', savePersonalTouches: 'Salva i dettagli personali', exploreTopic: 'Esplora un argomento', topicPrompt: 'Scegli uno spunto di conversazione e scrivi o racconta la tua esperienza.', showTopic: 'Mostrami un argomento', yourReflection: 'La tua riflessione', reflectionPlaceholder: 'Prenditi il tuo tempo. Condividi solo ciò che vuoi ricordare.', saveReflection: 'Salva questa riflessione nei ricordi', yourMemories: 'I tuoi ricordi', memory: 'Ricordo', saveMemory: 'Salva ricordo', removeMemory: 'Rimuovi ricordo', noMemories: 'Ancora nessun ricordo.', forgetMemories: 'Dimentica tutti i ricordi', createMyStory: 'Crea la mia storia →', createGiftStory: 'Crea una storia per qualcuno', myStoriesEyebrow: 'La tua prossima avventura', myStoriesTitle: 'Le mie storie', myStoriesSubtitle: 'Inizia qualcosa di nuovo o riprendi da dove eri rimasto.', startNewStory: 'Inizia una nuova storia', yourStories: 'Le tue storie', syncingStories: 'Sincronizzazione storie…', syncAccountStories: 'Sincronizza storie dell’account', loadingStories: 'Caricamento delle tue storie…', emptyPersonalStories: 'Non ci sono ancora storie personali. Inizia la tua prima avventura oppure sincronizza le storie del tuo account.', storyCompleted: 'Storia completata', inProgress: 'In corso', readChapter: 'Leggi il capitolo', continueToChapter: 'Continua al capitolo', readSavedScenes: 'Leggi le scene salvate', readStory: 'Leggi la storia', continueStory: 'Continua la storia', visitArchive: 'Visita l’archivio', archiveEyebrow: 'La tua raccolta', archiveTitle: 'Archivio', archiveSubtitle: 'Rileggi le storie salvate e ritrova i regali che hai creato.', storiesForMe: 'Storie per me', giftsForOthers: 'Storie regalo per gli altri', privacyAndStorage: 'Privacy e archiviazione', loadingLibrary: 'Caricamento della raccolta in questo browser…', emptyLibrary: 'Non ci sono ancora storie salvate qui.', noPersonalStories: 'Nessuna storia personale salvata in questo browser.', storyDetails: 'Dettagli della storia', removeFromBrowser: 'Rimuovi da questo browser', noGiftStories: 'Nessuna storia regalo salvata in questo browser.', createGift: 'Crea una storia regalo', giftEyebrow: 'Una storia da regalare', giftTitle: 'Crea e condividi una storia', giftSubtitle: 'Crea una storia interattiva e invia al gruppo il link privato. Scegli la modalità cooperativa per un’avventura condivisa: tutti vedono gli stessi progressi e fanno i turni dal proprio dispositivo. I membri Tellumia usano il nome del profilo; gli ospiti scelgono un nome da mostrare.', giftTagline: 'Un mistero personale. Una sorpresa da scoprire.', personalStoryEyebrow: 'Una storia per te', personalStoryTitle: 'Crea una storia per te', personalStoryMoodSubtitle: 'Questa storia è solo per te. Scegli come vuoi sentirti e Tellumia creerà un’avventura interattiva che potrai plasmare giocando.', personalStoryDetailsSubtitle: 'Racconta a Tellumia cosa ti serve o aggiungi dettagli personali; nella storia potrai scrivere o dire le tue scelte.', personalStoryReviewSubtitle: 'Rivedi le tue scelte prima che Tellumia inizi a scrivere.', chooseMood: 'Scegli un’atmosfera', makeItYours: 'Rendila tua', reviewAndCreate: 'Rivedi e crea', createStoryLanguage: 'Lingua della storia', interfaceLanguageNote: 'Questa opzione cambia l’interfaccia di Tellumia. La lingua della storia si sceglie separatamente.'
  },
  'es-ES': {
    myselfEyebrow: 'Detalles personales · Opcional', myselfTitle: 'Yo', myselfSubtitle: 'Cuéntale a Tellumia sobre ti. Tus cinco recuerdos más recientes ayudan a dar forma a nuevas historias.', myselfPrivacy: 'Se guarda solo en este navegador. Solo se envía a la IA si das tu consentimiento para crear una historia; puedes excluirlo.', aboutYourself: 'Sobre ti', aboutPlaceholder: 'Personas, lugares, sentimientos, cosas que te encantan…', voiceInputLanguage: 'Idioma de entrada de voz', speechPrivacy: 'El dictado puede usar un servicio de voz en línea. Revisa el texto antes de guardarlo.', savePersonalTouches: 'Guardar detalles personales', exploreTopic: 'Explora un tema', topicPrompt: 'Elige una pregunta amable y escribe o habla sobre tu experiencia.', showTopic: 'Muéstrame un tema', yourReflection: 'Tu reflexión', reflectionPlaceholder: 'Tómate tu tiempo. Comparte solo lo que quieras recordar.', saveReflection: 'Guardar esta reflexión en tus recuerdos', yourMemories: 'Tus recuerdos', memory: 'Recuerdo', saveMemory: 'Guardar recuerdo', removeMemory: 'Eliminar recuerdo', noMemories: 'Aún no hay recuerdos.', forgetMemories: 'Olvidar todos los recuerdos', createMyStory: 'Crear mi historia →', createGiftStory: 'Crear una historia para alguien', myStoriesEyebrow: 'Tu próxima aventura', myStoriesTitle: 'Mis historias', myStoriesSubtitle: 'Empieza algo nuevo o continúa donde lo dejaste.', startNewStory: 'Empezar una historia nueva', yourStories: 'Tus historias', syncingStories: 'Sincronizando historias…', syncAccountStories: 'Sincronizar historias de la cuenta', loadingStories: 'Cargando tus historias…', emptyPersonalStories: 'Todavía no hay historias personales. Empieza tu primera aventura o sincroniza las historias de tu cuenta.', storyCompleted: 'Historia completada', inProgress: 'En curso', readChapter: 'Leer capítulo', continueToChapter: 'Continuar al capítulo', readSavedScenes: 'Leer escenas guardadas', readStory: 'Leer historia', continueStory: 'Continuar historia', visitArchive: 'Visitar el archivo', archiveEyebrow: 'Tu colección', archiveTitle: 'Archivo', archiveSubtitle: 'Vuelve a leer tus historias guardadas y encuentra los regalos que has creado.', storiesForMe: 'Historias para mí', giftsForOthers: 'Historias de regalo para otros', privacyAndStorage: 'Privacidad y almacenamiento', loadingLibrary: 'Cargando la biblioteca de este navegador…', emptyLibrary: 'Todavía no hay historias guardadas aquí.', noPersonalStories: 'No hay historias personales guardadas en este navegador.', storyDetails: 'Detalles de la historia', removeFromBrowser: 'Eliminar de este navegador', noGiftStories: 'No hay historias de regalo guardadas en este navegador.', createGift: 'Crear una historia de regalo', giftEyebrow: 'Una historia para regalar', giftTitle: 'Crea y comparte una historia', giftSubtitle: 'Crea una historia interactiva y envía a tu grupo el enlace privado. Elige el modo cooperativo para compartir una aventura: todos ven el mismo progreso y se turnan desde su dispositivo. Los miembros de Tellumia usan su nombre de perfil; los invitados eligen un nombre.', giftTagline: 'Un misterio personal. Una sorpresa por descubrir.', personalStoryEyebrow: 'Una historia para ti', personalStoryTitle: 'Crea una historia para ti', personalStoryMoodSubtitle: 'Esta historia es solo para ti. Elige cómo quieres sentirte y Tellumia creará una aventura interactiva que podrás moldear mientras juegas.', personalStoryDetailsSubtitle: 'Cuéntale a Tellumia qué necesitas o añade detalles personales; dentro de la historia escribirás o dirás tus elecciones.', personalStoryReviewSubtitle: 'Revisa tus elecciones antes de que Tellumia empiece a escribir.', chooseMood: 'Elige un estado de ánimo', makeItYours: 'Hazla tuya', reviewAndCreate: 'Revisar y crear', createStoryLanguage: 'Idioma de la historia', interfaceLanguageNote: 'Esto cambia la interfaz de Tellumia. El idioma de la historia se selecciona por separado.'
  },
  'zh-CN': {
    myselfEyebrow: '个人点滴 · 可选', myselfTitle: '关于我', myselfSubtitle: '告诉 Tellumia 关于你的事。最近保存的五条回忆会帮助塑造新故事。', myselfPrivacy: '仅保存在此浏览器中。只有在你同意创建故事后才会发送给 AI；你也可以不使用这些内容。', aboutYourself: '关于你自己', aboutPlaceholder: '人物、地点、感受、你喜欢的事物……', voiceInputLanguage: '语音输入语言', speechPrivacy: '语音输入可能使用在线语音服务。保存前请检查识别出的文字。', savePersonalTouches: '保存个人信息', exploreTopic: '探索一个话题', topicPrompt: '选择一个温和的话题，然后写下或说说你的经历。', showTopic: '给我一个话题', yourReflection: '你的感想', reflectionPlaceholder: '慢慢来，只分享你想记住的内容。', saveReflection: '将这段感想保存为回忆', yourMemories: '你的回忆', memory: '回忆', saveMemory: '保存回忆', removeMemory: '删除回忆', noMemories: '还没有回忆。', forgetMemories: '删除所有回忆', createMyStory: '创建我的故事 →', createGiftStory: '为某人创建故事', myStoriesEyebrow: '你的下一场冒险', myStoriesTitle: '我的故事', myStoriesSubtitle: '开启新的故事，或从上次离开的地方继续。', startNewStory: '开始新故事', yourStories: '你的故事', syncingStories: '正在同步故事…', syncAccountStories: '同步账户故事', loadingStories: '正在加载你的故事…', emptyPersonalStories: '这里还没有个人故事。开始你的第一次冒险，或同步账户故事。', storyCompleted: '故事已完成', inProgress: '进行中', readChapter: '阅读第…章', continueToChapter: '继续至第…章', readSavedScenes: '阅读已保存场景', readStory: '阅读故事', continueStory: '继续故事', visitArchive: '前往档案', archiveEyebrow: '你的收藏', archiveTitle: '档案', archiveSubtitle: '重读已保存的故事，查看你创作的礼物故事。', storiesForMe: '给我的故事', giftsForOthers: '送给他人的礼物故事', privacyAndStorage: '隐私与存储', loadingLibrary: '正在加载此浏览器中的故事库…', emptyLibrary: '这里还没有保存的故事。', noPersonalStories: '此浏览器中没有保存个人故事。', storyDetails: '故事详情', removeFromBrowser: '从此浏览器移除', noGiftStories: '此浏览器中没有保存礼物故事。', createGift: '创建礼物故事', giftEyebrow: '一份故事礼物', giftTitle: '创建并分享故事', giftSubtitle: '创建互动故事并将私人链接发送给群组。选择合作模式，共同体验同一场冒险：所有人都能看到相同进度，并在自己的设备上轮流行动。Tellumia 用户使用个人资料名称；访客可设置显示名称。', giftTagline: '专属谜题，等待发现的惊喜。', personalStoryEyebrow: '为你创作的故事', personalStoryTitle: '为自己创建故事', personalStoryMoodSubtitle: '这是专属于你的故事。选择你想感受的心情，Tellumia 会创建一场由你在游玩中塑造的互动冒险。', personalStoryDetailsSubtitle: '告诉 Tellumia 你需要什么或添加个人信息；在故事中，你可以写下或说出自己的选择。', personalStoryReviewSubtitle: 'Tellumia 开始创作前，请检查你的选择。', chooseMood: '选择心情', makeItYours: '加入你的个性', reviewAndCreate: '检查并创建', createStoryLanguage: '故事语言', interfaceLanguageNote: '此设置更改 Tellumia 界面语言。故事语言需单独选择。'
  },
  'hi-IN': {
    myselfEyebrow: 'निजी बातें · वैकल्पिक', myselfTitle: 'मेरे बारे में', myselfSubtitle: 'Tellumia को अपने बारे में बताएँ। आपकी हाल की पाँच यादें नई कहानियों को आकार देने में मदद करती हैं।', myselfPrivacy: 'केवल इसी ब्राउज़र में सहेजा जाता है। कहानी बनाने की सहमति देने पर ही AI को भेजा जाता है; आप इसे शामिल न करना चुन सकते हैं।', aboutYourself: 'अपने बारे में', aboutPlaceholder: 'लोग, जगहें, भावनाएँ और वे चीज़ें जिन्हें आप पसंद करते हैं…', voiceInputLanguage: 'आवाज़ इनपुट की भाषा', speechPrivacy: 'डिक्टेशन के लिए ऑनलाइन वॉइस सेवा का उपयोग हो सकता है। सहेजने से पहले पाठ जाँचें।', savePersonalTouches: 'निजी बातें सहेजें', exploreTopic: 'किसी विषय को जानें', topicPrompt: 'एक सहज बातचीत का संकेत चुनें और अपना अनुभव लिखें या बोलें।', showTopic: 'मुझे एक विषय दिखाएँ', yourReflection: 'आपकी सोच', reflectionPlaceholder: 'समय लें। वही साझा करें जिसे आप याद रखना चाहते हैं।', saveReflection: 'इस सोच को यादों में सहेजें', yourMemories: 'आपकी यादें', memory: 'याद', saveMemory: 'याद सहेजें', removeMemory: 'याद हटाएँ', noMemories: 'अभी कोई याद नहीं।', forgetMemories: 'सभी यादें मिटाएँ', createMyStory: 'मेरी कहानी बनाएँ →', createGiftStory: 'किसी के लिए कहानी बनाएँ', myStoriesEyebrow: 'आपका अगला रोमांच', myStoriesTitle: 'मेरी कहानियाँ', myStoriesSubtitle: 'कुछ नया शुरू करें या वहीं से आगे बढ़ें जहाँ छोड़ा था।', startNewStory: 'नई कहानी शुरू करें', yourStories: 'आपकी कहानियाँ', syncingStories: 'कहानियाँ सिंक हो रही हैं…', syncAccountStories: 'खाते की कहानियाँ सिंक करें', loadingStories: 'आपकी कहानियाँ लोड हो रही हैं…', emptyPersonalStories: 'अभी कोई निजी कहानी नहीं है। ऊपर से पहला रोमांच शुरू करें या खाते की कहानियाँ सिंक करें।', storyCompleted: 'कहानी पूरी हुई', inProgress: 'जारी है', readChapter: 'अध्याय पढ़ें', continueToChapter: 'अध्याय पर आगे बढ़ें', readSavedScenes: 'सहेजे दृश्य पढ़ें', readStory: 'कहानी पढ़ें', continueStory: 'कहानी जारी रखें', visitArchive: 'संग्रह देखें', archiveEyebrow: 'आपका संग्रह', archiveTitle: 'संग्रह', archiveSubtitle: 'सहेजी कहानियाँ फिर पढ़ें और आपके बनाए उपहार खोजें।', storiesForMe: 'मेरे लिए कहानियाँ', giftsForOthers: 'दूसरों के लिए उपहार कहानियाँ', privacyAndStorage: 'गोपनीयता और संग्रहण', loadingLibrary: 'इस ब्राउज़र की लाइब्रेरी लोड हो रही है…', emptyLibrary: 'यहाँ अभी कोई कहानी सहेजी नहीं गई है।', noPersonalStories: 'इस ब्राउज़र में कोई निजी कहानी सहेजी नहीं गई है।', storyDetails: 'कहानी का विवरण', removeFromBrowser: 'इस ब्राउज़र से हटाएँ', noGiftStories: 'इस ब्राउज़र में कोई उपहार कहानी सहेजी नहीं गई है।', createGift: 'उपहार कहानी बनाएँ', giftEyebrow: 'देने के लिए कहानी', giftTitle: 'कहानी बनाएँ और साझा करें', giftSubtitle: 'इंटरैक्टिव कहानी बनाएँ और अपने समूह को निजी लिंक भेजें। साझा रोमांच के लिए सहयोगी खेल चुनें: सभी को एक ही प्रगति दिखेगी और वे अपने डिवाइस से बारी-बारी खेलेंगे। Tellumia सदस्य अपना प्रोफ़ाइल नाम और मेहमान अपना प्रदर्शन नाम चुनते हैं।', giftTagline: 'एक निजी रहस्य। खोजने लायक सरप्राइज़।', personalStoryEyebrow: 'आपके लिए कहानी', personalStoryTitle: 'अपने लिए कहानी बनाएँ', personalStoryMoodSubtitle: 'यह कहानी सिर्फ़ आपके लिए है। मनचाही भावना चुनें और Tellumia आपके साथ खेलने पर आकार लेने वाला इंटरैक्टिव रोमांच बनाएगा।', personalStoryDetailsSubtitle: 'Tellumia को बताएँ कि आपको क्या चाहिए या निजी बातें जोड़ें; कहानी में आप अपने विकल्प लिखेंगे या बोलेंगे।', personalStoryReviewSubtitle: 'Tellumia की कहानी शुरू करने से पहले अपने विकल्प जाँचें।', chooseMood: 'मनोभाव चुनें', makeItYours: 'अपना बनाएँ', reviewAndCreate: 'जाँचें और बनाएँ', createStoryLanguage: 'कहानी की भाषा', interfaceLanguageNote: 'इससे Tellumia का इंटरफ़ेस बदलता है। कहानी की भाषा अलग से चुनी जाती है।'
  },
  'uk-UA': {
    myselfEyebrow: 'Особисті деталі · Необов’язково', myselfTitle: 'Про мене', myselfSubtitle: 'Розкажіть Tellumia про себе. Останні п’ять спогадів допомагають створювати нові історії.', myselfPrivacy: 'Зберігається лише в цьому браузері. Надсилається ШІ лише за вашою згодою на створення історії; ви можете не додавати ці дані.', aboutYourself: 'Про себе', aboutPlaceholder: 'Люди, місця, почуття, те, що ви любите…', voiceInputLanguage: 'Мова голосового введення', speechPrivacy: 'Для диктування може використовуватися онлайн-сервіс розпізнавання мовлення. Перевірте текст перед збереженням.', savePersonalTouches: 'Зберегти особисті деталі', exploreTopic: 'Дослідити тему', topicPrompt: 'Оберіть делікатну тему для розмови та напишіть або розкажіть про свій досвід.', showTopic: 'Запропонувати тему', yourReflection: 'Ваші роздуми', reflectionPlaceholder: 'Не поспішайте. Діліться лише тим, що хочете запам’ятати.', saveReflection: 'Зберегти ці роздуми як спогад', yourMemories: 'Ваші спогади', memory: 'Спогад', saveMemory: 'Зберегти спогад', removeMemory: 'Видалити спогад', noMemories: 'Спогадів ще немає.', forgetMemories: 'Видалити всі спогади', createMyStory: 'Створити мою історію →', createGiftStory: 'Створити історію для когось', myStoriesEyebrow: 'Ваша наступна пригода', myStoriesTitle: 'Мої історії', myStoriesSubtitle: 'Почніть щось нове або продовжте з місця, де зупинилися.', startNewStory: 'Почати нову історію', yourStories: 'Ваші історії', syncingStories: 'Синхронізація історій…', syncAccountStories: 'Синхронізувати історії облікового запису', loadingStories: 'Завантаження ваших історій…', emptyPersonalStories: 'Особистих історій ще немає. Почніть свою першу пригоду або синхронізуйте історії облікового запису.', storyCompleted: 'Історію завершено', inProgress: 'У процесі', readChapter: 'Прочитати розділ', continueToChapter: 'Перейти до розділу', readSavedScenes: 'Прочитати збережені сцени', readStory: 'Прочитати історію', continueStory: 'Продовжити історію', visitArchive: 'Перейти до архіву', archiveEyebrow: 'Ваша колекція', archiveTitle: 'Архів', archiveSubtitle: 'Перечитайте збережені історії та знайдіть створені подарунки.', storiesForMe: 'Історії для мене', giftsForOthers: 'Історії-подарунки для інших', privacyAndStorage: 'Приватність і зберігання', loadingLibrary: 'Завантаження бібліотеки цього браузера…', emptyLibrary: 'Тут ще немає збережених історій.', noPersonalStories: 'У цьому браузері немає збережених особистих історій.', storyDetails: 'Деталі історії', removeFromBrowser: 'Видалити з цього браузера', noGiftStories: 'У цьому браузері немає збережених історій-подарунків.', createGift: 'Створити історію-подарунок', giftEyebrow: 'Історія для подарунка', giftTitle: 'Створіть і поділіться історією', giftSubtitle: 'Створіть інтерактивну історію та надішліть групі приватне посилання. Оберіть спільну гру для однієї пригоди: усі бачитимуть той самий прогрес і ходитимуть по черзі зі своїх пристроїв. Учасники Tellumia використовують ім’я профілю, а гості обирають ім’я для показу.', giftTagline: 'Особиста загадка. Сюрприз, який варто знайти.', personalStoryEyebrow: 'Історія для вас', personalStoryTitle: 'Створити історію для себе', personalStoryMoodSubtitle: 'Ця історія лише для вас. Оберіть настрій, а Tellumia створить інтерактивну пригоду, на яку ви впливатимете під час гри.', personalStoryDetailsSubtitle: 'Розкажіть Tellumia, що вам потрібно, або додайте особисті деталі; у сюжеті ви зможете писати або говорити свої варіанти.', personalStoryReviewSubtitle: 'Перевірте свій вибір, перш ніж Tellumia почне писати.', chooseMood: 'Оберіть настрій', makeItYours: 'Додайте особистого', reviewAndCreate: 'Перевірити й створити', createStoryLanguage: 'Мова історії', interfaceLanguageNote: 'Це змінює інтерфейс Tellumia. Мову історії потрібно вибрати окремо.'
  },
  'ar-SA': {
    myselfEyebrow: 'لمسات شخصية · اختياري', myselfTitle: 'نبذة عني', myselfSubtitle: 'أخبر Tellumia عن نفسك. تساعد أحدث خمس ذكرياتك في تشكيل القصص الجديدة.', myselfPrivacy: 'تُحفظ في هذا المتصفح فقط. ولا تُرسل إلى الذكاء الاصطناعي إلا بعد موافقتك على إنشاء قصة؛ ويمكنك استبعادها.', aboutYourself: 'عن نفسك', aboutPlaceholder: 'أشخاص وأماكن ومشاعر وأشياء تحبها…', voiceInputLanguage: 'لغة الإدخال الصوتي', speechPrivacy: 'قد يستخدم الإملاء خدمة صوتية عبر الإنترنت. راجع النص قبل الحفظ.', savePersonalTouches: 'حفظ التفاصيل الشخصية', exploreTopic: 'استكشف موضوعًا', topicPrompt: 'اختر سؤالًا لطيفًا للحديث، ثم اكتب تجربتك أو تحدّث عنها.', showTopic: 'اقترح موضوعًا', yourReflection: 'تأملاتك', reflectionPlaceholder: 'خذ وقتك. شارك ما تريد تذكره فقط.', saveReflection: 'حفظ هذا التأمل ضمن الذكريات', yourMemories: 'ذكرياتك', memory: 'ذكرى', saveMemory: 'حفظ الذكرى', removeMemory: 'إزالة الذكرى', noMemories: 'لا توجد ذكريات بعد.', forgetMemories: 'حذف جميع الذكريات', createMyStory: 'أنشئ قصتي ←', createGiftStory: 'أنشئ قصة لشخص ما', myStoriesEyebrow: 'مغامرتك القادمة', myStoriesTitle: 'قصصي', myStoriesSubtitle: 'ابدأ شيئًا جديدًا أو تابع من حيث توقفت.', startNewStory: 'ابدأ قصة جديدة', yourStories: 'قصصك', syncingStories: 'جارٍ مزامنة القصص…', syncAccountStories: 'مزامنة قصص الحساب', loadingStories: 'جارٍ تحميل قصصك…', emptyPersonalStories: 'لا توجد قصص شخصية هنا بعد. ابدأ مغامرتك الأولى أو زامن قصص حسابك.', storyCompleted: 'اكتملت القصة', inProgress: 'قيد التقدم', readChapter: 'اقرأ الفصل', continueToChapter: 'تابع إلى الفصل', readSavedScenes: 'اقرأ المشاهد المحفوظة', readStory: 'اقرأ القصة', continueStory: 'تابع القصة', visitArchive: 'انتقل إلى الأرشيف', archiveEyebrow: 'مجموعتك', archiveTitle: 'الأرشيف', archiveSubtitle: 'أعد قراءة قصصك المحفوظة واعثر على الهدايا التي أنشأتها.', storiesForMe: 'قصص لي', giftsForOthers: 'قصص هدايا للآخرين', privacyAndStorage: 'الخصوصية والتخزين', loadingLibrary: 'جارٍ تحميل مكتبة هذا المتصفح…', emptyLibrary: 'لا توجد قصص محفوظة هنا بعد.', noPersonalStories: 'لا توجد قصص شخصية محفوظة في هذا المتصفح.', storyDetails: 'تفاصيل القصة', removeFromBrowser: 'إزالة من هذا المتصفح', noGiftStories: 'لا توجد قصص هدايا محفوظة في هذا المتصفح.', createGift: 'أنشئ قصة هدية', giftEyebrow: 'قصة لتقديمها هدية', giftTitle: 'أنشئ قصة وشاركها', giftSubtitle: 'أنشئ قصة تفاعلية وأرسل رابطها الخاص إلى مجموعتك. اختر اللعب التعاوني لمغامرة مشتركة: سيرى الجميع التقدم نفسه ويتناوبون الأدوار من أجهزتهم. يستخدم أعضاء Tellumia أسماء ملفاتهم الشخصية، ويختار الضيوف اسمًا للعرض.', giftTagline: 'لغز شخصي ومفاجأة تستحق الاكتشاف.', personalStoryEyebrow: 'قصة لك', personalStoryTitle: 'أنشئ قصة لنفسك', personalStoryMoodSubtitle: 'هذه القصة لك وحدك. اختر الشعور الذي تريده، وستنشئ Tellumia مغامرة تفاعلية تشارك في تشكيلها أثناء اللعب.', personalStoryDetailsSubtitle: 'أخبر Tellumia بما تحتاج إليه أو أضف تفاصيل شخصية؛ وستكتب اختياراتك أو تمليها داخل القصة.', personalStoryReviewSubtitle: 'راجع اختياراتك قبل أن تبدأ Tellumia في الكتابة.', chooseMood: 'اختر الحالة المزاجية', makeItYours: 'أضف لمستك', reviewAndCreate: 'راجع وأنشئ', createStoryLanguage: 'لغة القصة', interfaceLanguageNote: 'يغيّر هذا لغة واجهة Tellumia. اختر لغة القصة بشكل منفصل.'
  }
}

const archiveSyncNotes: Record<StoryLanguageCode, string> = {
  'en-US': 'Account stories sync when you sign in. Older browser-only stories remain on the device where they were created.',
  'it-IT': 'Le storie dell’account si sincronizzano quando accedi. Le storie più vecchie salvate solo nel browser restano sul dispositivo in cui sono state create.',
  'es-ES': 'Las historias de la cuenta se sincronizan al iniciar sesión. Las historias antiguas guardadas solo en el navegador permanecen en el dispositivo donde se crearon.',
  'zh-CN': '登录后会同步账户中的故事。较早的仅保存在浏览器中的故事仍留在创建它们的设备上。',
  'hi-IN': 'साइन इन करने पर खाते की कहानियाँ सिंक होती हैं। केवल ब्राउज़र में सहेजी पुरानी कहानियाँ उसी डिवाइस पर रहती हैं जहाँ वे बनाई गई थीं।',
  'uk-UA': 'Історії облікового запису синхронізуються після входу. Старі історії, збережені лише в браузері, залишаються на пристрої, де їх створили.',
  'ar-SA': 'تتم مزامنة قصص الحساب عند تسجيل الدخول. وتبقى القصص القديمة المحفوظة في المتصفح فقط على الجهاز الذي أُنشئت عليه.'
}

const giftFormCopies = {
  'en-US': {
    stepFor: 'For someone', stepStory: 'The story', stepSurprise: 'The surprise', step: 'Step', whoFor: 'Who is it for?', chooseMoment: 'Choose a moment, then make it personal.', birthday: 'Birthday', anniversary: 'Our memories', surprise: 'A surprise', justBecause: 'Just because', ownIdea: 'My own idea', yourName: 'Your name', recipientName: 'Recipient name', storyLanguage: 'Story language (independent of your Tellumia language)', aboutStoryLanguage: 'About story language', storyLanguageHelp: 'Choose the language for the generated story and recipient controls. It can differ from your Tellumia interface language and from the language you write in.', giftAllowanceNote: 'Shared Story is included in Tellumia Plus and uses the shared allowance of 10 new stories and 120 AI interactions.'
  },
  'it-IT': {
    stepFor: 'Per qualcuno', stepStory: 'La storia', stepSurprise: 'La sorpresa', step: 'Fase', whoFor: 'Per chi è?', chooseMoment: 'Scegli un’occasione e rendila personale.', birthday: 'Compleanno', anniversary: 'I nostri ricordi', surprise: 'Una sorpresa', justBecause: 'Senza un motivo speciale', ownIdea: 'Una mia idea', yourName: 'Il tuo nome', recipientName: 'Nome del destinatario', storyLanguage: 'Lingua della storia (indipendente dalla lingua di Tellumia)', aboutStoryLanguage: 'Informazioni sulla lingua della storia', storyLanguageHelp: 'Scegli la lingua della storia generata e dei controlli per il destinatario. Può essere diversa dalla lingua dell’interfaccia Tellumia e da quella in cui scrivi.', giftAllowanceNote: 'La storia condivisa è inclusa in Tellumia Plus e usa il limite comune di 10 nuove storie e 120 interazioni IA.'
  },
  'es-ES': {
    stepFor: 'Para alguien', stepStory: 'La historia', stepSurprise: 'La sorpresa', step: 'Paso', whoFor: '¿Para quién es?', chooseMoment: 'Elige una ocasión y hazla personal.', birthday: 'Cumpleaños', anniversary: 'Nuestros recuerdos', surprise: 'Una sorpresa', justBecause: 'Porque sí', ownIdea: 'Una idea propia', yourName: 'Tu nombre', recipientName: 'Nombre del destinatario', storyLanguage: 'Idioma de la historia (independiente del idioma de Tellumia)', aboutStoryLanguage: 'Acerca del idioma de la historia', storyLanguageHelp: 'Elige el idioma de la historia generada y de los controles para quien la recibe. Puede ser distinto del idioma de la interfaz de Tellumia y del idioma en que escribes.', giftAllowanceNote: 'Historia compartida está incluida en Tellumia Plus y usa el límite compartido de 10 historias nuevas y 120 interacciones IA.'
  },
  'zh-CN': {
    stepFor: '送给某人', stepStory: '故事内容', stepSurprise: '惊喜设置', step: '步骤', whoFor: '这是送给谁的？', chooseMoment: '选择一个时刻，让它更贴近个人。', birthday: '生日', anniversary: '我们的回忆', surprise: '一份惊喜', justBecause: '没有特别原因', ownIdea: '我自己的想法', yourName: '你的名字', recipientName: '收件人姓名', storyLanguage: '故事语言（独立于 Tellumia 界面语言）', aboutStoryLanguage: '关于故事语言', storyLanguageHelp: '选择生成故事和收件人界面的语言。它可以不同于 Tellumia 界面语言，也可以不同于你写作时使用的语言。', giftAllowanceNote: '共享故事包含在 Tellumia Plus 中，共用每期 10 个新故事和 120 次 AI 互动额度。'
  },
  'hi-IN': {
    stepFor: 'किसी के लिए', stepStory: 'कहानी', stepSurprise: 'सरप्राइज़', step: 'चरण', whoFor: 'यह किसके लिए है?', chooseMoment: 'एक अवसर चुनें और उसे निजी बनाएँ।', birthday: 'जन्मदिन', anniversary: 'हमारी यादें', surprise: 'एक सरप्राइज़', justBecause: 'बस ऐसे ही', ownIdea: 'मेरा अपना विचार', yourName: 'आपका नाम', recipientName: 'प्राप्तकर्ता का नाम', storyLanguage: 'कहानी की भाषा (Tellumia की भाषा से अलग)', aboutStoryLanguage: 'कहानी की भाषा के बारे में', storyLanguageHelp: 'बनाई जाने वाली कहानी और प्राप्तकर्ता नियंत्रणों की भाषा चुनें। यह Tellumia इंटरफ़ेस और आपके लिखने की भाषा से अलग हो सकती है।', giftAllowanceNote: 'Shared Story Tellumia Plus में शामिल है और 10 नई कहानियों तथा 120 AI संवादों की साझा सीमा का उपयोग करती है।'
  },
  'uk-UA': {
    stepFor: 'Для когось', stepStory: 'Історія', stepSurprise: 'Сюрприз', step: 'Крок', whoFor: 'Для кого ця історія?', chooseMoment: 'Оберіть нагоду й додайте особистого.', birthday: 'День народження', anniversary: 'Наші спогади', surprise: 'Сюрприз', justBecause: 'Просто так', ownIdea: 'Моя ідея', yourName: 'Ваше ім’я', recipientName: 'Ім’я отримувача', storyLanguage: 'Мова історії (окремо від мови Tellumia)', aboutStoryLanguage: 'Про мову історії', storyLanguageHelp: 'Оберіть мову згенерованої історії та елементів керування для отримувача. Вона може відрізнятися від мови інтерфейсу Tellumia і мови, якою ви пишете.', giftAllowanceNote: 'Спільна історія входить до Tellumia Plus і використовує спільний ліміт: 10 нових історій і 120 взаємодій ШІ.'
  },
  'ar-SA': {
    stepFor: 'لشخص ما', stepStory: 'القصة', stepSurprise: 'المفاجأة', step: 'الخطوة', whoFor: 'لمن هذه القصة؟', chooseMoment: 'اختر مناسبة وأضف إليها طابعًا شخصيًا.', birthday: 'عيد ميلاد', anniversary: 'ذكرياتنا', surprise: 'مفاجأة', justBecause: 'من دون مناسبة', ownIdea: 'فكرتي الخاصة', yourName: 'اسمك', recipientName: 'اسم المستلم', storyLanguage: 'لغة القصة (مستقلة عن لغة Tellumia)', aboutStoryLanguage: 'حول لغة القصة', storyLanguageHelp: 'اختر لغة القصة التي سيتم إنشاؤها وعناصر التحكم للمستلم. يمكن أن تختلف عن لغة واجهة Tellumia وعن اللغة التي تكتب بها.', giftAllowanceNote: 'القصة المشتركة مشمولة في Tellumia Plus وتستخدم الحد المشترك البالغ 10 قصص جديدة و120 تفاعلًا بالذكاء الاصطناعي.'
  }
} satisfies Record<StoryLanguageCode, Record<string, string>>

export function interfacePageText(key: PageCopyKey, language: StoryLanguageCode): string {
  return copies[language][key]
}

export type GiftFormCopyKey = keyof typeof giftFormCopies['en-US']

export function giftFormText(key: GiftFormCopyKey, language: StoryLanguageCode): string {
  return giftFormCopies[language][key]
}

export function archiveSyncNote(language: StoryLanguageCode): string {
  return archiveSyncNotes[language]
}

export type InterfacePageCopyKey = PageCopyKey

export type CollectionCopy = {
  chapter: (number: number) => string
  following: (title: string) => string
  scene: (number: number) => string
  sceneRange: (current: number, total: number) => string
  completedScenes: (count: number, total?: number) => string
  progressTitle: string
  recipientProgress: string
  loadingProgress: string
  viewProgress: string
  refreshProgress: string
  notStarted: string
  finished: string
  notFinished: string
  storage: string
}

const collectionCopies: Record<StoryLanguageCode, CollectionCopy> = {
  'en-US': {
    chapter: number => `Chapter ${number}`,
    following: title => `Following ${title}`,
    scene: number => `Scene ${number}`,
    sceneRange: (current, total) => `Scene ${current} of ${total}`,
    completedScenes: (count, total) => total === undefined ? `${count} ${count === 1 ? 'scene' : 'scenes'} completed` : `${count} of ${total} scenes completed`,
    progressTitle: 'Story progress', recipientProgress: 'Recipient progress', loadingProgress: 'Loading progress...',
    viewProgress: 'View story progress', refreshProgress: 'Refresh story progress', notStarted: 'Not started',
    finished: 'Finished', notFinished: 'Not finished',
    storage: 'Saved entries include private access links; anyone using this browser can view them. Gift briefs stay saved independently of recipient completion until removed or browser storage is cleared. Server stories do not expire; removing a browser copy does not delete them or disable recipient links. Progress loads only on request, and recipient links work without an account. Share only recipient links; sign in to manage gifts and view progress.'
  },
  'it-IT': {
    chapter: number => `Capitolo ${number}`,
    following: title => `Dopo ${title}`,
    scene: number => `Scena ${number}`,
    sceneRange: (current, total) => `Scena ${current} di ${total}`,
    completedScenes: (count, total) => total === undefined ? `${count} ${count === 1 ? 'scena completata' : 'scene completate'}` : `${count} di ${total} scene completate`,
    progressTitle: 'Progresso della storia', recipientProgress: 'Progresso del destinatario', loadingProgress: 'Caricamento progressi…',
    viewProgress: 'Visualizza i progressi', refreshProgress: 'Aggiorna i progressi', notStarted: 'Non iniziata',
    finished: 'Completata', notFinished: 'Non completata',
    storage: 'Le voci salvate includono link di accesso privati, visibili a chiunque usi questo browser. I dettagli dei regali restano salvati indipendentemente dal completamento dei destinatari finché non li rimuovi o cancelli i dati del browser. Le storie sul server non scadono; rimuovere una copia non le elimina né disattiva i link. I progressi si caricano solo su richiesta e i link dei destinatari funzionano senza account. Condividi solo i link dei destinatari; accedi per gestire i regali e vedere i progressi.'
  },
  'es-ES': {
    chapter: number => `Capítulo ${number}`,
    following: title => `Después de ${title}`,
    scene: number => `Escena ${number}`,
    sceneRange: (current, total) => `Escena ${current} de ${total}`,
    completedScenes: (count, total) => total === undefined ? `${count} ${count === 1 ? 'escena completada' : 'escenas completadas'}` : `${count} de ${total} escenas completadas`,
    progressTitle: 'Progreso de la historia', recipientProgress: 'Progreso del destinatario', loadingProgress: 'Cargando progreso…',
    viewProgress: 'Ver progreso de la historia', refreshProgress: 'Actualizar progreso', notStarted: 'Sin empezar',
    finished: 'Completada', notFinished: 'Sin completar',
    storage: 'Las entradas guardadas incluyen enlaces de acceso privados; cualquiera que use este navegador puede verlos. Los detalles de los regalos se conservan aunque el destinatario complete la historia, hasta que los elimines o borres los datos del navegador. Las historias del servidor no caducan; eliminar una copia local no las borra ni desactiva los enlaces. El progreso solo se carga cuando lo solicitas y los enlaces funcionan sin cuenta. Comparte solo enlaces para destinatarios; inicia sesión para gestionar regalos y ver el progreso.'
  },
  'zh-CN': {
    chapter: number => `第${number}章`,
    following: title => `接续：${title}`,
    scene: number => `第${number}幕`,
    sceneRange: (current, total) => `第${current}/${total}幕`,
    completedScenes: (count, total) => total === undefined ? `已完成 ${count} 幕` : `已完成 ${count}/${total} 幕`,
    progressTitle: '故事进度', recipientProgress: '收件人进度', loadingProgress: '正在加载进度…',
    viewProgress: '查看故事进度', refreshProgress: '刷新故事进度', notStarted: '尚未开始',
    finished: '已完成', notFinished: '未完成',
    storage: '已保存条目含私人访问链接，使用此浏览器的任何人都可能查看。无论收件人是否完成故事，礼物内容都会保留在此，直到你移除或清除浏览器数据。服务器故事不会过期；移除此处副本不会删除故事或停用收件人链接。仅在请求时加载进度，收件人链接无需账户即可使用。仅分享收件人链接；登录后可管理礼物并查看进度。'
  },
  'hi-IN': {
    chapter: number => `अध्याय ${number}`,
    following: title => `${title} के बाद`,
    scene: number => `दृश्य ${number}`,
    sceneRange: (current, total) => `दृश्य ${current} / ${total}`,
    completedScenes: (count, total) => total === undefined ? `${count} दृश्य पूरे` : `${total} में से ${count} दृश्य पूरे`,
    progressTitle: 'कहानी की प्रगति', recipientProgress: 'प्राप्तकर्ता की प्रगति', loadingProgress: 'प्रगति लोड हो रही है…',
    viewProgress: 'कहानी की प्रगति देखें', refreshProgress: 'प्रगति रीफ़्रेश करें', notStarted: 'शुरू नहीं हुई',
    finished: 'पूरी हुई', notFinished: 'पूरी नहीं हुई',
    storage: 'सहेजी प्रविष्टियों में निजी पहुँच लिंक होते हैं; इस ब्राउज़र का उपयोग करने वाला कोई भी व्यक्ति इन्हें देख सकता है। प्राप्तकर्ता के कहानी पूरी करने के बाद भी उपहार का विवरण यहाँ रहता है, जब तक आप इसे हटाएँ या ब्राउज़र डेटा साफ़ करें। सर्वर की कहानियाँ समाप्त नहीं होतीं; ब्राउज़र की प्रति हटाने से कहानी नहीं मिटती और प्राप्तकर्ता लिंक बंद नहीं होते। प्रगति केवल अनुरोध पर लोड होती है और लिंक बिना खाते के काम करते हैं। केवल प्राप्तकर्ता लिंक साझा करें; उपहार प्रबंधित करने और प्रगति देखने के लिए साइन इन करें।'
  },
  'uk-UA': {
    chapter: number => `Розділ ${number}`,
    following: title => `Продовження: ${title}`,
    scene: number => `Сцена ${number}`,
    sceneRange: (current, total) => `Сцена ${current} із ${total}`,
    completedScenes: (count, total) => total === undefined ? `Завершено сцен: ${count}` : `Завершено ${count} із ${total} сцен`,
    progressTitle: 'Прогрес історії', recipientProgress: 'Прогрес отримувача', loadingProgress: 'Завантаження прогресу…',
    viewProgress: 'Переглянути прогрес історії', refreshProgress: 'Оновити прогрес', notStarted: 'Ще не розпочато',
    finished: 'Завершено', notFinished: 'Не завершено',
    storage: 'Збережені записи містять приватні посилання доступу; їх може переглянути кожен, хто користується цим браузером. Дані подарунків залишаються тут незалежно від завершення історії отримувачем, доки ви їх не видалите або не очистите дані браузера. Історії на сервері не мають строку дії; видалення копії не видаляє історію й не вимикає посилання для отримувачів. Прогрес завантажується лише на запит, а посилання працюють без облікового запису. Діліться лише посиланнями для отримувачів; увійдіть, щоб керувати подарунками й переглядати прогрес.'
  },
  'ar-SA': {
    chapter: number => `الفصل ${number}`,
    following: title => `متابعة لـ ${title}`,
    scene: number => `المشهد ${number}`,
    sceneRange: (current, total) => `المشهد ${current} من ${total}`,
    completedScenes: (count, total) => total === undefined ? `المشاهد المكتملة: ${count}` : `اكتمل ${count} من ${total} من المشاهد`,
    progressTitle: 'تقدّم القصة', recipientProgress: 'تقدّم المستلم', loadingProgress: 'جارٍ تحميل التقدّم…',
    viewProgress: 'عرض تقدّم القصة', refreshProgress: 'تحديث التقدّم', notStarted: 'لم تبدأ',
    finished: 'مكتملة', notFinished: 'غير مكتملة',
    storage: 'تتضمن العناصر المحفوظة روابط وصول خاصة يمكن لأي مستخدم لهذا المتصفح رؤيتها. تبقى تفاصيل الهدايا هنا حتى بعد إكمال المستلم للقصة، إلى أن تحذفها أو تمسح بيانات المتصفح. قصص الخادم لا تنتهي صلاحيتها؛ حذف نسخة المتصفح لا يحذف القصة ولا يعطّل روابط المستلمين. لا يُحمّل التقدم إلا عند الطلب، وتعمل الروابط دون حساب. شارك روابط المستلمين فقط؛ سجّل الدخول لإدارة الهدايا وعرض التقدم.'
  }
}

export function collectionCopy(language: StoryLanguageCode): CollectionCopy {
  return collectionCopies[language]
}
