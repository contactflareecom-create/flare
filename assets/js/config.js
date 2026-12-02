/* ============================================================
   SITE SETTINGS: fill these in before going live.
   Leave a value as "" and the parts of the site that use it hide
   themselves, so a blank never shows a broken link.
   ============================================================ */
window.SITE_CONFIG = {
  brand: "Flare",
  company: "Flare",

  // Contact
  email: "jeevansm122@gmail.com", // e.g. "hello@flareapps.in"
  whatsapp: "919035717893",         // digits only with country code, e.g. "919876543210"
  phone: "",                      // display format, e.g. "+91 98765 43210"

  // Booking: a Cal.com or Calendly scheduling link.
  // It is embedded on the thank-you page after someone fills in the form.
  bookingUrl: "",       // e.g. "https://cal.com/yourname/crm-blueprint"

  // Form delivery: an endpoint that accepts a POST of form fields
  // (Web3Forms, Formspree, Getform, a Google Apps Script, your own API...).
  // If this is blank, the form opens WhatsApp (or email) with the answers pre-filled.
  formEndpoint: "",
  // Some services (e.g. Web3Forms) need an access key sent as a field.
  formAccessKey: "",

  // Tracking
  // Meta Pixel ID (digits only), from Meta Events Manager. Blank = no Pixel.
  metaPixelId: "",
  // Vercel Web Analytics: needs Web Analytics switched on in the Vercel project first.
  vercelAnalytics: true
};
