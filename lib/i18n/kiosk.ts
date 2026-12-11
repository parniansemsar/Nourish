// Kiosk translations. Fixed, hand-written sentences: free, offline, no AI service.
//
// IMPORTANT: Spanish, French, Arabic, Somali and Hmong text was drafted for this class project
// and should be reviewed by native speakers (e.g. Nourish staff or community
// members) before real neighbors rely on it. Food names come from the
// database and stay in English.

export type Lang = "en" | "es" | "fr" | "ar" | "so" | "hmn";

/** Languages written right to left. */
export const RTL_LANGS: Lang[] = ["ar"];

/** Locale used for dates (Western digits everywhere, so numbers read the same). */
export const LOCALES: Record<Lang, string> = {
  en: "en-US",
  es: "es-US",
  fr: "fr-FR",
  ar: "ar-u-nu-latn",
  so: "en-US",
  hmn: "en-US",
};

export const LANGUAGES: { code: Lang; label: string }[] = [
  { code: "en", label: "English" },
  { code: "es", label: "Español" },
  { code: "fr", label: "Français" },
  { code: "ar", label: "العربية" },
  // Somali and Hmong are drafted below but hidden until a native speaker reviews them:
  // { code: "so", label: "Soomaali" },
  // { code: "hmn", label: "Hmoob" },
];

export type Messages = {
  tagline: string;
  welcomeTitle: string;
  welcomeIntro: string;
  foodTitle: string;
  foodText: string;
  volTitle: string;
  volText: string;
  back: string;
  checkInTitle: string;
  checkInPrompt: string;
  continue: string;
  oneMoment: string;
  clear: string;
  firstTime: string;
  signUp: string;
  newTitle: string;
  newText: string;
  isThisYou: string;
  noGoBack: string;
  yesCheckIn: string;
  checkingIn: string;
  welcomeName: (name: string) => string;
  welcomeBackName: (name: string) => string;
  checkedIn: string;
  foodsYouMightLike: string;
  hiName: (name: string) => string;
  expiredTitle: (name: string) => string;
  expiredText: string;
  renewButton: string;
  visitedText: string;
  needsHelpText: string;
  notFoundTitle: string;
  notFoundText: string;
  helpTitle: string;
  seeVolunteer: string;
  errorText: string;
  sorry: string;
  enterAllDigits: string;
  done: string;
  volSignInTitle: string;
  volPrompt: string;
  next: string;
  howManyHours: string;
  signIn: string;
  saving: string;
  volThanks: (name: string, hours: number) => string;
  signedIn: string;
  almostThere: string;
  volAlready: string;
  volNotFound: string;
  volError: string;
};

const en: Messages = {
  tagline: "Fighting Hunger. Feeding Hope.",
  welcomeTitle: "Welcome to Nourish",
  welcomeIntro: "Because when people are nourished, communities thrive. Tap below to get started.",
  foodTitle: "I’m here for food",
  foodText: "Check in with your phone number.",
  volTitle: "I’m volunteering",
  volText: "Sign in and log your hours.",
  back: "Back",
  checkInTitle: "Check in",
  checkInPrompt: "Enter the phone number your household signed up with.",
  continue: "Continue",
  oneMoment: "One moment…",
  clear: "Clear",
  firstTime: "First time at Nourish?",
  signUp: "Sign up now",
  newTitle: "Welcome! We’re glad you’re here.",
  newText: "A volunteer at the front desk will help you sign up. It only takes a few minutes.",
  isThisYou: "Is this you?",
  noGoBack: "No, go back",
  yesCheckIn: "Yes, check in",
  checkingIn: "Checking in…",
  welcomeName: (n) => `Welcome, ${n}`,
  welcomeBackName: (n) => `Welcome back, ${n}`,
  checkedIn: "You’re checked in. Please head inside.",
  foodsYouMightLike: "Foods you might like today",
  hiName: (n) => `Hi, ${n}`,
  expiredTitle: (n) => `Dear ${n}`,
  expiredText: "Your yearly sign-up has expired. Please renew it with your information, or see a volunteer at the front desk for help.",
  renewButton: "Renew my sign-up",
  visitedText:
    "You’ve already visited this week. Households can visit once a week. If you need something, please see a volunteer.",
  needsHelpText: "Please see a volunteer at the front desk before shopping today. They’ll take care of you.",
  notFoundTitle: "We couldn’t find that number",
  notFoundText:
    "Please check the number or see a volunteer at the front desk. If this is your first visit, they’ll help you sign up.",
  helpTitle: "Let’s get you some help",
  seeVolunteer: "Please see a volunteer at the front desk.",
  errorText: "Something went wrong. Please see a volunteer.",
  sorry: "Sorry",
  enterAllDigits: "Please enter all 10 digits.",
  done: "Done",
  volSignInTitle: "Volunteer sign-in",
  volPrompt: "Thank you for being here! Enter your phone number.",
  next: "Next",
  howManyHours: "How many hours are you volunteering today?",
  signIn: "Sign in",
  saving: "Saving…",
  volThanks: (n, h) => `Thanks, ${n}! ${h} ${h === 1 ? "hour" : "hours"} logged for today.`,
  signedIn: "You’re signed in!",
  almostThere: "Almost there",
  volAlready: "Your hours for today are already logged. See a staff member to change them.",
  volNotFound: "We couldn’t find that number. Please see a staff member.",
  volError: "Something went wrong. Please see a staff member.",
};

