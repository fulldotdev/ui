import { cn } from "cn"
import * as React from "react"

import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarImage,
} from "@/components/ui/avatar"
import { Heading } from "@/components/ui/heading"
import { Rating } from "@/components/ui/rating"
import {
  Section,
  type SectionAction,
  SectionActions,
  SectionContainer,
} from "@/components/ui/section"
import { Text } from "@/components/ui/text"

function Hero10({
  className,
  title,
  description,
  buttons,
  socialProof,
  image,
  ...props
}: React.ComponentProps<"section"> & {
  title: string
  description: string
  buttons?: SectionAction[]
  socialProof: {
    avatars: {
      image?: string
      initials: string
    }[]
    rating: number
    ratingLabel: string
    text: string
  }
  image: {
    src: string
    srcSet?: string
    width?: number
    height?: number
  }
}) {
  return (
    <Section
      className={cn("dark min-h-screen justify-start bg-background", className)}
      {...props}
    >
      <SectionContainer className="relative z-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
        <div className="flex flex-col gap-5">
          <Heading render={<h1 />} size="lg">
            {title}
          </Heading>
          <Text variant="lead" className="max-w-2xl text-foreground/80">
            {description}
          </Text>
        </div>
        <div className="flex shrink-0 flex-col gap-5">
          <SectionActions buttons={buttons} size="lg" className="*:w-full" />
          <div className="flex items-center gap-3">
            <AvatarGroup aria-hidden="true">
              {socialProof.avatars.map((avatar) => (
                <Avatar
                  key={avatar.initials}
                  className="size-11 ring ring-background"
                >
                  <AvatarImage src={avatar.image} alt="" />
                  <AvatarFallback>{avatar.initials}</AvatarFallback>
                </Avatar>
              ))}
            </AvatarGroup>
            <div className="flex flex-col gap-0.5">
              <Rating
                value={socialProof.rating}
                aria-label={socialProof.ratingLabel}
              />
              <span className="text-xs text-muted-foreground">
                {socialProof.text}
              </span>
            </div>
          </div>
        </div>
      </SectionContainer>
      <div className="pointer-events-none absolute inset-0 bg-background mask-y-from-0% mask-y-to-100%">
        <img
          src={image.src}
          srcSet={image.srcSet}
          alt=""
          width={image.width}
          height={image.height}
          sizes="100vw"
          loading="eager"
          fetchPriority="high"
          className="size-full object-cover opacity-75"
        />
      </div>
    </Section>
  )
}

export { Hero10 }
