import * as React from "react"

import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarImage,
} from "@/components/ui/avatar"
import { Rating } from "@/components/ui/rating"
import {
  Section,
  type SectionAction,
  SectionActions,
  SectionContainer,
  SectionDescription,
  SectionTitle,
} from "@/components/ui/section"

function Cta1({
  title,
  description,
  buttons,
  socialProof,
  ...props
}: React.ComponentProps<"section"> & {
  title: string
  description: string
  buttons?: SectionAction[]
  socialProof?: {
    avatars: {
      image?: string
      initials: string
    }[]
    rating: number
    ratingLabel: string
    text: string
  }
}) {
  return (
    <Section variant="floating" {...props}>
      <SectionContainer className="flex flex-col items-center gap-8 text-center">
        {socialProof && (
          <div className="flex flex-col items-center gap-3">
            <AvatarGroup aria-hidden="true">
              {socialProof.avatars.map((avatar, index) => (
                <Avatar
                  key={avatar.initials + index}
                  className="size-11 ring ring-background"
                >
                  <AvatarImage src={avatar.image} alt="" />
                  <AvatarFallback>{avatar.initials}</AvatarFallback>
                </Avatar>
              ))}
            </AvatarGroup>
            <div className="flex items-center gap-2">
              <Rating
                value={socialProof.rating}
                aria-label={socialProof.ratingLabel}
              />
              <span className="text-sm text-muted-foreground">
                {socialProof.text}
              </span>
            </div>
          </div>
        )}
        <div className="flex max-w-2xl flex-col items-center gap-5">
          <SectionTitle className="leading-[1.1]">{title}</SectionTitle>
          <SectionDescription>{description}</SectionDescription>
        </div>
        <SectionActions
          buttons={buttons}
          size="lg"
          className="justify-center"
        />
      </SectionContainer>
    </Section>
  )
}

export { Cta1 }
