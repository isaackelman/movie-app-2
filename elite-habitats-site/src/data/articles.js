// Guides for the Resources section.
// Approvals and investment content is general information drawn from the
// sources listed on each article. Have it reviewed by a planner or certifier
// before launch, and re-check it whenever NSW rules change.

const REG = 'Local Government (Manufactured Home Estates, Caravan Parks, Camping Grounds and Moveable Dwellings) Regulation 2021';

const src = {
  regulation: { label: `NSW Legislation: ${REG}`, url: 'https://legislation.nsw.gov.au/view/html/inforce/current/sl-2021-0461' },
  byron: { label: 'Byron Shire Council: Tiny houses', url: 'https://www.byron.nsw.gov.au/Development-Business/Building-Plans-Guidelines/Development-Building-Fact-Sheets/Tiny-houses' },
  snowy: { label: 'Snowy Monaro Regional Council: Tiny homes', url: 'https://www.snowymonaro.nsw.gov.au/Building-and-Planning/Development/Do-I-need-approval/Tiny-Homes' },
  wagga: { label: 'Wagga Wagga City Council: Caravans', url: 'https://wagga.nsw.gov.au/building-and-development/building-plumbing-construction/moveable-dwellings/caravans' },
  qprc: { label: 'Queanbeyan-Palerang Regional Council: Tiny homes fact sheet', url: 'https://www.qprc.nsw.gov.au/files/assets/public/v/1/building-and-development/development-docs/tiny-homes-factsheet.pdf' },
  stra: { label: 'NSW Planning: Short-term rental accommodation', url: 'https://www.planning.nsw.gov.au/the-planning-system/housing/short-term-rental-accommodation' },
  straPortal: { label: 'NSW Planning Portal: Short-term rental accommodation register', url: 'https://www.planningportal.nsw.gov.au/stra' },
  straHosts: { label: 'NSW Government: Host obligations for short-term rental accommodation', url: 'https://www.nsw.gov.au/housing-and-construction/short-term-rental-accommodation/host-obligations' },
  agritourism: { label: 'NSW Planning: Agritourism planning changes', url: 'https://www.planning.nsw.gov.au/policy-and-legislation/under-review-and-new-policy-and-legislation/agritourism/agritourism-planning-changes' },
  agriGuide: { label: 'NSW Planning: Setting up an agritourism business (PDF)', url: 'https://www.planning.nsw.gov.au/sites/default/files/2023-09/setting-up-an-agritourism-business.pdf' },
  parksCircular: { label: 'NSW Planning circular: Caravan parks and camping grounds (PDF)', url: 'https://www.planning.nsw.gov.au/sites/default/files/2023-03/planning-circular-ps-21-021-caravan-parks-and-camping-grounds.pdf' },
  parksEsc: { label: 'Eurobodalla Shire Council: Caravan park and camping approvals', url: 'https://www.esc.nsw.gov.au/property/development/caravan-park-and-camping-approvals' },
  ato: { label: 'Australian Taxation Office', url: 'https://www.ato.gov.au' },
};

export const groups = [
  { id: 'buying', title: 'Buying a tiny home' },
  { id: 'approvals', title: 'Approvals and compliance' },
  { id: 'investment', title: 'Investment and commercial' },
];

