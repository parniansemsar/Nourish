// Text for the online sign-up form, based on the MN TEFAP Annual Eligibility
// Form (2/26) provided by Nourish. The legal notices are shown in English, the
// official wording; staff can hand out the official Spanish form on request.
import type { Lang } from "@/lib/i18n/kiosk";

/** 300% of Federal Poverty Guidelines, from the MN TEFAP form (2/26). */
export function incomeLimit(householdSize: number): number {
  const size = Math.max(1, householdSize);
  return 46950 + (size - 1) * 16500; // $46,950 for 1 person, +$16,500 per extra person
}

export type SignupText = {
  title: string;
  intro: string;
  steps: [string, string, string, string];
  noIdNeeded: string;
  firstName: string;
  lastName: string;
  phone: string;
  phoneHint: string;
  zip: string;
  optional: string;
  children: string;
  adults: string;
  seniors: string;
  total: string;
  incomeTitle: string;
  incomeLine: (size: number, limit: string) => string;
  incomeNote: string;
  proxiesTitle: string;
  proxiesHint: string;
  addProxy: string;
  proxyFirst: string;
  proxyLast: string;
  prefsTitle: string;
  prefsHint: string;
  immuno: string;
  declareTitle: string;
  declareIntro: string;
  declarations: [string, string, string, string, string];
  readUsda: string;
  readPrivacy: string;
  legalLanguageNote: string;
  signature: string;
  signatureHint: string;
  date: string;
  back: string;
  next: string;
  submit: string;
  submitting: string;
  errors: Record<
    "name" | "phone" | "zip" | "people" | "declare" | "phone_taken" | "name_mismatch" | "already_current" | "not_found" | "error",
    string
  >;
  renewTitle: string;
  renewIntro: string;
  renewDoneTitle: (name: string) => string;
  doneTitle: (name: string) => string;
  doneText: string;
  checkInNow: string;
  checkingIn: string;
  checkedIn: string;
  finish: string;
};

const en: SignupText = {
  title: "Sign up",
  intro: "Sign up for Nourish in a few minutes. You only need to do this once a year.",
  steps: ["About you", "Household", "Preferences", "Agree"],
  noIdNeeded: "No ID, proof of address, proof of income or Social Security number is needed.",
  firstName: "First name",
  lastName: "Last name",
  phone: "Phone number",
  phoneHint: "You’ll use it to check in. Prefer not to share one? A volunteer can sign you up at the front desk.",
  zip: "ZIP code",
  optional: "optional",
  children: "Children (0–17)",
  adults: "Adults (18–64)",
  seniors: "Seniors (65+)",
  total: "Total in household",
  incomeTitle: "Income guideline",
  incomeLine: (size, limit) => `For ${size} ${size === 1 ? "person" : "people"}, yearly household income at or below ${limit}.`,
  incomeNote: "You don’t need to tell us your income. You’ll confirm it on the last step.",
  proxiesTitle: "Proxies",
  proxiesHint: "People you allow to pick up food for you.",
  addProxy: "Add a person",
  proxyFirst: "First name",
  proxyLast: "Last name",
  prefsTitle: "Food preferences",
  prefsHint: "Helps us suggest foods you may like.",
  immuno: "Someone in my household has a weakened immune system",
  declareTitle: "I self-declare that:",
  declareIntro: "Please read and check each statement.",
  declarations: [
    "I am in Minnesota.",
    "My household income is at or below the guideline shown.",
    "The information I provided is correct to the best of my knowledge and ability.",
    "I have been shown and have read the USDA Nondiscrimination Statement.",
    "I have been shown and have read the MN Data Privacy Notice.",
  ],
  readUsda: "Read the USDA Nondiscrimination Statement",
  readPrivacy: "Read the MN Data Privacy Notice",
  legalLanguageNote: "",
  signature: "Signature",
  signatureHint: "Type your full name",
  date: "Date",
  back: "Back",
  next: "Next",
  submit: "Sign up",
  submitting: "Signing up…",
  errors: {
    name: "Please enter your first name.",
    phone: "Please enter a 10-digit phone number.",
    zip: "ZIP code must be 5 digits.",
    people: "Please count at least one person in your household.",
    declare: "Please check all five statements to continue.",
    phone_taken: "This phone number is already signed up. Use Check in, or see a volunteer.",
    error: "Something went wrong. Please see a volunteer.",
    name_mismatch: "That name doesn’t match our records for this phone number. Please see a volunteer at the front desk.",
    already_current: "Your sign-up is still current. You can check in.",
    not_found: "We couldn’t find that phone number. Please see a volunteer.",
  },
  renewTitle: "Renew",
  renewIntro: "Please enter your information again. Your sign-up will be good for another year.",
  renewDoneTitle: (name) => `You’re renewed, ${name}`,
  doneTitle: (name) => `You’re signed up, ${name}`,
  doneText: "Your sign-up is good for one year. You can check in now.",
  checkInNow: "Check in now",
  checkingIn: "Checking in…",
  checkedIn: "You’re checked in. Please head inside.",
  finish: "Done",
};