const es: Messages = {
  tagline: "Luchando contra el hambre. Alimentando la esperanza.",
  welcomeTitle: "Bienvenidos a Nourish",
  welcomeIntro: "Porque cuando las personas están bien alimentadas, las comunidades prosperan. Toque abajo para comenzar.",
  foodTitle: "Vengo por comida",
  foodText: "Regístrese con su número de teléfono.",
  volTitle: "Soy voluntario/a",
  volText: "Regístrese y anote sus horas.",
  back: "Atrás",
  checkInTitle: "Registro",
  checkInPrompt: "Ingrese el número de teléfono con el que se inscribió su hogar.",
  continue: "Continuar",
  oneMoment: "Un momento…",
  clear: "Borrar",
  firstTime: "¿Es su primera vez en Nourish?",
  signUp: "Inscribirme ahora",
  newTitle: "¡Bienvenido/a! Nos alegra que esté aquí.",
  newText: "Un voluntario en la recepción le ayudará a inscribirse. Solo toma unos minutos.",
  isThisYou: "¿Es usted?",
  noGoBack: "No, regresar",
  yesCheckIn: "Sí, registrarme",
  checkingIn: "Registrando…",
  welcomeName: (n) => `Bienvenido/a, ${n}`,
  welcomeBackName: (n) => `Bienvenido/a de nuevo, ${n}`,
  checkedIn: "Ya está registrado/a. Por favor, pase adelante.",
  foodsYouMightLike: "Alimentos que podrían gustarle hoy",
  hiName: (n) => `Hola, ${n}`,
  expiredTitle: (n) => `Estimado/a ${n}`,
  expiredText: "Su inscripción anual ha vencido. Por favor, renuévela con sus datos o hable con un voluntario en la recepción para recibir ayuda.",
  renewButton: "Renovar mi inscripción",
  visitedText:
    "Ya nos visitó esta semana. Cada hogar puede venir una vez por semana. Si necesita algo, hable con un voluntario.",
  needsHelpText: "Antes de escoger sus alimentos hoy, por favor hable con un voluntario en la recepción. Le ayudarán.",
  notFoundTitle: "No encontramos ese número",
  notFoundText:
    "Revise el número o hable con un voluntario en la recepción. Si es su primera visita, le ayudarán a inscribirse.",
  helpTitle: "Le ayudaremos",
  seeVolunteer: "Por favor, hable con un voluntario en la recepción.",
  errorText: "Algo salió mal. Por favor, hable con un voluntario.",
  sorry: "Lo sentimos",
  enterAllDigits: "Ingrese los 10 dígitos.",
  done: "Listo",
  volSignInTitle: "Registro de voluntarios",
  volPrompt: "¡Gracias por estar aquí! Ingrese su número de teléfono.",
  next: "Siguiente",
  howManyHours: "¿Cuántas horas trabajará como voluntario/a hoy?",
  signIn: "Registrarme",
  saving: "Guardando…",
  volThanks: (n, h) => `¡Gracias, ${n}! Se registraron ${h} ${h === 1 ? "hora" : "horas"} de hoy.`,
  signedIn: "¡Ya está registrado/a!",
  almostThere: "Casi listo",
  volAlready: "Sus horas de hoy ya están registradas. Hable con un miembro del personal para cambiarlas.",
  volNotFound: "No encontramos ese número. Por favor, hable con un miembro del personal.",
  volError: "Algo salió mal. Por favor, hable con un miembro del personal.",
};

