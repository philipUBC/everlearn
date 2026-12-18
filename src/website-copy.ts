import type {Locale} from './config';
import type {WebsiteGroup, WebsiteId} from './data/website-links';

type Guide = {title: string; steps: string[]; source: string; sourceLabel: string};
type WebsiteLesson = {name?: string; description: string; steps: string[]};
type WebsiteCopy = {
  title: string;
  intro: string;
  categoryNav: string;
  categories: Record<WebsiteGroup, string>;
  open: string;
  newTab: string;
  howTo: string;
  backToTop: string;
  shortcut: string;
  shortcutIntro: string;
  devices: Guide[];
  lessons: Record<WebsiteId, WebsiteLesson>;
};

export const websiteCopy: Record<Locale, WebsiteCopy> = {
  'zh-hant': {
    title: '常用網站',
    intro: '這裏集合了課堂上用過的網站。想重溫用法，或找回不小心刪掉的捷徑，都可以回來這裏。',
    categoryNav: '按用途找網站',
    categories: {ai: 'AI 問答', languages: '語言學習與翻譯', outings: '出行與圖書館', communication: '文件與電郵', media: '影片與華人新聞'},
    open: '開啟網站',
    newTab: '網站會在新分頁開啟。看完後，切回知學的分頁即可繼續。',
    howTo: '使用教學',
    backToTop: '返回網站分類',
    shortcut: '加入主畫面',
    shortcutIntro: '想把整個清單放到主畫面，就用瀏覽器開着這個「常用網站」頁面再跟着下面做。想單獨儲存某個網站，就先按「開啟網站」，等網頁載入後再做同樣的步驟。如果手機自動打開了 App，可以長按網站連結，複製連結後貼到瀏覽器的網址列。',
    devices: [
      {
        title: 'iPhone／iPad（Safari）',
        steps: [
          '在 Safari 打開想儲存的頁面。按「分享」（方框上有一支向上的箭嘴）。如果只見到頁面選單，先打開它，再按「分享」。',
          '往下滑，按「加入主畫面」。找不到這個選項時，可滑到最底，按「編輯動作」把它加回來。',
          '需要的話可改名，例如「知學常用網站」。按「加入」，回到主畫面便會看見捷徑圖示。',
        ],
        source: 'https://support.apple.com/zh-hk/guide/iphone/iph42ab2f3a7/ios',
        sourceLabel: 'Apple 官方教學',
      },
      {
        title: 'Android 手機／平板（Chrome）',
        steps: [
          '在 Chrome 打開想儲存的頁面。按網址列旁的三點選單（⋮）。',
          '按「加到主畫面」或「安裝並建立捷徑」，再選「建立捷徑」（如有此選項）。',
          '需要的話可改名。按「新增」或「加入」，並按螢幕提示確認。回到主畫面便會看見捷徑圖示。',
        ],
        source: 'https://support.google.com/chrome/answer/15085120?co=GENIE.Platform%3DAndroid&hl=zh-Hant',
        sourceLabel: 'Google 官方教學',
      },
    ],
    lessons: {
      'duck-ai': {
        description: '用中文向 AI 提問，請它解釋詞語、整理重點或幫忙寫一段短訊。',
        steps: ['在輸入框打字，例如「請用簡單的繁體中文解釋甚麼是 QR Code」。', '按送出箭嘴，等候回答。', '看不明白時，可以再問「可以舉一個例子嗎？」重要資料請向原本的機構核對。'],
      },
      qwen: {
        name: 'Qwen AI（通義千問）',
        description: '用中文和 AI 對話，練習英文或草擬日常訊息。',
        steps: ['打開對話頁面。如畫面要求登入，按提示登入。', '試輸入「請用簡單英文幫我寫一句感謝朋友的短訊，再附上中文意思」，然後按送出。', '看過回覆後，可追問「請把英文寫短一點」。確認內容合適才使用。'],
      },
      duolingo: {
        name: 'Duolingo（多鄰國）',
        description: '用一課幾分鐘的練習學英文或其他語言。',
        steps: ['按「開始使用」（Get started），選擇想學的語言，例如英文。有帳戶可直接登入。', '按畫面提示選擇程度，從第一個適合你的單元開始。', '按喇叭聽發音，依提示選答案或輸入文字。想儲存進度時，可建立帳戶或登入。'],
      },
      mango: {
        description: '透過溫哥華公共圖書館，用圖書證練習外語的日常對話和發音。',
        steps: ['在圖書館的 Mango Languages 頁面按「Access Now」（立即使用）。', '按提示輸入圖書證號碼和密碼。進入後可用訪客模式，或用 Mango 帳戶儲存進度。', '選想學的語言，打開第一課。按播放鍵聽一句，再跟着讀一次。'],
      },
      translate: {
        name: 'Google 翻譯',
        description: '翻譯英文、中文等語言的字句，還可聽發音。',
        steps: ['左邊選原文語言，例如「英文」。右邊選想翻譯成的語言，例如「中文（繁體）」。', '在原文方格輸入或貼上文字，例如「Where is the library?」。', '閱讀譯文。按喇叭圖示可聽發音，按複製圖示可把譯文貼到短訊。'],
      },
      maps: {
        name: 'Google 地圖',
        description: '找地址、查看營業時間，以及規劃步行、駕車或公共交通路線。',
        steps: ['在搜尋框輸入地址或地點名稱，例如「Vancouver Public Library Central」。', '選正確的地點，按「路線」（Directions），輸入出發地點。', '選步行、開車或公共交通圖示，再看路線和預計時間。'],
      },
      skyscanner: {
        description: '比較不同日期、航空公司和售票網站的機票。',
        steps: ['選擇單程或來回，填入出發地、目的地、日期和乘客人數。', '按「搜尋」（Search），比較票價、航班時間和轉機次數。', '選擇航班後會看到售票選項。付款前在售票網站確認總價、行李和退改條款。'],
      },
      vpl: {
        name: '溫哥華公共圖書館（VPL）',
        description: '查書、找分館、看開放時間，亦可用圖書證預約書籍。',
        steps: ['在首頁的搜尋框輸入書名或作者，再按搜尋。', '按書名查看哪些分館有館藏。要預約時，按「Place hold」，再按提示用圖書證登入。', '想找地址或開放時間，可到「Hours & Locations」（開放時間與地點）。'],
      },
      docs: {
        name: 'Google 文件（Google Docs）',
        description: '在網上寫信、記事或整理清單，文件會自動儲存到 Google 雲端硬碟。',
        steps: ['用 Google 帳戶登入。在文件首頁按「空白文件」（Blank document）或加號。', '點一下上方的文件名稱，把它改成容易找的名字，例如「購物清單」。', '在頁面內打字。下次用同一帳戶打開 Google 文件，就可從清單找回。'],
      },
      gmail: {
        description: '收發 Google 電郵，也可以把相片或文件附在電郵內寄出。',
        steps: ['用 Google 帳戶登入。按「收件匣」（Inbox），再按一封電郵閱讀。', '想寄電郵，按「撰寫」（Compose），填入收件人電郵地址和主旨，再寫內容。', '要加相片或文件，可按萬字夾圖示。核對收件人後按「傳送」（Send）。'],
      },
      youtube: {
        description: '搜尋並觀看教學、音樂、新聞和其他影片。',
        steps: ['按放大鏡或搜尋框，輸入想看的內容，例如「粵語 手機教學」。', '按影片標題或圖片開始播放。想慢慢看時，點一下影片再按暫停。', '如果影片有字幕，可按「CC」打開。找不到時，可看看齒輪設定內的字幕選項。'],
      },
      singtao: {
        name: '星島加拿大（Sing Tao Canada）',
        description: '閱讀溫哥華、卑詩省、加拿大與國際的中文新聞。',
        steps: ['開啟後會到星島的溫哥華版。可在選單選「省市」看地區新聞，或選「即時」看最新消息。', '按新聞標題看全文。閱讀時可先看看文章日期。', '看完按瀏覽器的返回鍵，即可回到新聞清單。'],
      },
    },
  },
  'zh-hans': {
    title: '常用网站',
    intro: '这里集合了课堂上用过的网站。想温习操作方法，或找回不小心删掉的快捷方式，都可以回到这里。',
    categoryNav: '按用途找网站',
    categories: {ai: 'AI 问答', languages: '语言学习与翻译', outings: '出行与图书馆', communication: '文档与电子邮件', media: '视频与华人新闻'},
    open: '打开网站',
    newTab: '网站会在新标签页打开。看完后，切回知学的标签页即可继续。',
    howTo: '使用教程',
    backToTop: '返回网站分类',
    shortcut: '添加到主屏幕',
    shortcutIntro: '想把整个清单放到主屏幕，就用浏览器打开这个“常用网站”页面再按下面的步骤操作。想单独保存某个网站，就先按“打开网站”，等网页加载后再操作。如果手机自动打开了应用，可以长按网站链接，复制链接后粘贴到浏览器地址栏。',
    devices: [
      {
        title: 'iPhone／iPad（Safari 浏览器）',
        steps: ['在 Safari 打开要保存的页面。按“共享”（方框上有向上的箭头）。如果只看到页面菜单，先打开它，再按“共享”。', '向下滑，按“添加到主屏幕”。如果找不到，滑到底部，按“编辑操作”把它加回来。', '可以改名，例如“知学常用网站”。按“添加”，回到主屏幕就能看到快捷图标。'],
        source: 'https://support.apple.com/zh-cn/guide/iphone/iph42ab2f3a7/ios',
        sourceLabel: 'Apple 官方教程',
      },
      {
        title: 'Android 手机／平板（Chrome 浏览器）',
        steps: ['在 Chrome 打开要保存的页面。按地址栏旁的三点菜单（⋮）。', '按“添加到主屏幕”或“安装并创建快捷方式”，再选“创建快捷方式”（如果有此选项）。', '需要的话可以改名。按“添加”并根据提示确认。回到主屏幕就能看到快捷图标。'],
        source: 'https://support.google.com/chrome/answer/15085120?co=GENIE.Platform%3DAndroid&hl=zh-Hans',
        sourceLabel: 'Google 官方教程',
      },
    ],
    lessons: {
      'duck-ai': {description: '用中文向 AI 提问，让它解释词语、整理要点或帮忙写短信。', steps: ['在输入框打字，例如“请用简单的中文解释什么是二维码”。', '按发送箭头，等待回答。', '看不懂可以再问“能举个例子吗？”重要信息请向原来的机构核对。']},
      qwen: {name: 'Qwen AI（通义千问）', description: '用中文和 AI 对话，练习英语或起草日常消息。', steps: ['打开对话页面。如果页面要求登录，按提示登录。', '试试输入“请用简单的英语写一句感谢朋友的话，并附上中文意思”，然后发送。', '看完回复，可以再问“请把英语写短一点”。检查内容后再使用。']},
      duolingo: {name: 'Duolingo（多邻国）', description: '用几分钟一课的练习学英语或其他语言。', steps: ['按“开始使用”（Get started），选择想学的语言，例如英语。有账号可以直接登录。', '按提示选择程度，从适合你的第一个单元开始。', '按喇叭听发音，再选择或输入答案。想保存进度，可以注册或登录。']},
      mango: {description: '通过温哥华公共图书馆，用图书证练习外语的日常对话和发音。', steps: ['在图书馆的 Mango Languages 页面按“Access Now”（立即使用）。', '按提示输入图书证号码和密码。进入后可以用访客模式，也可以用 Mango 账号保存进度。', '选择想学的语言，打开第一课。按播放按钮听一句，再跟着读一次。']},
      translate: {name: 'Google 翻译', description: '翻译中文、英语等语言的字句，还可以听发音。', steps: ['选择原文语言，例如英语，再选要翻译成的语言，例如简体中文。', '在原文框中输入或粘贴文字，例如“Where is the library?”。', '阅读译文。点喇叭可以听发音，点复制图标可以把译文粘贴到消息里。']},
      maps: {name: 'Google 地图', description: '找地址、查营业时间和规划步行、驾车或公交路线。', steps: ['输入地址或地点名称，例如“Vancouver Public Library Central”。', '选择正确地点，按“路线”（Directions），输入出发地点。', '选择步行、驾车或公交图标，查看路线和预计时间。']},
      skyscanner: {description: '比较不同日期、航空公司和售票网站的机票。', steps: ['选择单程或往返，填入出发地、目的地、日期和乘客人数。', '按“搜索”（Search），比较票价、时间和转机次数。', '选航班后会看到售票选项。付款前在售票网站确认总价、行李和退改条款。']},
      vpl: {name: '温哥华公共图书馆（VPL）', description: '查书、找分馆、看开放时间，也可以用图书证预约书籍。', steps: ['在首页输入书名或作者，按搜索。', '按书名查看馆藏位置。要预约时，按“Place hold”，按提示用图书证登录。', '要查地址或开放时间，打开“Hours & Locations”（开放时间与地点）。']},
      docs: {name: 'Google 文档（Google Docs）', description: '在线写信、记事或列清单，内容会自动保存到 Google 云端硬盘。', steps: ['用 Google 账号登录。在文档首页按“空白文档”（Blank document）或加号。', '点上方的文档名称，把它改成容易找的名字，例如“购物清单”。', '在页面内输入文字。下次用同一个账号打开 Google 文档，可以从列表找回。']},
      gmail: {description: '收发 Google 电子邮件，也可以把照片或文档作为附件发送。', steps: ['用 Google 账号登录。按“收件箱”（Inbox），再点一封邮件阅读。', '要发邮件，按“撰写”（Compose），填写收件人邮箱、主题和正文。', '要添加附件，点回形针图标。核对收件人后按“发送”（Send）。']},
      youtube: {description: '搜索并观看教程、音乐、新闻和其他视频。', steps: ['按放大镜或搜索框，输入想看的内容，例如“手机拍照教程”。', '点视频标题或图片播放。想慢慢看时，点一下视频再按暂停。', '如果视频有字幕，可以按“CC”打开，也可在齿轮设置里找字幕选项。']},
      singtao: {name: '星岛加拿大（Sing Tao Canada）', description: '阅读温哥华、不列颠哥伦比亚省、加拿大与国际的中文新闻。', steps: ['打开温哥华版。在菜单选“省市”看地区新闻，或选“即时”看最新消息。', '按新闻标题看全文。阅读时可以先看文章日期。', '看完按浏览器返回键，回到新闻列表。']},
    },
  },
  en: {
    title: 'Useful websites',
    intro: 'Find the websites we used in class. Come back to review the steps or replace a shortcut you accidentally deleted.',
    categoryNav: 'Browse by topic',
    categories: {ai: 'AI chat', languages: 'Languages and translation', outings: 'Getting around and library', communication: 'Documents and email', media: 'Video and Chinese news'},
    open: 'Open website',
    newTab: 'Websites open in a new tab. Switch back to the Everlearn tab when you’re done.',
    howTo: 'How to use it',
    backToTop: 'Back to topics',
    shortcut: 'Add to Home Screen',
    shortcutIntro: 'To keep the whole list, leave this page open in your browser and follow the steps below. To save just one website, use “Open website” and follow the same steps once it loads. If a link opens an app, press and hold the link to copy it, then paste it into your browser’s address bar.',
    devices: [
      {
        title: 'iPhone or iPad (Safari)',
        steps: ['Open the page in Safari. Tap Share (a square with an up arrow). If you see a Page Menu instead, open it and tap Share.', 'Scroll down and choose Add to Home Screen. If it’s missing, scroll to the bottom and tap Edit Actions to add it.', 'Rename the shortcut if you like, then tap Add. Look for the icon on your Home Screen.'],
        source: 'https://support.apple.com/guide/iphone/bookmark-a-website-iph42ab2f3a7/ios',
        sourceLabel: 'Apple’s instructions',
      },
      {
        title: 'Android phone or tablet (Chrome)',
        steps: ['Open the page in Chrome. Tap the three dots (⋮) by the address bar.', 'Choose Add to Home screen or Install and create shortcut, then Create shortcut if offered.', 'Rename it if you like, tap Add, and follow any confirmation prompts. Look for the icon on your Home screen.'],
        source: 'https://support.google.com/chrome/answer/15085120?co=GENIE.Platform%3DAndroid&hl=en',
        sourceLabel: 'Google’s instructions',
      },
    ],
    lessons: {
      'duck-ai': {description: 'Ask an AI chatbot questions, get plain-language explanations, or draft a short message.', steps: ['Type a question such as “What is a QR code? Explain it in simple words.”', 'Tap the send arrow and wait for the answer.', 'Ask for an example if you need one. Confirm important details with the original organisation.']},
      qwen: {description: 'Chat with AI to practise English or draft everyday messages.', steps: ['Open the chat. If prompted, follow the sign-in steps.', 'Type “Write a simple thank-you message to a friend and explain it in Chinese.” Press send.', 'Ask “Can you make it shorter?” and check the wording before using it.']},
      duolingo: {description: 'Learn English or another language with short, interactive lessons.', steps: ['Choose Get started and pick a language, or sign in if you have an account.', 'Follow the prompts to choose your level and begin the first suitable lesson.', 'Tap the speaker to listen and select or type an answer. Sign up or sign in to keep your progress.']},
      mango: {description: 'Practise conversations and pronunciation using a Vancouver Public Library card.', steps: ['On the library’s Mango Languages page, choose Access Now.', 'Enter your library card number and password when prompted. Continue as a guest or use a Mango account to save progress.', 'Choose a language and open the first lesson. Play one line and repeat it aloud.']},
      translate: {description: 'Translate words and sentences between languages and listen to their pronunciation.', steps: ['Choose the original language and the language you want, such as English and Chinese (Traditional).', 'Type or paste text into the original-language box. Try “Where is the library?”', 'Read the translation. Use the speaker icon to listen or the copy icon to paste it into a message.']},
      maps: {description: 'Find an address or check directions by foot, car or public transit.', steps: ['Enter an address or place name, such as “Vancouver Public Library Central”.', 'Select the place, choose Directions, and enter your starting point.', 'Pick the walking, driving or transit icon. Check the route and estimated time.']},
      skyscanner: {description: 'Compare flights across dates, airlines and ticket sellers.', steps: ['Choose one-way or return. Enter where you’re leaving from, your destination, your dates and the number of travellers.', 'Select Search and compare the times, prices and stops.', 'Select a flight to see booking options. Check the total price, baggage and change or refund terms with the seller before paying.']},
      vpl: {description: 'Find books, library branches and hours, and place holds with your library card.', steps: ['Search the homepage for a book title or an author.', 'Open a result to check which branches have it. To reserve it, select Place hold and sign in with your library card.', 'Choose Hours & Locations to find a branch address or opening hours.']},
      docs: {description: 'Write letters, notes and lists online with automatic saving to Google Drive.', steps: ['Sign in to Google. Choose Blank document or the plus sign to start a document.', 'Select the title at the top and give it a name, such as “Shopping list”.', 'Type in the page. To find it again, return to Google Docs with the same account.']},
      gmail: {description: 'Read and send Google email, and attach photos or documents.', steps: ['Sign in to Google. Open the Inbox and select a message to read.', 'To send one, choose Compose and enter the recipient’s email address, a subject and your message.', 'Use the paperclip to attach a file if needed. Check the email address, then select Send.']},
      youtube: {description: 'Find tutorials, music, news and other videos.', steps: ['Select the search box or magnifying glass. Try searching for “phone camera tutorial”.', 'Select a video to play it. Tap the video to reveal the pause button.', 'If captions are available, choose CC or look for captions in the settings menu.']},
      singtao: {description: 'Read Chinese-language news about Vancouver, British Columbia, Canada and the world.', steps: ['Open the Vancouver edition. Choose “省市” for regional news or “即時” for the latest stories.', 'Select a headline and check the date of the article.', 'Use the browser’s Back button to return to the list.']},
    },
  },
  fr: {
    title: 'Sites utiles',
    intro: 'Retrouvez les sites utilisés en classe. Revenez à cette page pour revoir les étapes ou recréer un raccourci supprimé par erreur.',
    categoryNav: 'Parcourir par thème',
    categories: {ai: 'Discuter avec une IA', languages: 'Langues et traduction', outings: 'Déplacements et bibliothèque', communication: 'Documents et courriel', media: 'Vidéos et actualités en chinois'},
    open: 'Ouvrir le site',
    newTab: 'Les sites s’ouvrent dans un nouvel onglet. Revenez à l’onglet Everlearn quand vous avez terminé.',
    howTo: 'Mode d’emploi',
    backToTop: 'Retour aux thèmes',
    shortcut: 'Ajouter à l’écran d’accueil',
    shortcutIntro: 'Pour garder toute la liste, laissez cette page ouverte dans le navigateur et suivez les étapes ci-dessous. Pour garder un seul site, ouvrez-le d’abord. Si un lien lance une application, maintenez le doigt sur le lien pour le copier, puis collez-le dans la barre d’adresse du navigateur.',
    devices: [
      {
        title: 'iPhone ou iPad (Safari)',
        steps: ['Ouvrez la page dans Safari. Touchez Partager (le carré avec une flèche vers le haut). Si vous voyez le menu de la page, ouvrez-le et touchez Partager.', 'Faites défiler les choix et touchez Sur l’écran d’accueil. Si cette option manque, retrouvez-la dans Modifier les actions.', 'Renommez le raccourci si vous le souhaitez, puis touchez Ajouter. Cherchez l’icône sur l’écran d’accueil.'],
        source: 'https://support.apple.com/fr-ca/guide/iphone/iph42ab2f3a7/ios',
        sourceLabel: 'Guide officiel d’Apple',
      },
      {
        title: 'Téléphone ou tablette Android (Chrome)',
        steps: ['Ouvrez la page dans Chrome. Touchez les trois points (⋮) près de la barre d’adresse.', 'Choisissez Ajouter à l’écran d’accueil ou Installer et créer un raccourci, puis Créer un raccourci si cette option s’affiche.', 'Renommez le raccourci si vous le souhaitez. Touchez Ajouter et confirmez si nécessaire. Retrouvez l’icône sur l’écran d’accueil.'],
        source: 'https://support.google.com/chrome/answer/15085120?co=GENIE.Platform%3DAndroid&hl=fr',
        sourceLabel: 'Guide officiel de Google',
      },
    ],
    lessons: {
      'duck-ai': {description: 'Posez des questions à une IA ou demandez-lui de rédiger un petit message.', steps: ['Écrivez une question, par exemple « À quoi sert un code QR ? Explique en mots simples. »', 'Touchez la flèche d’envoi et attendez la réponse.', 'Demandez un exemple au besoin. Vérifiez les informations importantes auprès de l’organisme concerné.']},
      qwen: {description: 'Discutez avec une IA pour pratiquer l’anglais ou rédiger des messages.', steps: ['Ouvrez le clavardage et connectez-vous si on vous le demande.', 'Écrivez « Rédige un bref remerciement en anglais et donne sa traduction. » Envoyez le message.', 'Demandez une version plus courte au besoin. Relisez le texte avant de l’utiliser.']},
      duolingo: {description: 'Apprenez l’anglais ou une autre langue avec de courtes leçons interactives.', steps: ['Choisissez de commencer, puis sélectionnez une langue. Connectez-vous si vous avez déjà un compte.', 'Suivez les indications pour choisir un niveau et commencer une leçon.', 'Touchez le haut-parleur pour écouter et choisissez ou saisissez une réponse. Connectez-vous pour garder vos progrès.']},
      mango: {description: 'Entraînez-vous à parler une langue avec votre carte de la bibliothèque de Vancouver.', steps: ['Sur la page Mango Languages de la bibliothèque, choisissez Access Now.', 'Saisissez votre numéro de carte et votre mot de passe. Continuez comme invité ou utilisez un compte Mango pour garder vos progrès.', 'Choisissez une langue et ouvrez la première leçon. Écoutez une phrase et répétez-la à voix haute.']},
      translate: {name: 'Google Traduction', description: 'Traduisez des phrases et écoutez leur prononciation.', steps: ['Choisissez la langue du texte et celle de la traduction.', 'Saisissez ou collez une phrase comme « Where is the library? ».', 'Lisez la traduction. Utilisez le haut-parleur pour écouter ou l’icône de copie pour coller le texte ailleurs.']},
      maps: {description: 'Trouvez une adresse et préparez un trajet à pied, en voiture ou en transport en commun.', steps: ['Cherchez une adresse ou un lieu, par exemple « Vancouver Public Library Central ».', 'Sélectionnez le lieu, choisissez Itinéraire et indiquez votre point de départ.', 'Choisissez un mode de déplacement et consultez le trajet et la durée estimée.']},
      skyscanner: {description: 'Comparez des vols selon les dates, les compagnies et les vendeurs.', steps: ['Choisissez un aller simple ou un aller-retour. Indiquez le départ, la destination, les dates et le nombre de voyageurs.', 'Lancez la recherche et comparez les prix, les horaires et les escales.', 'Choisissez un vol pour voir les options. Avant de payer, vérifiez le prix total, les bagages et les conditions de modification auprès du vendeur.']},
      vpl: {description: 'Trouvez un livre, une succursale ou ses heures d’ouverture et réservez avec votre carte.', steps: ['Sur la page d’accueil, cherchez un titre ou un auteur.', 'Ouvrez un résultat pour voir où il est disponible. Pour réserver, choisissez Place hold et connectez-vous avec votre carte.', 'Ouvrez Hours & Locations pour voir les adresses et les heures d’ouverture.']},
      docs: {description: 'Rédigez des lettres, des notes ou des listes enregistrées automatiquement dans Google Drive.', steps: ['Connectez-vous à Google. Choisissez un document vierge ou le signe plus.', 'Touchez le titre et donnez-lui un nom, par exemple « Liste d’épicerie ».', 'Saisissez votre texte. Retrouvez le document dans Google Docs avec le même compte.']},
      gmail: {description: 'Lisez et envoyez des courriels avec des photos ou des documents en pièce jointe.', steps: ['Connectez-vous à Google. Dans la boîte de réception, sélectionnez un message pour le lire.', 'Pour écrire, choisissez Nouveau message, puis indiquez le destinataire, l’objet et votre message.', 'Utilisez le trombone pour ajouter un fichier au besoin. Vérifiez l’adresse, puis envoyez le message.']},
      youtube: {description: 'Trouvez des tutoriels, de la musique, des nouvelles et d’autres vidéos.', steps: ['Utilisez la recherche pour saisir un sujet, par exemple « prendre une photo avec un téléphone ».', 'Touchez le titre ou l’image d’une vidéo pour la lancer. Touchez la vidéo pour afficher le bouton pause.', 'Si des sous-titres sont offerts, activez-les avec CC ou dans les paramètres de la vidéo.']},
      singtao: {description: 'Lisez en chinois les actualités de Vancouver, de la Colombie-Britannique, du Canada et du monde.', steps: ['Ouvrez l’édition de Vancouver. Choisissez « 省市 » pour les nouvelles régionales ou « 即時 » pour les dernières nouvelles.', 'Sélectionnez un titre pour lire l’article. Vérifiez la date de publication.', 'Revenez à la liste avec le bouton Retour du navigateur.']},
    },
  },
};
