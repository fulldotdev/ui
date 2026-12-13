import { cn } from "cn"
import * as React from "react"

function Container({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="container"
      className={cn(
        "relative mx-auto w-full max-w-[var(--container,var(--container-7xl))] px-[var(--gutter,--spacing(4))]",
        className
      )}
      {...props}
    />
  )
}

export { Container }