const so: Messages = {
  tagline: "La dagaallanka gaajada. Quudinta rajada.",
  welcomeTitle: "Ku soo dhawoow Nourish",
  welcomeIntro: "Marka dadku si fiican wax u cunaan, bulshooyinku way horumaraan. Hoos riix si aad u bilowdo.",
  foodTitle: "Waxaan u imid cunto",
  foodText: "Ku diiwaangeli lambarkaaga taleefanka.",
  volTitle: "Waxaan ahay tabarruce",
  volText: "Soo gal oo qor saacadahaaga.",
  back: "Dib u noqo",
  checkInTitle: "Is-diiwaangelin",
  checkInPrompt: "Geli lambarka taleefanka ee qoyskaagu isku diiwaangeliyay.",
  continue: "Sii wad",
  oneMoment: "Daqiiqad…",
  clear: "Tirtir",
  firstTime: "Ma markii ugu horreysay ayaad timid Nourish?",
  signUp: "Sign up now",
  newTitle: "Ku soo dhawoow! Waan ku faraxsannahay inaad timid.",
  newText: "Tabarruce joogo miiska hore ayaa kaa caawin doona is-diiwaangelinta. Waxay qaadanaysaa dhowr daqiiqo oo keliya.",
  isThisYou: "Ma adigaa?",
  noGoBack: "Maya, dib u noqo",
  yesCheckIn: "Haa, i diiwaangeli",
  checkingIn: "Waa la diiwaangelinayaa…",
  welcomeName: (n) => `Ku soo dhawoow, ${n}`,
  welcomeBackName: (n) => `Ku soo dhawoow mar kale, ${n}`,
  checkedIn: "Waa lagu diiwaangeliyay. Fadlan gudaha u gal.",
  foodsYouMightLike: "Cuntooyin laga yaabo inaad maanta jeceshahay",
  hiName: (n) => `Salaan, ${n}`,
  expiredTitle: (n) => `Dear ${n}`,
  expiredText: "Your yearly sign-up has expired. Please renew it with your information, or see a volunteer at the front desk for help.",
  renewButton: "Renew my sign-up",
  visitedText:
    "Toddobaadkan mar hore ayaad timid. Qoys kastaa wuxuu iman karaa hal mar toddobaadkii. Haddii aad wax u baahan tahay, fadlan la hadal tabarruce.",
  needsHelpText: "Fadlan la hadal tabarruce joogo miiska hore ka hor intaadan cunto qaadan maanta. Way ku caawin doonaan.",
  notFoundTitle: "Lambarkaas lama helin",
  notFoundText:
    "Fadlan hubi lambarka ama la hadal tabarruce joogo miiska hore. Haddii ay tahay booqashadaadii ugu horreysay, way kaa caawin doonaan is-diiwaangelinta.",
  helpTitle: "Aan ku caawinno",
  seeVolunteer: "Fadlan la hadal tabarruce joogo miiska hore.",
  errorText: "Wax baa khaldamay. Fadlan la hadal tabarruce.",
  sorry: "Waan ka xumahay",
  enterAllDigits: "Fadlan geli dhammaan 10-ka lambar.",
  done: "Dhammee",
  volSignInTitle: "Diiwaangelinta tabarrucayaasha",
  volPrompt: "Waad ku mahadsan tahay joogitaankaaga! Geli lambarka taleefankaaga.",
  next: "Xiga",
  howManyHours: "Immisa saacadood ayaad maanta tabarrucaysaa?",
  signIn: "Soo gal",
  saving: "Waa la kaydinayaa…",
  volThanks: (n, h) => `Mahadsanid, ${n}! ${h} saacadood ayaa maanta laguu qoray.`,
  signedIn: "Waad soo gashay!",
  almostThere: "Waad ku dhowdahay",
  volAlready: "Saacadahaaga maanta horay ayaa loo qoray. La hadal shaqaale haddii aad rabto inaad beddesho.",
  volNotFound: "Lambarkaas lama helin. Fadlan la hadal shaqaale.",
  volError: "Wax baa khaldamay. Fadlan la hadal shaqaale.",
};

