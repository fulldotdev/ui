import { cn } from "cn"
import { CheckIcon } from "lucide-react"
import * as React from "react"

import { Heading } from "@/components/ui/heading"
import {
  Section,
  type SectionAction,
  SectionActions,
  SectionContainer,
} from "@/components/ui/section"
import { Text } from "@/components/ui/text"

function Hero4({
  className,
  title,
  description,
  features,
  buttons,
  image,
  ...props
}: React.ComponentProps<"section"> & {
  title: string
  description: string
  features: string[]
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
        "dark min-h-screen justify-center bg-background text-foreground",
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
        <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2">
          {features.map((feature) => (
            <li key={feature} className="flex items-start gap-2 text-sm">
              <CheckIcon className="mt-0.5 size-4 shrink-0 text-primary" />
              {feature}
            </li>
          ))}
        </ul>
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

export { Hero4 }