const es: SignupText = {
  title: "Inscripción",
  intro: "Inscríbase en Nourish en pocos minutos. Solo tiene que hacerlo una vez al año.",
  steps: ["Sus datos", "Hogar", "Preferencias", "Aceptar"],
  noIdNeeded: "No se necesita identificación, comprobante de domicilio, comprobante de ingresos ni número de Seguro Social.",
  firstName: "Nombre",
  lastName: "Apellido",
  phone: "Número de teléfono",
  phoneHint: "Lo usará para registrarse al llegar. ¿Prefiere no darlo? Un voluntario puede inscribirle en la recepción.",
  zip: "Código postal",
  optional: "opcional",
  children: "Niños (0–17)",
  adults: "Adultos (18–64)",
  seniors: "Mayores (65+)",
  total: "Total en el hogar",
  incomeTitle: "Guía de ingresos",
  incomeLine: (size, limit) =>
    `Para ${size} ${size === 1 ? "persona" : "personas"}, ingreso anual del hogar igual o menor a ${limit}.`,
  incomeNote: "No necesita decirnos sus ingresos. Lo confirmará en el último paso.",
  proxiesTitle: "Personas autorizadas",
  proxiesHint: "Personas a quienes permite recoger comida por usted.",
  addProxy: "Agregar una persona",
  proxyFirst: "Nombre",
  proxyLast: "Apellido",
  prefsTitle: "Preferencias de alimentos",
  prefsHint: "Nos ayuda a sugerirle alimentos que le puedan gustar.",
  immuno: "Alguien en mi hogar tiene el sistema inmunitario debilitado",
  declareTitle: "Declaro que:",
  declareIntro: "Por favor, lea y marque cada declaración.",
  declarations: [
    "Estoy en Minnesota.",
    "El ingreso de mi hogar es igual o menor a la guía indicada.",
    "La información que proporcioné es correcta según mi mejor conocimiento y capacidad.",
    "Se me mostró y he leído la Declaración de No Discriminación del USDA.",
    "Se me mostró y he leído el Aviso de Privacidad de Datos de MN.",
  ],
  readUsda: "Leer la Declaración de No Discriminación del USDA",
  readPrivacy: "Leer el Aviso de Privacidad de Datos de MN",
  legalLanguageNote: "Texto oficial en inglés. La versión oficial en español está disponible en la recepción.",
  signature: "Firma",
  signatureHint: "Escriba su nombre completo",
  date: "Fecha",
  back: "Atrás",
  next: "Siguiente",
  submit: "Inscribirme",
  submitting: "Inscribiendo…",
  errors: {
    name: "Por favor, escriba su nombre.",
    phone: "Por favor, escriba un número de teléfono de 10 dígitos.",
    zip: "El código postal debe tener 5 dígitos.",
    people: "Por favor, cuente al menos una persona en su hogar.",
    declare: "Por favor, marque las cinco declaraciones para continuar.",
    phone_taken: "Este número de teléfono ya está inscrito. Use Registrarse, o hable con un voluntario.",
    error: "Algo salió mal. Por favor, hable con un voluntario.",
    name_mismatch: "Ese nombre no coincide con nuestros registros para este número de teléfono. Por favor, hable con un voluntario en la recepción.",
    already_current: "Su inscripción sigue vigente. Puede registrar su llegada.",
    not_found: "No encontramos ese número de teléfono. Por favor, hable con un voluntario.",
  },
  renewTitle: "Renovación",
  renewIntro: "Por favor, ingrese sus datos de nuevo. Su inscripción será válida por otro año.",
  renewDoneTitle: (name) => `Inscripción renovada, ${name}`,
  doneTitle: (name) => `Ya está inscrito/a, ${name}`,
  doneText: "Su inscripción es válida por un año. Puede registrar su llegada ahora.",
  checkInNow: "Registrar llegada ahora",
  checkingIn: "Registrando…",
  checkedIn: "Ya está registrado/a. Por favor, pase adelante.",
  finish: "Listo",
};


