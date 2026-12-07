"use client"

import * as React from "react"
import { cn } from "cn"
import { PlayIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"

// YouTube watch, short and share links become privacy-enhanced embeds.
function getEmbedSrc(value?: string) {
  if (!value) return undefined
  try {
    const url = new URL(value)
    const host = url.hostname.replace(/^www\./, "")
    let id: string | null | undefined
    if (host === "youtube.com" && url.pathname === "/watch") {
      id = url.searchParams.get("v")
    } else if (host === "youtube.com" && url.pathname.startsWith("/shorts/")) {
      id = url.pathname.split("/")[2]
    } else if (host === "youtu.be") {
      id = url.pathname.slice(1)
    }
    return id ? `https://www.youtube-nocookie.com/embed/${id}` : undefined
  } catch {
    return undefined
  }
}

// With a poster as children, the page loads no player until someone clicks.
// Without script, or with a modifier key, the poster opens the video on YouTube.
function Video({
  className,
  src,
  title = "Embedded video",
  allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share",
  allowFullScreen = true,
  playLabel = "Play video",
  children,
  ...props
}: React.ComponentProps<"iframe"> & { playLabel?: string }) {
  const [playing, setPlaying] = React.useState(false)
  const embedSrc = getEmbedSrc(src)
  if (!embedSrc) return null
  const frameClassName = cn(
    "cn-video w-full",
    src?.includes("/shorts/") ? "aspect-9/16 max-w-xs" : "aspect-video",
    className
  )
  if (!children) {
    return (
      <iframe
        data-slot="video"
        src={embedSrc}
        title={title}
        allow={allow}
        allowFullScreen={allowFullScreen}
        className={frameClassName}
        {...props}
      />
    )
  }
  return (
    <div
      data-slot="video"
      className={cn("relative overflow-hidden", frameClassName)}
    >
      {playing ? (
        <iframe
          ref={(node) => node?.focus()}
          src={`${embedSrc}?autoplay=1&playsinline=1`}
          title={title}
          allow={allow}
          allowFullScreen={allowFullScreen}
          className="absolute inset-0 size-full"
          {...props}
        />
      ) : (
        <a
          data-slot="video-poster"
          href={src}
          target="_blank"
          rel="noreferrer"
          aria-label={`${playLabel}: ${title}`}
          className="group/video absolute inset-0 block"
          onClick={(event) => {
            if (
              event.ctrlKey ||
              event.metaKey ||
              event.shiftKey ||
              event.altKey
            )
              return
            event.preventDefault()
            setPlaying(true)
          }}
        >
          {children}
          <span
            data-slot="button"
            aria-hidden="true"
            className={cn(
              buttonVariants({ variant: "outline", size: "icon-lg" }),
              "absolute top-1/2 left-1/2 -translate-1/2"
            )}
          >
            <PlayIcon />
          </span>
        </a>
      )}
    </div>
  )
}

export { Video }
