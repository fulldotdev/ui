import * as React from "react"

import { placeholderImage } from "@/lib/placeholder-image"
import {
  Section,
  type SectionAction,
  SectionActions,
  SectionContainer,
  SectionDescription,
  SectionTitle,
} from "@/components/ui/section"

function Content3({
  title,
  description,
  buttons,
  image = { ...placeholderImage, alt: "" },
  ...props
}: React.ComponentProps<"section"> & {
  title: string
  description: string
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
      <SectionContainer className="flex flex-col gap-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <SectionTitle>{title}</SectionTitle>
            <SectionDescription className="mt-4">
              {description}
            </SectionDescription>
          </div>
          <SectionActions buttons={buttons} size="lg" />
        </div>
      </SectionContainer>
      <SectionContainer>
        <img
          src={image.src}
          srcSet={image.srcSet}
          alt={image.alt}
          width={image.width}
          height={image.height}
          sizes="(min-width: 80rem) 80rem, 100vw"
          loading="lazy"
          decoding="async"
          className="aspect-video w-full rounded-xl border object-cover"
        />
      </SectionContainer>
    </Section>
  )
}

export { Content3 }
