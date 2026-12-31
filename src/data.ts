// Everything a non-developer may want to change lives in this file.
export const shop = {
  street: '1715 Airline Hwy',
  city: 'Hollister, CA 95023',
  handle: '@citas_cafe',
  instagram: 'https://www.instagram.com/citas_cafe/',
  message: 'https://ig.me/m/citas_cafe',
  facebook: 'https://www.facebook.com/profile.php?id=61584579620511',
  directions: 'https://www.google.com/maps/dir/?api=1&destination=Citas+Cafe%2C+1715+Airline+Hwy%2C+Hollister%2C+CA+95023',
  mapEmbed: 'https://www.google.com/maps?q=1715+Airline+Hwy,+Hollister,+CA+95023&z=16&output=embed',
  opens: 7,
  closes: 15
};

export type Category = { name: string; art: string; dishes: [name: string, note: string][] };
export const menu: Category[] = [
  { name: 'House drinks', art: '/art/mexican-mocha.webp', dishes: [
    ['Mexican mocha', 'Spiced chocolate'],
    ['Horchata latte', 'Espresso with long-grain white rice, soaked, blended and strained with canela'],
    ['Brown shaken', 'Four shots, brown sugar, oat milk'],
    ['Café de olla latte', 'Spices, sugarcane'],
    ['Dulce de leche', 'Blended, no espresso']
  ] },
  { name: 'Coffee', art: '/art/latte.webp', dishes: [
    ['Cappuccino', ''],
    ['Caramel macchiato', ''],
    ['Americano', ''],
    ['Drip coffee', '']
  ] },
  { name: 'Matcha and tea', art: '/art/strawberry-matcha.webp', dishes: [
    ['Iced strawberry matcha', 'Strawberry cream'],
    ['Matcha latte', 'Matcha and milk'],
    ['Chai latte', 'Spiced black tea and milk'],
    ['Remedios tea', 'Ginger, lemon, honey'],
    ['Berry hibiscus', 'Hibiscus tea, pineapple juice']
  ] },
  { name: 'Toast', art: '/art/garden-bloom.webp', dishes: [
    ['Garden bloom', 'Avocado, cherry tomato, feta'],
    ['Caprese', 'Mozzarella, basil, balsamic'],
    ['The classic', 'Avocado, microgreens, pepper flakes']
  ] },
  { name: 'Sandwiches', art: '/art/stacked-club.webp', dishes: [
    ['Stacked club', 'Ham, turkey, bacon, avocado'],
    ['BLT', 'On Texas toast'],
    ['The B.E.C.', 'Bacon, egg, cheese']
  ] }
];

export type Pick = { name: string; note: string; art: string };
export const picks: Pick[] = [
  { name: 'Mexican mocha', note: 'Spiced chocolate, whipped cream', art: '/art/mexican-mocha.webp' },
  { name: 'Garden bloom', note: 'Avocado, cherry tomato, feta', art: '/art/garden-bloom.webp' },
  { name: 'Strawberry matcha', note: 'Strawberry cream on matcha', art: '/art/strawberry-matcha.webp' },
  { name: 'Latte', note: 'Poured by hand', art: '/art/latte.webp' },
  { name: 'Berry hibiscus', note: 'Hibiscus tea, pineapple juice', art: '/art/berry-hibiscus.webp' },
  { name: 'Stacked club', note: 'Ham, turkey, bacon, avocado', art: '/art/stacked-club.webp' },
  { name: 'Horchata latte', note: 'Espresso with long-grain white rice, soaked, blended and strained with canela', art: '/art/horchata.webp' },
  { name: 'Iced latte', note: 'Whipped cream and crumble', art: '/art/caramel-crumble.webp' }
];

// Posts on @citas_cafe, shown with Instagram's own embed. To swap one, paste the code from its link.
/** tall: how high Instagram draws the post for its width, when it is not the usual 5:4 picture. Holding that space keeps the page from jumping. */
export const posts: { id: string; dish: string; art: string; tall?: string }[] = [
  { id: 'Dgq4xJVxeP-', dish: 'Iced lattes with crumble', art: 'caramel-crumble', tall: 'calc(112.5cqw + 208px)' },
  { id: 'DblhTHRigXn', dish: 'Latte art', art: 'latte', tall: 'calc(133.7cqw + 180px)' },
  { id: 'DgsqmrhRj5j', dish: 'Iced latte by the sage wall', art: 'horchata' },
  { id: 'DbzSAJ8Rtm_', dish: 'Cold foam and cinnamon', art: 'mexican-mocha' },
  { id: 'DboTsKovZyV', dish: 'Grilled cheese', art: 'stacked-club' },
  { id: 'DgftVcTRezY', dish: 'Peppermint drinks', art: 'strawberry-matcha' }
];
