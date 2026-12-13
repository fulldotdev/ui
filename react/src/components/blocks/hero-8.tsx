import * as React from "react"

import { Heading } from "@/components/ui/heading"
import {
  Section,
  type SectionAction,
  SectionActions,
  SectionContainer,
} from "@/components/ui/section"
import { Text } from "@/components/ui/text"

function Hero8({
  title,
  description,
  buttons,
  image,
  ...props
}: React.ComponentProps<"section"> & {
  title: string
  description: string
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
      <SectionContainer className="grid gap-12 lg:grid-cols-[1fr_3fr] lg:items-center lg:gap-0">
        <div className="flex flex-col gap-6 lg:pr-12">
          <div className="flex flex-col gap-4">
            <Heading render={<h1 />} size="lg">
              {title}
            </Heading>
            <Text variant="lead">{description}</Text>
          </div>
          <SectionActions buttons={buttons} size="lg" />
        </div>
        <img
          src={image.src}
          srcSet={image.srcSet}
          alt={image.alt}
          width={image.width}
          height={image.height}
          sizes="(min-width: 80rem) 936px, (min-width: 64rem) 75vw, 100vw"
          loading="eager"
          fetchPriority="high"
          className="aspect-[4/3] w-full rounded-xl border object-cover"
        />
      </SectionContainer>
    </Section>
  )
}

export { Hero8 }
