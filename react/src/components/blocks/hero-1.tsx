import * as React from "react"

import { Badge } from "@/components/ui/badge"
import { Heading } from "@/components/ui/heading"
import {
  Section,
  type SectionAction,
  SectionActions,
  SectionContainer,
  SectionDescription,
} from "@/components/ui/section"

function Hero1({
  title,
  description,
  badge,
  buttons,
  image,
  ...props
}: React.ComponentProps<"section"> & {
  title: string
  description: string
  badge?: {
    label: string
    href: string
  }
  buttons?: SectionAction[]
  image: {
    src: string
    srcSet?: string
    alt: string
    width?: number
    height?: number
  }
}) {
  return (
    <Section {...props}>
      <SectionContainer className="flex flex-col items-center gap-8 text-center">
        {badge && (
          <Badge render={<a href={badge.href} />} variant="secondary">
            {badge.label}
          </Badge>
        )}
        <Heading render={<h1 />} size="xl" className="max-w-4xl">
          {title}
        </Heading>
        <SectionDescription className="max-w-2xl">
          {description}
        </SectionDescription>
        <SectionActions
          buttons={buttons}
          size="lg"
          className="justify-center"
        />
      </SectionContainer>
      <SectionContainer>
        <img
          src={image.src}
          srcSet={image.srcSet}
          alt={image.alt}
          width={image.width}
          height={image.height}
          sizes="(min-width: 80rem) 80rem, 100vw"
          loading="eager"
          fetchPriority="high"
          className="aspect-video w-full rounded-xl border object-cover"
        />
      </SectionContainer>
    </Section>
  )
}

export { Hero1 }
