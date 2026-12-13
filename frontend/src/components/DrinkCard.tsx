import { useState } from "react"
import { useTranslation } from "react-i18next"
import toast from "react-hot-toast"
import { type Drink, MAX_QUANTITY, orderLabel } from "../../../shared/drinks"
import QuantityStepper from "./QuantityStepper"

interface Props {
  drink: Drink
  onAdd: (label: string, quantity: number) => boolean
}

export default function DrinkCard({ drink, onAdd }: Props) {
  const { t } = useTranslation()
  const [quantity, setQuantity] = useState(1)
  const [virgin, setVirgin] = useState(false)
  const [variantKey, setVariantKey] = useState<string>()

  const variant = drink.variants?.find((v) => v.key === variantKey)
  const ingredientsKey = drink.variants
    ? variant && `drinks.${drink.key}.variants.${variant.key}.ingredients`
    : `drinks.${drink.key}.ingredients`
  const ingredients = ingredientsKey ? (t(ingredientsKey, { returnObjects: true }) as unknown) : null

  const add = () => {
    if (drink.variants && !variant) {
      toast.error(t("chooseVariant"))
      return
    }
    if (onAdd(orderLabel(drink, variant, virgin), quantity)) setQuantity(1)
  }

  return (
    <article className="card flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-md">
      <div
        className="relative flex h-36 items-center justify-center"
        style={{ backgroundImage: `linear-gradient(to bottom right, ${drink.colors[0]}, ${drink.colors[1]})` }}
      >
        {drink.image ? (
          <img src={drink.image} alt={drink.name} className="h-full w-full object-cover" />
        ) : (
          <span className="text-6xl drop-shadow-sm" aria-hidden>
            {drink.emoji}
          </span>
        )}
        {(drink.hasVirgin || drink.category === "shot") && (
          <span className="absolute left-3 top-3 rounded-full bg-white/80 px-2.5 py-0.5 text-xs font-semibold text-stone-700 backdrop-blur">
            {drink.category === "shot" ? t("shots") : `🧃 ${t("virginLabel")}`}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <h3 className="text-lg font-bold">{drink.name}</h3>
          <p className="text-sm text-stone-500">{t(`drinks.${drink.key}.description`)}</p>
        </div>

        {drink.hasVirgin && (
          <div className="flex gap-2">
            <button onClick={() => setVirgin(false)} className={!virgin ? "chip-on" : "chip-off"}>
              {t("alcoholicLabel")}
            </button>
            <button onClick={() => setVirgin(true)} className={virgin ? "chip-on" : "chip-off"}>
              {t("virginLabel")}
            </button>
          </div>
        )}

        {drink.variants && (
          <div className="flex flex-wrap gap-2">
            {drink.variants.map((v) => (
              <button key={v.key} onClick={() => setVariantKey(v.key)} className={v.key === variantKey ? "chip-on" : "chip-off"}>
                {t(`variants.${v.key}`)}
              </button>
            ))}
          </div>
        )}

        {Array.isArray(ingredients) && (
          <p className="text-xs leading-relaxed text-stone-500">
            <span className="font-semibold uppercase tracking-wide text-stone-400">{t("ingredients")}: </span>
            {ingredients.join(" · ")}
          </p>
        )}

        <div className="mt-auto flex items-center gap-3 pt-2">
          <QuantityStepper value={quantity} onChange={setQuantity} max={MAX_QUANTITY} />
          <button className="btn-primary flex-1" onClick={add}>
            {t("addToCart")}
          </button>
        </div>
      </div>
    </article>
  )
}
