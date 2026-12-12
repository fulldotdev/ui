import { cn } from "cn"
import * as React from "react"

import {
  Section,
  type SectionAction,
  SectionActions,
  SectionContainer,
} from "@/components/ui/section"

function Hero12({
  className,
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
    <Section className={cn("gap-8 pt-8", className)} {...props}>
      <SectionContainer className="flex flex-col gap-8 border-y py-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <h1 className="max-w-xl font-heading text-2xl leading-[1.2] font-semibold tracking-tight text-balance text-foreground sm:text-3xl">
            {title}
          </h1>
          <p className="max-w-md text-base leading-relaxed text-balance text-muted-foreground">
            {description}
          </p>
          <SectionActions buttons={buttons} />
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
          loading="eager"
          fetchPriority="high"
          className="aspect-video w-full rounded-xl border object-cover"
        />
      </SectionContainer>
    </Section>
  )
}

export { Hero12 }
