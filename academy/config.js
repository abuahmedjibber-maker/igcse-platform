/* =====================================================================
   MR. JIBBER ACADEMY: everything you may want to change is in this file.
   Edit it, save it, upload it again. Both pages and the prices update.
   ===================================================================== */
var ACADEMY = {
  name: "Mr. Jibber Academy",
  teacher: "Mr. Jibber Ahmed Mohammed",
  creds: "B.Ed · M.A · ELL · TEFL & TESOL Certified",

  /* How families reach you. Leave "" to hide. */
  whatsapp: "",              /* digits only with the country code, e.g. "9665XXXXXXXX" */
  email: "",                 /* e.g. "hello@jibberacademy.com" */

  freeTrialDays: 7,
  refundDays: 7,
  currency: "SAR",

  /* checkoutUrl: paste the Moyasar payment link of each plan.
     While it is empty the button opens WhatsApp or email instead. */
  plans: [
    { id: "monthly", name: "Monthly", price: 29,  perMonth: 29, days: 31,  covers: "One month",                      checkoutUrl: "" },
    { id: "term",    name: "Termly",  price: 69,  perMonth: 23, days: 92,  covers: "Three months, a school term",    checkoutUrl: "", popular: true },
    { id: "annual",  name: "Annual",  price: 199, perMonth: 17, days: 366, covers: "Twelve months",                  checkoutUrl: "" }
  ]
};

/* What everybody can use without paying: the first ones of each kind. */
var FREE_LIMITS = {
  units: 2,
  reading: 2, listening: 2, speaking: 3, writing: 2,
  vocab: 3, games: 3, exams: 1, library: 2
};
