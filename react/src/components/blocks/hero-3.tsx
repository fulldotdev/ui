import { cn } from "cn"
import * as React from "react"

import { Heading } from "@/components/ui/heading"
import {
  Section,
  type SectionAction,
  SectionActions,
  SectionContainer,
} from "@/components/ui/section"
import { Text } from "@/components/ui/text"

function Hero3({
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
    width?: number
    height?: number
  }
}) {
  return (
    <Section
      className={cn(
        "dark min-h-[80vh] justify-center bg-background",
        className
      )}
      {...props}
    >
      <SectionContainer className="relative z-10 flex flex-col items-center gap-8 text-center">
        <Heading render={<h1 />} size="xl" className="max-w-4xl">
          {title}
        </Heading>
        <Text variant="lead" className="max-w-2xl text-foreground/80">
          {description}
        </Text>
        <SectionActions
          buttons={buttons}
          size="lg"
          className="justify-center"
        />
      </SectionContainer>
      <div className="pointer-events-none absolute inset-0 bg-background">
        <img
          src={image.src}
          srcSet={image.srcSet}
          alt=""
          width={image.width}
          height={image.height}
          sizes="100vw"
          loading="eager"
          fetchPriority="high"
          className="size-full object-cover opacity-50"
        />
      </div>
    </Section>
  )
}

export { Hero3 }
