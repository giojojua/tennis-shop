// Brand colour names → swatch colours. These are product colours (brand constants),
// not theme colours, so they're the same in light and dark mode.
const HEX: Record<string, string> = {
  anthracite: "#3a3d40", aqua: "#3fc1c9", ash: "#b9b7b0", aubergine: "#4b2a45", aurora: "#7fd6c2", "aurora green": "#5fc9a0",
  black: "#151515", "black ii": "#151515", blonde: "#e9d6a6", bloom: "#f2a7c3", blue: "#2f6fd6", bluebell: "#6c8fd9", "blush pink": "#f1c3c6",
  bone: "#e6dfcf", "bright rose": "#f05a8a", bronze: "#a8703a", brook: "#7fa7c4", brown: "#6b4a33", "camo green": "#5f6b45", cantaloupe: "#f6a96b",
  carbon: "#2c2e30", celeste: "#a8d8ea", chalk: "#eeeae0", chambray: "#8aa6c9", cherry: "#b3173b", "cherry tomato": "#e8462f", cobalt: "#1f4fbf",
  cream: "#f1e8d2", crimson: "#c8102e", "dark aubergine": "#3a1f35", "dark blue": "#1f3366", "dark cobalt": "#1a3d8f", "dark neptune": "#1f4a5c",
  "dash grey": "#c9c9c4", dew: "#cfe8dc", "digital sakura": "#f4a3c0", doe: "#c7a98a", "dusty mauve": "#b88a98", eclipse: "#2b2d42", evergreen: "#1f4d3a",
  flurry: "#e9eef2", fog: "#c9ccce", "foggy teal": "#6f9a98", frost: "#dfe9ee", "frozen purple": "#b9a7d6", garden: "#6f9a5c", glacier: "#cfe3ec",
  gold: "#d4a531", grain: "#e0cfa8", graphite: "#4a4d50", green: "#2f9e5b", greige: "#cfc8bb", grenadine: "#e8505b", grey: "#9a9da0",
  "grey blue": "#7d8fa3", gunmetal: "#53585d", "halo mint": "#bfe9d4", "independence blue": "#2b3a67", indigo: "#3b3f8f", iron: "#6f7275",
  ironclad: "#5b5e60", ivory: "#f3eedd", jay: "#4f7fc0", khaki: "#b8ad84", lemon: "#f4e04d", "light blue": "#9cc7ea", "light ube": "#c9b8e6",
  lime: "#c6e83a", linen: "#ece3d1", "lucid blue": "#2f7fe0", "lucid ray blue": "#3d8be8", magenta: "#d0258b", magnet: "#4d4f52", magnolia: "#f1e9dc",
  maroon: "#6b1f2e", mauve: "#b391a8", midnight: "#1d2340", mineral: "#8fa6a3", mint: "#a8e6c8", morganite: "#f0c9c0", muscadine: "#5c2747",
  "ne blue": "#2f6fd6", navy: "#1c2a4a", neem: "#7d8f5a", neptune: "#2f7f99", "night sky": "#1d2338", "oasis green": "#53b89a", oat: "#ddd0b4",
  oatmeal: "#ddd0b4", oatmilk: "#e4dccb", oats: "#e4dccb", "off white": "#f1efe8", orange: "#f2701f", oyster: "#d8d2c4", pearl: "#ece8e1",
  pink: "#f28cb1", "pink smoke": "#e3c0c4", pistachio: "#bcd99a", platinum: "#d9dadb", "prism gold": "#d9b13b", "pure silver": "#c4c7ca",
  purple: "#7a4fc2", red: "#d7262e", rock: "#9b958c", rose: "#e98aa0", saffron: "#f3b23b", sail: "#efe9da", sakura: "#f6bfd0", sand: "#d9c7a3",
  sienna: "#a0522d", silver: "#c0c3c6", sky: "#8fc4ea", "sky blue": "#8fc4ea", "smokey blue": "#6f86a0", "soft oat": "#e7dcc6",
  "solar turbo": "#f15a24", steam: "#e4e6e7", "steel grey": "#7b8085", storm: "#5e6870", "taro purple": "#a58bc7", "team red": "#c8102e",
  "tent green": "#4f6b4a", thistle: "#c7b2d6", turbo: "#f26b3a", "vintage khaki": "#a99c74", violet: "#7f4fd0", volt: "#d8f028",
  "volt energy": "#d8f028", wash: "#c7d4e0", white: "#ffffff", "wide white": "#ffffff", yellow: "#f6d02f", infrared: "#f04b4b",
  "ocean blue": "#2a6fb0", amber: "#d99a2b", "blast blue": "#1f6fd6",
};

const FALLBACK = "#9a9da0";

/** Swatch colours for a colour name like "White/Volt Energy": one per part, at most two. */
export function swatch(colour: string): string[] {
  return colour
    .split(/\s*[/+]\s*/)
    .slice(0, 2)
    .map((part) => {
      const words = part.toLowerCase().trim();
      if (HEX[words]) return HEX[words];
      // "Lucid Ray Blue" → try the longest known ending, then any known word
      const list = words.split(/\s+/);
      for (let i = 1; i < list.length; i++) if (HEX[list.slice(i).join(" ")]) return HEX[list.slice(i).join(" ")];
      return list.map((w) => HEX[w]).find(Boolean) ?? FALLBACK;
    });
}

/** Colour words that can end a bag or string name ("Team 6 Pack Navy", "4G 16L 1.25 Set Black"). */
export function trailingColour(name: string): { base: string; colour: string } | undefined {
  const words = name.split(" ");
  for (let n = Math.min(3, words.length - 1); n >= 1; n--) {
    const colour = words.slice(-n).join(" ");
    if (HEX[colour.toLowerCase()] && !/^\d/.test(colour)) return { base: words.slice(0, -n).join(" "), colour };
  }
  return undefined;
}
