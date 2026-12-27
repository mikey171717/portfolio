/* =====================================================================
   VALENTIQUE store settings: the one file to edit before going live.
   Anything left as "" is hidden on the site instead of showing a
   fake value.
   ===================================================================== */
window.STORE = {
    name: "VALENTIQUE",

    /* Where orders and contact messages are sent.
       Easiest: make a free form at https://formspree.io, then paste its
       endpoint here, e.g. "https://formspree.io/f/abcdwxyz".
       On PHP hosting (e.g. InfinityFree / wuaze) you can use
       "create_order_email.php" instead (set its $to address first).
       Left empty, the site runs in DEMO MODE: checkout and the contact
       form work, but nothing is sent and the visitor is told so. */
    orderEndpoint: "",
    contactEndpoint: "",   // empty = use orderEndpoint

    /* Contact details shown on the Contact page and in the footer. */
    email: "",             // e.g. "valentique.shop@gmail.com"
    phone: "",             // e.g. "+63 912 345 6789"
    location: "Candaba, Pampanga",
    hours: "",             // e.g. "Mon–Sat, 9 AM – 6 PM"

    /* Social pages. Leave "" to hide a link. */
    social: {
        facebook: "",
        instagram: "",
        tiktok: "",
        pinterest: ""
    },

    /* Voucher codes accepted at checkout.
       Note: anyone can read these in the browser, so treat them as
       promo codes, not secrets. */
    vouchers: {
        WELCOME50:    { type: "fixed",      value: 50, minPurchase: 299,  description: "₱50 off orders of ₱299 or more" },
        SAVE10:       { type: "percentage", value: 10, minPurchase: 500,  description: "10% off orders of ₱500 or more" },
        VALENTIQUE20: { type: "percentage", value: 20, minPurchase: 1000, description: "20% off orders of ₱1,000 or more" }
    }
};
