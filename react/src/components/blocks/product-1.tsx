import * as React from "react"

import { Badge } from "@/components/ui/badge"
import { Heading } from "@/components/ui/heading"
import { Price, PriceUnit, PriceValue } from "@/components/ui/price"
import {
  Section,
  type SectionAction,
  SectionActions,
  SectionContainer,
} from "@/components/ui/section"
import { Text } from "@/components/ui/text"

function Product1({
  badge,
  title,
  description,
  image,
  price,
  locale,
  discountLabel,
  note,
  buttons,
  ...props
}: React.ComponentProps<"section"> & {
  badge: string
  title: string
  description: string
  image: {
    src: string
    srcSet?: string
    alt: string
    width?: number
    height?: number
  }
  price: {
    value: number
    compareAt?: number
    currency: string
    unit: string
  }
  locale?: string
  discountLabel?: string
  note: string
  buttons?: SectionAction[]
}) {
  return (
    <Section {...props}>
      <SectionContainer className="grid gap-8 lg:grid-cols-2 lg:items-center">
        <img
          src={image.src}
          srcSet={image.srcSet}
          alt={image.alt}
          width={image.width}
          height={image.height}
          sizes="(min-width: 80rem) 608px, (min-width: 64rem) 50vw, 100vw"
          loading="eager"
          fetchPriority="high"
          className="aspect-[16/11] w-full rounded-lg object-cover"
        />
        <div className="flex flex-col gap-5">
          <Badge variant="secondary" className="w-fit">
            {badge}
          </Badge>
          <Heading render={<h1 />} size="lg">
            {title}
          </Heading>
          <Text variant="lead" className="leading-8">
            {description}
          </Text>
          <Price>
            <PriceValue
              price={price.value}
              compareAt={price.compareAt}
              currency={price.currency}
              locale={locale}
              discountLabel={discountLabel}
            />
            <PriceUnit>{price.unit}</PriceUnit>
          </Price>
          <p className="border-y py-4 text-sm leading-7">{note}</p>
          <SectionActions buttons={buttons} secondaryVariant="outline" />
        </div>
      </SectionContainer>
    </Section>
  )
}

export { Product1 }