const fr: SignupText = {
  title: "Inscription",
  intro: "Inscrivez-vous chez Nourish en quelques minutes. Il suffit de le faire une fois par an.",
  steps: ["Vous", "Foyer", "Préférences", "Accord"],
  noIdNeeded: "Aucune pièce d’identité, preuve d’adresse, preuve de revenus ni numéro de sécurité sociale n’est nécessaire.",
  firstName: "Prénom",
  lastName: "Nom",
  phone: "Numéro de téléphone",
  phoneHint: "Vous l’utiliserez pour vous enregistrer. Vous préférez ne pas le donner ? Un bénévole peut vous inscrire à l’accueil.",
  zip: "Code postal",
  optional: "facultatif",
  children: "Enfants (0–17)",
  adults: "Adultes (18–64)",
  seniors: "Aînés (65+)",
  total: "Total du foyer",
  incomeTitle: "Seuil de revenus",
  incomeLine: (size, limit) =>
    `Pour ${size} ${size === 1 ? "personne" : "personnes"}, revenu annuel du foyer inférieur ou égal à ${limit}.`,
  incomeNote: "Vous n’avez pas à nous indiquer vos revenus. Vous le confirmerez à la dernière étape.",
  proxiesTitle: "Personnes autorisées",
  proxiesHint: "Personnes que vous autorisez à récupérer la nourriture pour vous.",
  addProxy: "Ajouter une personne",
  proxyFirst: "Prénom",
  proxyLast: "Nom",
  prefsTitle: "Préférences alimentaires",
  prefsHint: "Nous aide à vous suggérer des aliments qui pourraient vous plaire.",
  immuno: "Une personne de mon foyer a un système immunitaire affaibli",
  declareTitle: "Je déclare sur l’honneur que :",
  declareIntro: "Veuillez lire et cocher chaque déclaration.",
  declarations: [
    "Je suis au Minnesota.",
    "Le revenu de mon foyer est inférieur ou égal au seuil indiqué.",
    "Les informations fournies sont exactes au mieux de mes connaissances et de mes capacités.",
    "On m’a montré et j’ai lu la Déclaration de non-discrimination de l’USDA.",
    "On m’a montré et j’ai lu l’Avis de confidentialité des données du Minnesota.",
  ],
  readUsda: "Lire la Déclaration de non-discrimination de l’USDA",
  readPrivacy: "Lire l’Avis de confidentialité des données du Minnesota",
  legalLanguageNote: "Texte officiel en anglais. Demandez de l’aide à l’accueil si besoin.",
  signature: "Signature",
  signatureHint: "Écrivez votre nom complet",
  date: "Date",
  back: "Retour",
  next: "Suivant",
  submit: "M’inscrire",
  submitting: "Inscription…",
  errors: {
    name: "Veuillez entrer votre prénom.",
    phone: "Veuillez entrer un numéro de téléphone à 10 chiffres.",
    zip: "Le code postal doit comporter 5 chiffres.",
    people: "Veuillez compter au moins une personne dans votre foyer.",
    declare: "Veuillez cocher les cinq déclarations pour continuer.",
    phone_taken: "Ce numéro de téléphone est déjà inscrit. Utilisez l’enregistrement, ou adressez-vous à un bénévole.",
    error: "Une erreur s’est produite. Veuillez voir un bénévole.",
    name_mismatch: "Ce nom ne correspond pas à nos dossiers pour ce numéro de téléphone. Veuillez voir un bénévole à l’accueil.",
    already_current: "Votre inscription est toujours valide. Vous pouvez vous enregistrer.",
    not_found: "Nous n’avons pas trouvé ce numéro de téléphone. Veuillez voir un bénévole.",
  },
  renewTitle: "Renouvellement",
  renewIntro: "Veuillez saisir à nouveau vos informations. Votre inscription sera valable une année de plus.",
  renewDoneTitle: (name) => `Inscription renouvelée, ${name}`,
  doneTitle: (name) => `Vous êtes inscrit(e), ${name}`,
  doneText: "Votre inscription est valable un an. Vous pouvez vous enregistrer maintenant.",
  checkInNow: "M’enregistrer maintenant",
  checkingIn: "Enregistrement…",
  checkedIn: "Vous êtes enregistré(e). Veuillez entrer.",
  finish: "Terminé",
};

