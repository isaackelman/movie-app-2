// Placeholder photography: free-licence Unsplash images, hot-linked.
// Replace each id with real Elite Habitats photography before launch.
// An id starting with '/' is our own photo in public/, served as is.
export const img = (id, w = 1600) =>
  id.startsWith('/') ? id : `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=72`;

export const photos = {
  heroField: '1657332522373-4c9618bd556c', // black cabin in a pale field
  heroDusk: '1697807650304-907257330a3e', // dark cabins and deck at dusk
  heroPines: '1668015642451-a3bb11afb441', // dark cabin among pines
  podTimber: '1646327708664-a1a93c2c66de', // timber-clad pod, glass doors
  firepit: '1697807646004-31ae73a1a625', // dark cabin, fire pit, autumn
  litDoor: '1583197704647-dd2aca85a361', // black cladding, lit doorway
  whiteGable: '1623189616613-c40ef4ddcba2', // white gable in open country
  blackTower: '1623189183698-5248635274ca', // black form on a boardwalk
  hillside: '1597080074304-664bd6048445', // small house on a hillside
  plain: '1603573193457-8ed495191613', // cabin on a wide plain
  galley: '1628394029749-ea3dcce4caa6', // white galley interior
  windowSeat: '1586711696425-561bb5fd9f81', // window seat
  darkLiving: '1634849662801-a00d83441092', // dark living room
  kitchen: '1768413292488-221264f5f2fa', // timber and steel kitchen
  sofa: '1768578927442-24a68408c0c7', // pale sofa, timber ceiling
  bedroom: '1727706572437-4fcda0cbd66f', // timber bedroom
  deskPlant: '1675848311787-d2706fce4aed', // desk with plants
  deskWindows: '1653463174231-3911539cfdd9', // desks under windows
  deskView: '1629079447838-3d78840ee8cf', // desk with a garden view
  showerWall: '1561361398-d1f7b6cfee79', // outdoor shower, white wall
  showerHand: '1786384457104-a9e35cca90de', // hand in an outdoor shower
};

export const nav = [
  { href: '/', label: 'Home', id: 'home' },
  { href: '/range/', label: 'Our range', id: 'range' },
  { href: '/inspiration/', label: 'Inspiration', id: 'inspiration' },
  { href: '/how-it-works/', label: 'How it works', id: 'how-it-works' },
  { href: '/approvals/', label: 'Approvals', id: 'approvals' },
  { href: '/resources/', label: 'Resources', id: 'resources' },
  { href: '/about/', label: 'About', id: 'about' },
];

export const steps = [
  {
    name: 'Choose',
    text: 'Find the design that suits how you will use it, from a studio office to a self-contained tiny home.',
  },
  {
    name: 'Customise',
    text: 'Choose your finishes, facilities and extras. Our design consultants review every selection with you.',
  },
  {
    name: 'Site assessment',
    text: 'Our site assessment team checks your property, access and approvals, then we confirm your price.',
  },
  {
    name: 'Manufacture',
    text: 'Your space is built off-site in our workshop and quality-checked before it leaves.',
  },
  {
    name: 'Delivery',
    text: 'It arrives whole, is set in place on your site and handed over with its documents.',
  },
];

// Leave empty until a form backend or CRM endpoint exists. While empty, forms
// show their confirmation state without sending anything.
export const enquiryEndpoint = '';
