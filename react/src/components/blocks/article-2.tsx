import * as React from "react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Heading } from "@/components/ui/heading"
import { Section, SectionContainer } from "@/components/ui/section"
import { Text } from "@/components/ui/text"

function Article2({
  title,
  description,
  author,
  image,
  children,
  ...props
}: React.ComponentProps<"section"> & {
  title: string
  description: string
  author: {
    image?: string
    initials: string
    name: string
    date: string
    readingTime: string
  }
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
      <SectionContainer className="max-w-2xl">
        <article className="flex flex-col gap-8">
          <header className="flex flex-col items-center gap-6 text-center">
            <div className="flex flex-col gap-4">
              <Heading render={<h1 />} size="lg" className="leading-tight">
                {title}
              </Heading>
              <Text variant="lead" className="leading-8">
                {description}
              </Text>
            </div>
            <div className="flex items-center gap-3">
              <Avatar size="lg" aria-hidden="true">
                <AvatarImage src={author.image} alt="" />
                <AvatarFallback>{author.initials}</AvatarFallback>
              </Avatar>
              <div className="flex flex-col text-left">
                <p className="text-sm font-medium">
                  {author.name}{" "}
                  <span className="font-normal text-muted-foreground">
                    &middot; {author.date}
                  </span>
                </p>
                <p className="text-xs text-muted-foreground">
                  {author.readingTime}
                </p>
              </div>
            </div>
          </header>
          <img
            src={image.src}
            srcSet={image.srcSet}
            alt={image.alt}
            width={image.width}
            height={image.height}
            sizes="(min-width: 42rem) 42rem, 100vw"
            loading="eager"
            fetchPriority="high"
            className="aspect-[16/10] w-full rounded-xl object-cover"
          />
          <div className="flex flex-col gap-6 text-base leading-8">
            {children}
          </div>
        </article>
      </SectionContainer>
    </Section>
  )
}

export { Article2 }