/** Arabic "for a household of N": 1 and 2 have their own forms, 3–10 take the plural. */
function arHousehold(size: number) {
  if (size === 1) return "لأسرة من فرد واحد";
  if (size === 2) return "لأسرة من فردين";
  if (size <= 10) return `لأسرة من ${size} أفراد`;
  return `لأسرة من ${size} فرداً`;
}

const ar: SignupText = {
  title: "التسجيل",
  intro: "سجّل في Nourish خلال دقائق. تحتاج إلى القيام بذلك مرة واحدة فقط في السنة.",
  steps: ["معلوماتك", "الأسرة", "التفضيلات", "الموافقة"],
  noIdNeeded: "لا حاجة إلى بطاقة هوية أو إثبات عنوان أو إثبات دخل أو رقم ضمان اجتماعي.",
  firstName: "الاسم الأول",
  lastName: "اسم العائلة",
  phone: "رقم الهاتف",
  phoneHint: "ستستخدمه لتسجيل حضورك. تفضّل عدم مشاركته؟ يمكن لأحد المتطوّعين تسجيلك في مكتب الاستقبال.",
  zip: "الرمز البريدي",
  optional: "اختياري",
  children: "أطفال (من 0 إلى 17 سنة)",
  adults: "بالغون (من 18 إلى 64 سنة)",
  seniors: "كبار السن (65 سنة فأكثر)",
  total: "إجمالي أفراد الأسرة",
  incomeTitle: "حدّ الدخل",
  incomeLine: (size, limit) => `${arHousehold(size)}، دخل سنوي للأسرة لا يتجاوز ${limit}.`,
  incomeNote: "لا تحتاج إلى إخبارنا بدخلك. ستؤكّد ذلك في الخطوة الأخيرة.",
  proxiesTitle: "الأشخاص المفوَّضون",
  proxiesHint: "أشخاص تسمح لهم باستلام الطعام نيابةً عنك.",
  addProxy: "إضافة شخص",
  proxyFirst: "الاسم الأول",
  proxyLast: "اسم العائلة",
  prefsTitle: "تفضيلات الطعام",
  prefsHint: "يساعدنا ذلك على اقتراح أطعمة قد تعجبك.",
  immuno: "أحد أفراد أسرتي يعاني من ضعف في جهاز المناعة",
  declareTitle: "أُقرّ بما يلي:",
  declareIntro: "يُرجى قراءة كل إقرار ووضع علامة عليه.",
  declarations: [
    "أنا مقيم في ولاية مينيسوتا.",
    "دخل أسرتي لا يتجاوز الحدّ المذكور.",
    "المعلومات التي قدّمتها صحيحة حسب علمي وقدرتي.",
    "عُرض عليّ بيان عدم التمييز الصادر عن وزارة الزراعة الأمريكية (USDA) وقرأته.",
    "عُرض عليّ إشعار خصوصية البيانات لولاية مينيسوتا وقرأته.",
  ],
  readUsda: "قراءة بيان عدم التمييز (USDA)",
  readPrivacy: "قراءة إشعار خصوصية البيانات لولاية مينيسوتا",
  legalLanguageNote: "النص الرسمي باللغة الإنجليزية. اطلب المساعدة من مكتب الاستقبال إذا احتجت.",
  signature: "التوقيع",
  signatureHint: "اكتب اسمك الكامل",
  date: "التاريخ",
  back: "رجوع",
  next: "التالي",
  submit: "تسجيل",
  submitting: "جارٍ التسجيل…",
  errors: {
    name: "يُرجى إدخال اسمك الأول.",
    phone: "يُرجى إدخال رقم هاتف من 10 أرقام.",
    zip: "يجب أن يتكوّن الرمز البريدي من 5 أرقام.",
    people: "يُرجى إدخال فرد واحد على الأقل في أسرتك.",
    declare: "يُرجى وضع علامة على الإقرارات الخمسة للمتابعة.",
    phone_taken: "رقم الهاتف هذا مسجّل بالفعل. استخدم تسجيل الحضور، أو تحدّث إلى أحد المتطوّعين.",
    error: "حدث خطأ ما. يُرجى التحدّث إلى أحد المتطوّعين.",
    name_mismatch: "هذا الاسم لا يطابق سجلاتنا لرقم الهاتف هذا. يُرجى التحدّث إلى أحد المتطوّعين في مكتب الاستقبال.",
    already_current: "تسجيلك لا يزال سارياً. يمكنك تسجيل حضورك.",
    not_found: "لم نجد رقم الهاتف هذا. يُرجى التحدّث إلى أحد المتطوّعين.",
  },
  renewTitle: "تجديد التسجيل",
  renewIntro: "يُرجى إدخال معلوماتك مرة أخرى. سيكون تسجيلك صالحاً لسنة أخرى.",
  renewDoneTitle: (name) => `تم تجديد تسجيلك، \u2068${name}\u2069`,
  doneTitle: (name) => `تم تسجيلك، \u2068${name}\u2069`,
  doneText: "تسجيلك صالح لمدة سنة. يمكنك تسجيل حضورك الآن.",
  checkInNow: "سجّل حضوري الآن",
  checkingIn: "جارٍ التسجيل…",
  checkedIn: "تم تسجيل حضورك. تفضّل بالدخول.",
  finish: "تم",
};