const hmn: Messages = {
  tagline: "Tawm tsam kev tshaib plab. Pub kev cia siab.",
  welcomeTitle: "Zoo siab txais tos koj tuaj Nourish",
  welcomeIntro: "Thaum tib neeg tau noj tau haus txaus, zej zog thiaj vam meej. Nias hauv qab no kom pib.",
  foodTitle: "Kuv tuaj txais zaub mov",
  foodText: "Sau npe nrog koj tus xov tooj.",
  volTitle: "Kuv tuaj pab dawb",
  volText: "Sau npe thiab sau koj cov sij hawm.",
  back: "Rov qab",
  checkInTitle: "Sau npe tuaj txog",
  checkInPrompt: "Ntaus tus xov tooj uas koj tsev neeg siv thaum sau npe.",
  continue: "Mus ntxiv",
  oneMoment: "Tos ib pliag…",
  clear: "Lwv tawm",
  firstTime: "Koj tuaj Nourish thawj zaug puas?",
  signUp: "Sign up now",
  newTitle: "Zoo siab txais tos! Peb zoo siab uas koj tuaj.",
  newText: "Ib tug neeg pab dawb ntawm lub rooj pem hauv ntej yuav pab koj sau npe. Tsuas siv ob peb feeb xwb.",
  isThisYou: "Puas yog koj?",
  noGoBack: "Tsis yog, rov qab",
  yesCheckIn: "Yog, sau npe rau kuv",
  checkingIn: "Tab tom sau npe…",
  welcomeName: (n) => `Zoo siab txais tos, ${n}`,
  welcomeBackName: (n) => `Zoo siab txais tos koj rov qab los, ${n}`,
  checkedIn: "Koj sau npe tiav lawm. Thov mus rau sab hauv.",
  foodsYouMightLike: "Cov zaub mov tej zaum koj yuav nyiam hnub no",
  hiName: (n) => `Nyob zoo, ${n}`,
  expiredTitle: (n) => `Dear ${n}`,
  expiredText: "Your yearly sign-up has expired. Please renew it with your information, or see a volunteer at the front desk for help.",
  renewButton: "Renew my sign-up",
  visitedText:
    "Lub lim tiam no koj twb tuaj lawm. Txhua tsev neeg tuaj tau ib zaug ib lub lim tiam. Yog koj xav tau dab tsi, thov mus nrog ib tug neeg pab dawb tham.",
  needsHelpText:
    "Thov mus nrog ib tug neeg pab dawb ntawm lub rooj pem hauv ntej tham ua ntej koj xaiv zaub mov hnub no. Lawv yuav pab koj.",
  notFoundTitle: "Peb nrhiav tsis tau tus xov tooj ntawd",
  notFoundText:
    "Thov kuaj tus xov tooj dua los yog mus nrog ib tug neeg pab dawb ntawm lub rooj pem hauv ntej tham. Yog koj tuaj thawj zaug, lawv yuav pab koj sau npe.",
  helpTitle: "Cia peb pab koj",
  seeVolunteer: "Thov mus nrog ib tug neeg pab dawb ntawm lub rooj pem hauv ntej tham.",
  errorText: "Muaj teeb meem tshwm sim. Thov mus nrog ib tug neeg pab dawb tham.",
  sorry: "Thov txim",
  enterAllDigits: "Thov ntaus tag nrho 10 tus lej.",
  done: "Tiav lawm",
  volSignInTitle: "Sau npe neeg pab dawb",
  volPrompt: "Ua tsaug uas koj tuaj! Ntaus koj tus xov tooj.",
  next: "Tom ntej",
  howManyHours: "Hnub no koj yuav pab dawb pes tsawg teev?",
  signIn: "Sau npe",
  saving: "Tab tom khaws…",
  volThanks: (n, h) => `Ua tsaug, ${n}! Tau sau ${h} teev rau hnub no.`,
  signedIn: "Koj sau npe tiav lawm!",
  almostThere: "Yuav luag tiav lawm",
  volAlready: "Koj cov sij hawm hnub no twb sau lawm. Yog xav hloov, thov mus nrog ib tug neeg ua haujlwm tham.",
  volNotFound: "Peb nrhiav tsis tau tus xov tooj ntawd. Thov mus nrog ib tug neeg ua haujlwm tham.",
  volError: "Muaj teeb meem tshwm sim. Thov mus nrog ib tug neeg ua haujlwm tham.",
};


