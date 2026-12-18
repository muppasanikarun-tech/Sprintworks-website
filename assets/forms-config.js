/* Public website configuration; NEVER insert email-provider secrets here.
   Turnstile site key is public. Do not enable until the existing server-side API verifies it.
*/
window.SPRINTWORKS_FORMS_CONFIG = Object.freeze({
  endpoint: '/api/lead',
  brochureURL: '/assets/ASAP_Fintech_Edition_Brochure.pdf',
  privacyURL: 'https://www.sprintworks.in/privacy-policy',
  turnstileSiteKey: ''
});
