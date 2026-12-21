// Fonts customers can choose for the print on their box.
// One list for the designer, previews, cart, WhatsApp picture and the print file.
// `file` is the font file that is embedded in the print file, so the workshop prints exactly this font.
export const PRINT_FONTS = [
  { id: 'modern', label: 'Modern', family: '"Figtree Variable", sans-serif', weight: 700, file: '@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2', name: 'Figtree Variable' },
  { id: 'klassiek', label: 'Klassiek', family: '"Bodoni Moda Variable", serif', weight: 500, file: '@fontsource-variable/bodoni-moda/files/bodoni-moda-latin-standard-normal.woff2', name: 'Bodoni Moda Variable' },
  { id: 'montserrat', label: 'Strak', family: '"Montserrat", sans-serif', weight: 700, file: '@fontsource/montserrat/files/montserrat-latin-700-normal.woff2', name: 'Montserrat' },
  { id: 'josefin', label: 'Licht', family: '"Josefin Sans", sans-serif', weight: 300, file: '@fontsource/josefin-sans/files/josefin-sans-latin-300-normal.woff2', name: 'Josefin Sans' },
  { id: 'oswald', label: 'Smal', family: '"Oswald", sans-serif', weight: 600, file: '@fontsource/oswald/files/oswald-latin-600-normal.woff2', name: 'Oswald' },
  { id: 'anton', label: 'Krachtig', family: '"Anton", sans-serif', weight: 400, file: '@fontsource/anton/files/anton-latin-400-normal.woff2', name: 'Anton' },
  { id: 'script', label: 'Sierlijk', family: '"Great Vibes", cursive', weight: 400, file: '@fontsource/great-vibes/files/great-vibes-latin-400-normal.woff2', name: 'Great Vibes' },
  { id: 'handschrift', label: 'Handschrift', family: '"Dancing Script", cursive', weight: 700, file: '@fontsource/dancing-script/files/dancing-script-latin-700-normal.woff2', name: 'Dancing Script' },
  { id: 'playfair', label: 'Elegant', family: '"Playfair Display", serif', weight: 700, file: '@fontsource/playfair-display/files/playfair-display-latin-700-normal.woff2', name: 'Playfair Display' },
  { id: 'cormorant', label: 'Tijdloos', family: '"Cormorant Garamond", serif', weight: 500, file: '@fontsource/cormorant-garamond/files/cormorant-garamond-latin-500-normal.woff2', name: 'Cormorant Garamond' },
  { id: 'italiana', label: 'Verfijnd', family: '"Italiana", serif', weight: 400, file: '@fontsource/italiana/files/italiana-latin-400-normal.woff2', name: 'Italiana' },
  { id: 'archivo', label: 'Stevig', family: '"Archivo Black", sans-serif', weight: 400, file: '@fontsource/archivo-black/files/archivo-black-latin-400-normal.woff2', name: 'Archivo Black' },
  { id: 'speels', label: 'Speels', family: '"Pacifico", cursive', weight: 400, file: '@fontsource/pacifico/files/pacifico-latin-400-normal.woff2', name: 'Pacifico' },
];

export const FONT_IDS = PRINT_FONTS.map((f) => f.id);
export const fontById = (id) => PRINT_FONTS.find((f) => f.id === id) || PRINT_FONTS[0];
