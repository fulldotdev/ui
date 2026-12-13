import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import * as React from "react"

import { buttonVariants } from "@/components/ui/button"
import { Container } from "@/components/ui/container"
import { Heading } from "@/components/ui/heading"
import { Text } from "@/components/ui/text"

const sectionVariants = cva("cn-section relative flex scroll-mt-12 flex-col", {
  variants: {
    variant: {
      default: "w-full bg-background",
      floating:
        "cn-section-variant-floating mx-auto w-[calc(100%-2*var(--gutter,--spacing(4)))] max-w-[calc(var(--container,var(--container-7xl))-2*var(--gutter,--spacing(4)))] overflow-hidden",
    },
  },
  defaultVariants: {
    variant: "default",
  },
})

function Section({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"section"> & VariantProps<typeof sectionVariants>) {
  return (
    <section
      data-slot="section"
      data-variant={variant}
      className={cn(sectionVariants({ variant }), className)}
      {...props}
    />
  )
}

// Keep existing imports and site selectors on the shared primitives.
function SectionContainer(props: React.ComponentProps<"div">) {
  return <Container data-slot="section-container" {...props} />
}

function SectionTitle(props: React.ComponentProps<typeof Heading>) {
  return <Heading data-slot="section-title" {...props} />
}

function SectionDescription(props: React.ComponentProps<"p">) {
  return <Text variant="lead" data-slot="section-description" {...props} />
}

type SectionAction = {
  label: string
  href: string
}

type ActionVariants = VariantProps<typeof buttonVariants>

function SectionActions({
  className,
  buttons,
  size = "default",
  variant = "default",
  secondaryVariant = "secondary",
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  buttons?: SectionAction[]
  size?: "xs" | "sm" | "default" | "lg"
  variant?: ActionVariants["variant"]
  secondaryVariant?: ActionVariants["variant"]
}) {
  if (!buttons?.length) return null

  return (
    <div
      data-slot="section-actions"
      className={cn("flex max-w-full min-w-0 flex-wrap gap-3", className)}
      {...props}
    >
      {buttons.map(({ href, label }, index) => {
        const buttonVariant = index === 0 ? variant : secondaryVariant
        return (
          <a
            key={href + label}
            href={href}
            data-slot="button"
            data-variant={buttonVariant}
            data-size={size}
            className={cn(
              buttonVariants({ variant: buttonVariant, size }),
              "min-h-fit max-w-full py-1 text-center wrap-anywhere whitespace-normal"
            )}
          >
            {label}
          </a>
        )
      })}
    </div>
  )
}

export {
  Section,
  type SectionAction,
  SectionActions,
  SectionContainer,
  SectionDescription,
  SectionTitle,
  sectionVariants,
}
