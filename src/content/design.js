// Case studies for /design. Add entries here; the page renders them in order.
// `image` should be a wide screenshot or composition (around 16:10 works best).
// Optional `video` (mp4) plays muted on loop with `image` as its poster.
export const design = {
  statement: 'Interfaces, identities, and the systems behind them.',
  availability: 'Available for freelance and contract work.',
  email: 'matthewtran.jobs@gmail.com',
  services: [
    {
      title: 'Product design',
      body: 'Flows, layouts, and finished screens. From a brief to something a team can build.',
    },
    {
      title: 'Websites',
      body: 'Marketing sites, storefronts, portfolios, and web apps, designed and built end-to-end. Fast, accessible, easy to update.',
    },
    {
      title: 'Design systems',
      body: 'Type, colour, spacing, and components that hold together across a product as it grows.',
    },
  ],
  studies: [
    {
      slug: 'cove',
      width: 1360,
      height: 806,
      title: 'Cove',
      client: 'Personal',
      year: '2026',
      role: 'Design and build',
      summary:
        'A Dynamic Island for macOS. Cove lives in the MacBook notch and expands into now playing, calendar, timer, and volume controls. Most of the design work is in the motion: the springs, the morphs, and the way the shape swells on hover.',
      image: '/design/cove-playing.jpg',
      video: '/design/cove.mp4',
      href: '/design/cove.mp4',
      tags: ['Swift', 'SwiftUI', 'macOS', 'Motion design'],
    },
    {
      slug: 'nice-hair-salon',
      width: 3430,
      height: 2168,
      title: 'Nice Hair Salon',
      client: 'Nice Hair Salon',
      year: '2026',
      role: 'Design and build',
      summary:
        'A storefront site for a local salon. Warm type, a simple booking path, and photography that does most of the talking. Designed directly in the browser and built in Next.js.',
      image: '/design/salon.png',
      previews: '/design/salon-720.webp 720w, /design/salon-1440.webp 1440w',
      alt: 'Nice Hair Salon homepage with the headline “Cuts. Colour. Care.” over a black-and-white photograph of salon washbasins.',
      href: 'https://nicehairsalon.ca/',
      tags: ['Next.js', 'Tailwind'],
    },
    {
      slug: 'notif',
      width: 1972,
      height: 1392,
      title: 'no•tif',
      client: 'Personal',
      year: '2024',
      role: 'Product design',
      summary:
        'SMS alerts when a product you are watching drops in price. The design covered the dashboard, the onboarding flow, and a small component set, worked out before any code.',
      image: '/design/notif.png',
      previews: '/design/notif-720.webp 720w, /design/notif-1440.webp 1440w',
      alt: 'A product tracking form beside a phone preview of a price drop text message.',
      href: 'https://www.figma.com/file/ynjeCPct7udkLBg1YJBxmu/NotifProject?type=design&node-id=0-1&mode=design',
      tags: ['Product design', 'React', 'Tailwind'],
    },
  ],
};