const fr: Messages = {
  tagline: "Combattre la faim. Nourrir l’espoir.",
  welcomeTitle: "Bienvenue chez Nourish",
  welcomeIntro: "Parce que lorsque les gens sont bien nourris, les communautés s’épanouissent. Touchez ci-dessous pour commencer.",
  foodTitle: "Je viens chercher de la nourriture",
  foodText: "Enregistrez-vous avec votre numéro de téléphone.",
  volTitle: "Je suis bénévole",
  volText: "Enregistrez-vous et notez vos heures.",
  back: "Retour",
  checkInTitle: "Enregistrement",
  checkInPrompt: "Entrez le numéro de téléphone utilisé lors de l’inscription de votre foyer.",
  continue: "Continuer",
  oneMoment: "Un instant…",
  clear: "Effacer",
  firstTime: "Première visite chez Nourish ?",
  signUp: "Inscrivez-vous maintenant",
  newTitle: "Bienvenue ! Nous sommes heureux de vous accueillir.",
  newText: "Un bénévole à l’accueil vous aidera à vous inscrire. Cela ne prend que quelques minutes.",
  isThisYou: "Est-ce bien vous ?",
  noGoBack: "Non, revenir",
  yesCheckIn: "Oui, m’enregistrer",
  checkingIn: "Enregistrement…",
  welcomeName: (n) => `Bienvenue, ${n}`,
  welcomeBackName: (n) => `Bon retour, ${n}`,
  checkedIn: "Vous êtes enregistré(e). Veuillez entrer.",
  foodsYouMightLike: "Des aliments qui pourraient vous plaire aujourd’hui",
  hiName: (n) => `Bonjour, ${n}`,
  expiredTitle: (n) => `Cher/Chère ${n}`,
  expiredText: "Votre inscription annuelle a expiré. Veuillez la renouveler avec vos informations, ou adressez-vous à un bénévole à l’accueil pour obtenir de l’aide.",
  renewButton: "Renouveler mon inscription",
  visitedText:
    "Vous êtes déjà venu(e) cette semaine. Chaque foyer peut venir une fois par semaine. Si vous avez besoin de quelque chose, adressez-vous à un bénévole.",
  needsHelpText: "Avant de choisir vos aliments aujourd’hui, veuillez voir un bénévole à l’accueil. Il s’occupera de vous.",
  notFoundTitle: "Nous n’avons pas trouvé ce numéro",
  notFoundText:
    "Vérifiez le numéro ou adressez-vous à un bénévole à l’accueil. Si c’est votre première visite, il vous aidera à vous inscrire.",
  helpTitle: "Nous allons vous aider",
  seeVolunteer: "Veuillez voir un bénévole à l’accueil.",
  errorText: "Une erreur s’est produite. Veuillez voir un bénévole.",
  sorry: "Désolé",
  enterAllDigits: "Veuillez entrer les 10 chiffres.",
  done: "Terminé",
  volSignInTitle: "Accueil des bénévoles",
  volPrompt: "Merci d’être là ! Entrez votre numéro de téléphone.",
  next: "Suivant",
  howManyHours: "Combien d’heures faites-vous du bénévolat aujourd’hui ?",
  signIn: "M’enregistrer",
  saving: "Enregistrement…",
  volThanks: (n, h) => `Merci, ${n} ! ${h.toLocaleString("fr-FR")} ${h < 2 ? "heure enregistrée" : "heures enregistrées"} pour aujourd’hui.`,
  signedIn: "Vous êtes enregistré(e) !",
  almostThere: "Presque terminé",
  volAlready: "Vos heures d’aujourd’hui sont déjà enregistrées. Adressez-vous à un membre du personnel pour les modifier.",
  volNotFound: "Nous n’avons pas trouvé ce numéro. Veuillez voir un membre du personnel.",
  volError: "Une erreur s’est produite. Veuillez voir un membre du personnel.",
};

