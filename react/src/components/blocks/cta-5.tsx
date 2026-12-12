import { CheckIcon } from "lucide-react"
import * as React from "react"

import { placeholderImage } from "@/lib/placeholder-image"
import {
  Section,
  type SectionAction,
  SectionActions,
  SectionContainer,
  SectionTitle,
} from "@/components/ui/section"

function Cta5({
  title,
  description,
  features,
  buttons,
  image = { ...placeholderImage, alt: "" },
  ...props
}: React.ComponentProps<"section"> & {
  title: string
  description: string
  features: string[]
  buttons?: SectionAction[]
  image?: {
    src: string
    srcSet?: string
    alt: string
    width?: number
    height?: number
  }
}) {
  return (
    <Section {...props}>
      <SectionContainer className="grid gap-12 lg:grid-cols-2 lg:items-center">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-4">
            <SectionTitle className="leading-[1.1]">{title}</SectionTitle>
            <p className="text-lg leading-relaxed text-muted-foreground">
              {description}
            </p>
          </div>
          {features.length > 0 && (
            <ul className="flex flex-col gap-3">
              {features.map((feature) => (
                <li key={feature} className="flex items-start gap-3 text-sm">
                  <CheckIcon className="mt-0.5 size-4 shrink-0 text-primary" />
                  {feature}
                </li>
              ))}
            </ul>
          )}
          <SectionActions
            buttons={buttons}
            size="lg"
            secondaryVariant="outline"
          />
        </div>
        <img
          src={image.src}
          srcSet={image.srcSet}
          alt={image.alt}
          width={image.width}
          height={image.height}
          sizes="(min-width: 80rem) 600px, (min-width: 64rem) 50vw, 100vw"
          loading="lazy"
          decoding="async"
          className="aspect-[4/3] w-full rounded-xl border object-cover"
        />
      </SectionContainer>
    </Section>
  )
}

export { Cta5 }
