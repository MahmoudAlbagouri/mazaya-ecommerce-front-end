/** Store identity. Everything about the branch itself is edited in the dashboard. */
export default defineAppConfig({
  brand: {
    name: { ar: 'مزايا الشامل', en: 'Mazaya Al-Shamel' },
    tagline: { ar: 'كل احتياجات بيتك في مكان واحد', en: 'Everything your home needs, in one place' },
    description: {
      ar: 'مزايا الشامل: منظفات ومستلزمات البيت بأسعار شاملة الضريبة. اطلب أونلاين برقم جوالك فقط واستلم طلبك جاهزًا من الفرع.',
      en: 'Mazaya Al-Shamel: cleaning and household supplies, VAT included. Order online with just your mobile number and collect it ready at the branch.',
    },
    /** With the white outline: for the navy header and footer. */
    logo: '/images/logo.webp',
    ogImage: '/images/og-default.jpg',
  },

  ui: {
    /** Shown on product cards while the image loads or when it is missing. */
    placeholderImage: '/images/placeholder.svg',
  },

  icon: { mode: 'svg' },
});
