import * as React from "react"

import { Container } from "@/components/ui/container"
import { Heading } from "@/components/ui/heading"
import {
  Section,
  SectionActions,
  SectionContainer,
  SectionDescription,
  SectionTitle,
  sectionVariants,
} from "@/components/ui/section"
import { Text } from "@/components/ui/text"

function Example({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-sm font-medium text-muted-foreground">{title}</h2>
      <div className="flex flex-wrap items-start gap-4">{children}</div>
    </section>
  )
}

export default function Demo() {
  return (
    <div className="flex flex-col gap-10 py-6">
      <Example title="Default">
        <Section>
          <Container className="flex flex-col gap-4">
            <Heading>Studio visits</Heading>
            <Text variant="lead">Meet the artists behind the exhibition.</Text>
            <SectionActions
              buttons={[{ label: "Plan a visit", href: "#/ui/section" }]}
            />
          </Container>
        </Section>
      </Example>
      <Example title="Floating">
        <Section variant="floating">
          <SectionContainer className="flex flex-col gap-4">
            <SectionTitle render={<h3 />}>
              A quieter layout for long-form copy
            </SectionTitle>
            <SectionDescription>
              Floating sections frame a focused slice of content without
              changing the page width.
            </SectionDescription>
          </SectionContainer>
        </Section>
      </Example>
      <Example title="Variant classes on another element">
        <div className={sectionVariants({ variant: "floating" })}>
          <SectionContainer>
            <p className="text-sm text-muted-foreground">
              sectionVariants applies the section styling to any element.
            </p>
          </SectionContainer>
        </div>
      </Example>
    </div>
  )
}