// Somali and Hmong are hidden on the kiosk for now, so they fall back to English.
export const SIGNUP_TEXT: Record<Lang, SignupText> = { en, es, fr, ar, so: en, hmn: en };

// Official notices, as printed on page 2 of the MN TEFAP form.
export const USDA_STATEMENT = `In accordance with Federal civil rights law and U.S. Department of Agriculture (USDA) civil rights regulations and policies, the USDA, its Agencies, offices, and employees, and institutions participating in or administering USDA programs are prohibited from discriminating based on race, color, national origin, religion, sex, disability, age, marital status, family/parental status, income derived from a public assistance program, political beliefs, or reprisal or retaliation for prior civil rights activity, in any program or activity conducted or funded by USDA (not all bases apply to all programs). Remedies and complaint filing deadlines vary by program or incident.

Persons with disabilities who require alternative means of communication for program information (e.g., Braille, large print, audiotape, American Sign Language, etc.) should contact the State or local Agency that administers the program or contact USDA through the Telecommunications Relay Service at 711 (voice and TTY). Additionally, program information may be made available in languages other than English.

To file a program discrimination complaint, complete the USDA Program Discrimination Complaint Form, AD-3027, found online at How to File a Program Discrimination Complaint and at any USDA office or write a letter addressed to USDA and provide in the letter all of the information requested in the form. To request a copy of the complaint form, call (866) 632-9992. Submit your completed form or letter to USDA by:
1. mail: U.S. Department of Agriculture, Office of the Assistant Secretary for Civil Rights, 1400 Independence Avenue, SW, Mail Stop 9410, Washington, D.C. 20250-9410; or
2. fax: (202) 690-7442; or
3. email: Program.Intake@usda.gov

This institution is an equal opportunity provider.`;

export const PRIVACY_NOTICE = `You have rights under the Minnesota Government Data Practices Act. This Act protects your privacy. We are asking for information so we can: tell you apart from other persons with a similar name and decide how to serve you best.

Legally, you are not required to give us the information. However, without it, we cannot determine eligibility or report accurate statistics which affects funding. The law allows us to share the information you provide with staff from the Minnesota Department of Children Youth and Families, Hunger Solutions Minnesota, Foundation for Essential Needs, and your regional food bank.

You also have the right to copies of information we have about you. If you do not understand the information, it may be explained to you. If you do not think the information is accurate or complete, please correct it with the food shelf staff.`;