export const articles = [
  /* ---------------- Buying ---------------- */
  {
    slug: 'buying-a-tiny-home',
    group: 'buying',
    title: 'Buying a tiny home: where to start',
    summary: 'The short version: choose a design, customise it, and talk to our team about your site.',
    body: [
      { p: 'Buying a tiny home is simpler when you start from a considered design. Every design in our range has a proven footprint, a published list of what comes with it, and a curated list of finishes and extras to customise it with.' },
      { h2: 'The steps' },
      {
        ul: [
          'Browse the range and pick the design that suits how you will use it.',
          'Use the configurator on that design’s page to choose your finishes, facilities and extras.',
          'Send your selections to us with your postcode and a few details about your site.',
          'One of our design consultants reviews your selections and replies with a price for your space, and our site assessment team prices the costs that depend on your site.',
        ],
      },
      { p: 'Before you commit, read our guide to council approval so you know which rules apply to where the building will go and how it will be used.' },
    ],
    links: [
      { href: '/range/', label: 'Explore the range' },
      { href: '/how-it-works/', label: 'See how it works' },
      { href: '/resources/council-approval-nsw/', label: 'Do you need council approval in NSW?' },
    ],
  },
  {
    slug: 'tiny-home-cost',
    group: 'buying',
    title: 'How much does a tiny home cost?',
    summary: 'Pricing for every design is on our range page. Here is what the price covers.',
    body: [
      { p: 'Each design in our range lists its price on its own page, and the configurator shows what your chosen finishes and extras add.' },
      { h2: 'What the price covers' },
      { p: 'The price we quote is for the building itself, in the configuration you chose, finished in our workshop.' },
      { h2: 'What depends on your site' },
      { p: 'Some costs depend on where the building is going, so we quote them once we know your site:' },
      { ul: ['Delivery, and a crane where access needs one', 'Footings or a prepared pad', 'Site works and access', 'Power, water and drainage connections'] },
      { p: 'If you would like a full price for your property, send us a configuration or get in touch.' },
    ],
    links: [
      { href: '/range/', label: 'See designs and pricing' },
      { href: '/contact/', label: 'Ask about your site' },
    ],
  },
  {
    slug: 'what-size-tiny-home',
    group: 'buying',
    title: 'What size tiny home do I need?',
    summary: 'Our range covers three footprints. Start from how the space will be used.',
    body: [
      { p: 'The right size comes down to who will use the space and for how long. Our range currently covers three footprints:' },
      {
        ul: [
          'Tiny Home 3 × 5: 15 m², suited to guest stays or a room for one.',
          'Tiny Home 3 × 6: 18 m², with room to separate sleeping from living, suited to longer stays.',
          'Studio Office 3 × 2: 6 m², a room for one person and their work.',
        ],
      },
      { p: 'The Outdoor Shower Pod is sized to suit your site. Each design’s page lists its dimensions, floor area and what comes with it. If you are deciding between two, tell us how you plan to use the space and we will help you choose.' },
    ],
    links: [
      { href: '/range/', label: 'Compare the designs' },
      { href: '/contact/', label: 'Ask us which suits' },
    ],
  },
  {
    slug: 'tiny-home-or-granny-flat',
    group: 'buying',
    title: 'Tiny home or granny flat: what is the difference?',
    summary: 'They are classified differently, and that affects approvals, cost and timing.',
    body: [
      { p: 'A granny flat is a permanent secondary dwelling built on your property, usually on footings and connected to services. It goes through the planning and building approval process for a new building.' },
      { p: 'The tiny homes in our range are built as caravans: moveable dwellings designed to be registered as trailers. They are made in our workshop and delivered complete, and different rules apply to them. Our guide to council approval explains how.' },
      { p: 'If you are weighing up the two, look through the range or get in touch and we will talk it through with you.' },
    ],
    links: [
      { href: '/resources/council-approval-nsw/', label: 'Do you need council approval in NSW?' },
      { href: '/range/', label: 'Explore the range' },
      { href: '/contact/', label: 'Contact us' },
    ],
  },

  /* ---------------- Approvals ---------------- */
  {
    slug: 'council-approval-nsw',
    group: 'approvals',
    title: 'Do you need council approval for a tiny home in NSW?',
    summary: 'Often not, but it depends on your council and how the home will be used. Here is how to find out for your property.',
    disclaimer: true,
    body: [
      { p: 'Our homes are built to be moveable dwellings, which NSW regulates differently from a granny flat. In many cases one can be placed on a residential lot for use by your own household without a development application.' },
      { p: 'The answer can change if the home will be rented out, permanently connected to services, or placed on land with heritage, flood or bushfire controls.' },
      { h2: 'How to find out for your property' },
      {
        ul: [
          'Search your council’s website for “moveable dwellings” or “tiny homes”. Many councils publish a fact sheet.',
          'Call the council’s duty planner with your address, the size of the home and how you will use it.',
          'Ask us for the product specifications to pass on to your council.',
          'Get the answer in writing before you order.',
        ],
      },
    ],
    sources: [src.regulation],
    links: [
      { href: '/approvals/', label: 'Understanding your approval pathway' },
      { href: '/contact/', label: 'Ask us for product details for your council' },
    ],
  },
  {
    slug: 'tiny-home-in-backyard',
    group: 'approvals',
    title: 'Can I put a tiny home in my backyard?',
    summary: 'In most cases, yes. Check with your local council first.',
    disclaimer: true,
    body: [
      { p: 'The homes in our range are classified as caravans, which do not require council approval, so most backyards are a good fit.' },
      { p: 'Requirements can vary between councils, so we recommend confirming the position for your property with your local council before you order.' },
      { p: 'Tell us about your site when you send a configuration and we will let you know about anything that affects delivery.' },
    ],
    sources: [src.regulation],
    links: [
      { href: '/resources/council-approval-nsw/', label: 'Do you need council approval in NSW?' },
      { href: '/range/', label: 'Explore the range' },
    ],
  },
  {
    slug: 'are-tiny-homes-caravans',
    group: 'approvals',
    title: 'Are tiny homes considered caravans?',
    summary: 'Ours are. Here is what that means.',
    disclaimer: true,
    body: [
      { p: 'Not every tiny home is a caravan. It depends on how the home is built.' },
      { p: 'The homes in our range are classified as caravans, which do not require council approval.' },
      { p: 'Requirements can vary between councils, so we recommend checking with your local council for your property.' },
    ],
    sources: [src.regulation],
    links: [
      { href: '/resources/council-approval-nsw/', label: 'Do you need council approval in NSW?' },
      { href: '/approvals/', label: 'Understanding your approval pathway' },
    ],
  },
  {
    slug: 'short-stay-letting',
    group: 'approvals',
    title: 'Can I use a tiny home for short-stay letting?',
    summary: 'Often, yes, but there are rules to follow before you list it. Here are the steps in NSW.',
    disclaimer: true,
    body: [
      { p: 'In NSW, short-term rental accommodation must be registered, and the home itself must be allowed to be used as accommodation on your land. That can need council approval even where living in it yourself does not.' },
      { h2: 'Before you list it' },
      {
        ul: [
          'Confirm with your council that the home can be used as accommodation on your land.',
          'Register the property on the NSW Planning Portal’s short-term rental accommodation register.',
          'Meet the NSW fire safety standard for short-term rentals.',
          'Check the limits that apply to you. In Greater Sydney, stays where you are not on site are capped at 180 nights a year, and some councils set lower caps.',
          'Tell your insurer.',
        ],
      },
    ],
    sources: [src.stra, src.straPortal, src.straHosts],
    links: [
      { href: '/contact/', label: 'Contact us' },
      { href: '/range/', label: 'Explore the range' },
    ],
  },

  /* ---------------- Investment ---------------- */
  {
    slug: 'tiny-home-investment',
    group: 'investment',
    title: 'Are tiny homes a good investment?',
    summary: 'It depends on how you will use it and what your site allows. The questions to answer first.',
    disclaimer: 'investment',
    body: [
      { p: 'A tiny home can earn income, save you money or simply add space to your property. Which of those it does depends on how it will be used, and on what your council and your site allow.' },
      { h2: 'Questions to answer first' },
      {
        ul: [
          'How will it be used? A home for your household, a rental and a holiday let each face different approval requirements.',
          'What will it cost in total? Add the site costs, such as delivery, footings and connections, to the price of the building.',
          'What will it cost to run? Allow for insurance, maintenance, cleaning and platform fees if you let it.',
          'What income is realistic? Look at comparable accommodation nearby and how often it is booked.',
          'What are the tax implications? Income from letting is generally assessable, so speak to your accountant about your situation.',
        ],
      },
      { h2: 'Check the approval position first' },
      { p: 'Any plan that relies on letting the home depends on getting approval for that use. Confirm it with your council before you commit, and read our guide to short-stay letting.' },
      { p: 'For a price on a design for your project, send us a configuration or get in touch.' },
    ],
    sources: [src.ato, src.stra],
    links: [
      { href: '/resources/short-stay-letting/', label: 'Can I use a tiny home for short-stay letting?' },
      { href: '/range/', label: 'See designs and pricing' },
    ],
  },
  {
    slug: 'rural-property-accommodation',
    group: 'investment',
    title: 'Adding accommodation to a rural property',
    summary: 'Seasonal workers, guests and farm stays each follow their own rules.',
    disclaimer: true,
    body: [
      { p: 'Rural landowners have more options for small buildings than most, but each use has its own rules.' },
      { h2: 'Household use beside your home' },
      { p: 'As on any other property, one caravan can be placed beside an existing dwelling for use by your household without council approval, when the clause 77 conditions are met.' },
      { h2: 'Seasonal workers' },
      { p: 'The same regulation also allows caravans on pastoral or agricultural land to accommodate people employed in pastoral or agricultural work on that land, generally for the season. Check the current conditions with your council.' },
      { h2: 'Farm stay accommodation' },
      { p: 'NSW planning rules for agritourism allow farm stay accommodation on eligible working farms, in some cases without a development application. The rules set limits on the number of caravans and guests and on the length of stays, and apply only in certain zones and where the land is mainly used for commercial agriculture. NSW Planning’s guide to setting up an agritourism business explains the standards.' },
      { h2: 'Vacant rural land' },
      { p: 'Placing a tiny home on land without an existing dwelling is not covered by the backyard exemption and generally needs council approval. Some councils have no current pathway for it, so ask before you buy.' },
    ],
    sources: [src.regulation, src.byron, src.agritourism, src.agriGuide],
    links: [
      { href: '/resources/council-approval-nsw/', label: 'Do you need council approval in NSW?' },
      { href: '/contact/', label: 'Talk to us about your property' },
    ],
  },
  {
    slug: 'holiday-parks',
    group: 'investment',
    title: 'Small buildings for holiday and caravan parks',
    summary: 'Parks are one of the most established homes for caravans. What operators need to know.',
    disclaimer: true,
    body: [
      { p: 'Holiday and caravan parks are designed for moveable dwellings, which makes them a natural fit for a range built as caravans.' },
      { h2: 'How parks are approved' },
      { p: 'A caravan park in NSW operates under an approval from its council under section 68 of the Local Government Act 1993. Moveable dwellings installed in the park must meet the standards of the regulation that governs caravan parks, and can only be installed with the consent of the park’s operator.' },
      { h2: 'Standards to plan for' },
      { p: 'The regulation and council conditions cover matters such as one dwelling per site, separation distances between dwellings on neighbouring sites, setbacks from internal park roads, fire safety, and connections to water, drainage and sewerage. Your council will confirm what applies to your park.' },
      { h2: 'Ordering more than one' },
      { p: 'Our off-site build suits multi-unit orders: every unit is built to the same specification and finished the same way. If you operate a park and are planning new sites or replacing old units, our team can discuss numbers, timing and delivery with you.' },
    ],
    sources: [src.regulation, src.parksCircular, src.parksEsc],
    links: [
      { href: '/contact/', label: 'Talk to us about a multi-unit order' },
      { href: '/range/', label: 'Explore the range' },
    ],
  },
];

export const articleBySlug = (slug) => articles.find((a) => a.slug === slug);