const ar: Messages = {
  tagline: "نحارب الجوع. نغذّي الأمل.",
  welcomeTitle: "أهلاً بكم في Nourish",
  welcomeIntro: "لأنه عندما يتغذّى الناس جيداً، تزدهر المجتمعات. اضغط أدناه للبدء.",
  foodTitle: "جئت للحصول على الطعام",
  foodText: "سجّل حضورك برقم هاتفك.",
  volTitle: "أنا متطوّع",
  volText: "سجّل دخولك وساعات عملك.",
  back: "رجوع",
  checkInTitle: "تسجيل الحضور",
  checkInPrompt: "أدخل رقم الهاتف الذي سجّلت به أسرتك.",
  continue: "متابعة",
  oneMoment: "لحظة من فضلك…",
  clear: "مسح",
  firstTime: "أول زيارة لك إلى Nourish؟",
  signUp: "سجّل الآن",
  newTitle: "أهلاً بك! يسعدنا وجودك هنا.",
  newText: "سيساعدك متطوّع في مكتب الاستقبال على التسجيل. لا يستغرق ذلك سوى بضع دقائق.",
  isThisYou: "هل هذا أنت؟",
  noGoBack: "لا، رجوع",
  yesCheckIn: "نعم، سجّل حضوري",
  checkingIn: "جارٍ التسجيل…",
  welcomeName: (n) => `أهلاً بك، \u2068${n}\u2069`,
  welcomeBackName: (n) => `أهلاً بعودتك، \u2068${n}\u2069`,
  checkedIn: "تم تسجيل حضورك. تفضّل بالدخول.",
  foodsYouMightLike: "أطعمة قد تعجبك اليوم",
  hiName: (n) => `مرحباً، \u2068${n}\u2069`,
  expiredTitle: (n) => `عزيزي/عزيزتي \u2068${n}\u2069`,
  expiredText: "انتهت صلاحية تسجيلك السنوي. يُرجى تجديده بإدخال معلوماتك، أو التحدّث إلى أحد المتطوّعين في مكتب الاستقبال للمساعدة.",
  renewButton: "تجديد تسجيلي",
  visitedText:
    "لقد زرتنا هذا الأسبوع بالفعل. يمكن لكل أسرة الزيارة مرة واحدة في الأسبوع. إذا احتجت إلى شيء، يُرجى التحدّث إلى أحد المتطوّعين.",
  needsHelpText: "يُرجى التحدّث إلى أحد المتطوّعين في مكتب الاستقبال قبل اختيار طعامك اليوم. سيهتمون بك.",
  notFoundTitle: "لم نجد هذا الرقم",
  notFoundText:
    "يُرجى التحقّق من الرقم أو التحدّث إلى أحد المتطوّعين في مكتب الاستقبال. إذا كانت هذه زيارتك الأولى، فسيساعدونك على التسجيل.",
  helpTitle: "دعنا نساعدك",
  seeVolunteer: "يُرجى التحدّث إلى أحد المتطوّعين في مكتب الاستقبال.",
  errorText: "حدث خطأ ما. يُرجى التحدّث إلى أحد المتطوّعين.",
  sorry: "عذراً",
  enterAllDigits: "يُرجى إدخال الأرقام العشرة كاملة.",
  done: "تم",
  volSignInTitle: "تسجيل المتطوّعين",
  volPrompt: "شكراً لوجودك معنا! أدخل رقم هاتفك.",
  next: "التالي",
  howManyHours: "كم ساعة ستتطوّع اليوم؟",
  signIn: "تسجيل الدخول",
  saving: "جارٍ الحفظ…",
  volThanks: (n, h) => `شكراً، \u2068${n}\u2069! عدد الساعات المسجّلة لليوم: ${h}.`,
  signedIn: "تم تسجيل دخولك!",
  almostThere: "اقتربت من الانتهاء",
  volAlready: "ساعاتك لهذا اليوم مسجّلة بالفعل. تحدّث إلى أحد الموظفين لتعديلها.",
  volNotFound: "لم نجد هذا الرقم. يُرجى التحدّث إلى أحد الموظفين.",
  volError: "حدث خطأ ما. يُرجى التحدّث إلى أحد الموظفين.",
};

export const MESSAGES: Record<Lang, Messages> = { en, es, fr, ar, so, hmn };
