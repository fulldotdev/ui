import * as React from "react"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import {
  Section,
  type SectionAction,
  SectionActions,
  SectionContainer,
  SectionTitle,
} from "@/components/ui/section"

function Faqs2({
  title,
  description,
  faqs,
  buttons,
  ...props
}: React.ComponentProps<"section"> & {
  title: string
  description: string
  faqs: {
    id: string
    question: string
    answer: string
  }[]
  buttons?: SectionAction[]
}) {
  return (
    <Section {...props}>
      <SectionContainer>
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] lg:gap-16">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <SectionTitle>{title}</SectionTitle>
            <p className="mt-4 text-base leading-relaxed text-balance text-muted-foreground">
              {description}
            </p>
            <SectionActions buttons={buttons} size="lg" className="mt-8" />
          </div>
          <div>
            <Accordion>
              {faqs.map((item) => (
                <AccordionItem key={item.id} value={item.id}>
                  <AccordionTrigger>{item.question}</AccordionTrigger>
                  <AccordionContent>{item.answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </SectionContainer>
    </Section>
  )
}

export { Faqs2 }
