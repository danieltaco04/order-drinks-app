// Drink menu and order types, shared by the web app (frontend/) and the phone app (mobile/).

export type Category = "cocktail" | "shot"

export interface Variant {
  key: string // i18n key under `variants.` and `drinks.<drink>.variants.`
  label: string // English label sent to the bartender
}

export interface Drink {
  key: string // i18n key under `drinks.`
  name: string
  category: Category
  /** Placeholder artwork: an emoji on a two-colour background. */
  emoji: string
  colors: [string, string]
  /** Optional photo URL that replaces the placeholder art. */
  image?: string
  hasVirgin?: boolean
  variants?: Variant[]
}

export interface CartItem {
  drink: string
  quantity: number
}

export interface OrderSummary {
  table: string
  name: string
  comment: string
  cart: CartItem[]
}

export const MAX_QUANTITY = 10

export const DRINKS: Drink[] = [
  { key: "sunsetSpritz", name: "Sunset Spritz", category: "cocktail", emoji: "🍹", colors: ["#fdba74", "#fb7185"], hasVirgin: true },
  { key: "mojito", name: "Mojito", category: "cocktail", emoji: "🌿", colors: ["#d9f99d", "#34d399"], hasVirgin: true },
  { key: "pinaColada", name: "Piña Colada", category: "cocktail", emoji: "🍍", colors: ["#fef08a", "#fbbf24"], hasVirgin: true },
  { key: "margarita", name: "Margarita", category: "cocktail", emoji: "🍋", colors: ["#ecfccb", "#fde047"] },
  { key: "martini", name: "Classic Martini", category: "cocktail", emoji: "🍸", colors: ["#e2e8f0", "#7dd3fc"] },
  {
    key: "ginTonic",
    name: "Signature G&T",
    category: "cocktail",
    emoji: "🥒",
    colors: ["#ccfbf1", "#67e8f9"],
    variants: [
      { key: "cucumberJuniper", label: "Cucumber & Juniper" },
      { key: "strawberryMint", label: "Strawberry & Mint" },
    ],
  },
  { key: "moscowMule", name: "Moscow Mule", category: "cocktail", emoji: "🫚", colors: ["#fde68a", "#fb923c"] },
  { key: "tequilaSunrise", name: "Tequila Sunrise", category: "cocktail", emoji: "🌅", colors: ["#fde047", "#f87171"] },
  { key: "babyGuinness", name: "Baby Guinness", category: "shot", emoji: "🥃", colors: ["#a8a29e", "#44403c"] },
]

/** Name sent to the bartender, e.g. "Signature G&T (Strawberry & Mint)" or "Mojito (Virgin)". */
export function orderLabel(drink: Drink, variant?: Variant, virgin?: boolean) {
  let label = drink.name
  if (variant) label += ` (${variant.label})`
  if (virgin) label += " (Virgin)"
  return label
}
