import React, { useEffect, useId, useRef, useState } from "react"
import cn from "classnames"
import { FiX } from "react-icons/fi"
import { focusRing } from "@/components/blog/shared"
import { MAX_MESSAGE_LENGTH, ReactionId, REACTIONS } from "@/data/feedback"

type Status = "editing" | "sending" | "sent"

const labelClass = "font-display text-[16px] leading-[1.5] font-medium text-ink"
const textClass =
  "font-body text-[16px] leading-[26px] md:text-[17px] md:leading-[27px] md:tracking-[-0.09px]"

interface FeedbackDialogProps {
  isOpen: boolean
  onClose: () => void
}

/*
  Feedback modal (design/portfolio.pen → Components & assets → Feedback modal,
  shown on Live Site (Home)). A native modal <dialog>: it keeps focus inside and
  gives it back to Share feedback when it closes. The form is swapped for a thank
  you once the feedback is saved. Closing keeps what was typed until then.
*/
const FeedbackDialog = ({ isOpen, onClose }: FeedbackDialogProps) => {
  const id = useId()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  /** Whether the press began on the scrim, not on text dragged out to it. */
  const pressedScrim = useRef(false)
  const [message, setMessage] = useState("")
  const [reaction, setReaction] = useState<ReactionId>()
  const [status, setStatus] = useState<Status>("editing")
  const [error, setError] = useState("")

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || dialog.open === isOpen) return
    if (isOpen) dialog.showModal()
    else dialog.close()
  }, [isOpen])

  // The button that had focus is gone, and this reads the result out.
  useEffect(() => {
    if (status === "sent") titleRef.current?.focus()
  }, [status])

  const close = () => {
    onClose()
    setError("")
    if (status === "sent") setStatus("editing")
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (status === "sending") return
    if (!message.trim() && !reaction) {
      setError("Write your thoughts or pick an impression first.")
      return
    }

    setError("")
    setStatus("sending")
    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          reaction,
          page: window.location.pathname,
        }),
      })
      if (!response.ok) throw new Error()

      setMessage("")
      setReaction(undefined)
      setStatus("sent")
    } catch {
      setError("Your feedback wasn't sent. Please try again.")
      setStatus("editing")
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={`${id}-title`}
      // Escape. Also when the browser closes it by itself.
      onClose={close}
      onPointerDown={event => {
        pressedScrim.current = event.target === event.currentTarget
      }}
      onClick={event => {
        // The content covers the dialog, so only the scrim is the dialog itself.
        if (pressedScrim.current && event.target === event.currentTarget) close()
      }}
      className="m-auto max-h-[calc(100dvh-48px)] w-[calc(100%-48px)] max-w-[560px] overflow-y-auto overscroll-contain border border-ink bg-white text-ink backdrop:bg-ink/70"
    >
      {isOpen && (
        <div className="flex flex-col gap-6 px-6 pt-5 pb-7 md:gap-7 md:px-8 md:pt-7 md:pb-9">
          <div className="flex items-center justify-between gap-4">
            <h2
              ref={titleRef}
              id={`${id}-title`}
              tabIndex={-1}
              className="font-display text-[22px] leading-[28px] font-bold tracking-[-0.28px] outline-none md:text-[28px] md:leading-[35px]"
            >
              {status === "sent" ? "Feedback sent" : "Feedback"}
            </h2>
            <button
              type="button"
              aria-label="Close"
              onClick={close}
              className={cn(
                "flex size-11 shrink-0 cursor-pointer items-center justify-center border border-semi-transparent-grey transition-colors hover:border-ink",
                focusRing,
              )}
            >
              <FiX aria-hidden size={20} />
            </button>
          </div>

          {status === "sent" ? (
            <p className={cn(textClass, "text-neutral-gray")}>
              Thank you for taking the time to write. Your message will help me
              improve this site.
            </p>
          ) : (
            <form onSubmit={submit} className="contents">
              <p className={cn(textClass, "text-neutral-gray")}>
                Found something broken, or have an idea for the site? Tell me
                about it.
              </p>

              <div className="flex flex-col gap-2">
                <label htmlFor={`${id}-message`} className={labelClass}>
                  Thoughts
                </label>
                <textarea
                  id={`${id}-message`}
                  value={message}
                  maxLength={MAX_MESSAGE_LENGTH}
                  onChange={event => setMessage(event.target.value)}
                  placeholder="For example: the blog search is hard to use on my phone"
                  className={cn(
                    textClass,
                    "h-40 min-h-24 w-full resize-y rounded-none border border-semi-transparent-grey bg-white p-4 text-ink placeholder:text-neutral-gray placeholder:opacity-100 md:h-44",
                    focusRing,
                  )}
                />
              </div>

              <fieldset className="min-w-0 border-0">
                <legend className={cn(labelClass, "mb-3")}>
                  What&apos;s your impression?
                </legend>
                <div className="flex">
                  {REACTIONS.map(({ id: value, emoji, label }) => (
                    <label
                      key={value}
                      className="relative flex min-w-0 flex-1 cursor-pointer flex-col items-center gap-1 border-b-2 border-transparent pb-1 text-center font-body text-[12px] leading-[1.5] text-neutral-gray hover:text-ink has-checked:border-ink has-checked:font-bold has-checked:text-ink has-focus-visible:outline-2 has-focus-visible:outline-dark-teal"
                    >
                      <input
                        type="radio"
                        name={`${id}-reaction`}
                        value={value}
                        checked={reaction === value}
                        onChange={() => setReaction(value)}
                        className="absolute inset-0 cursor-pointer appearance-none opacity-0"
                      />
                      <span
                        aria-hidden="true"
                        className="h-[52px] text-[37px] leading-[52px] font-normal"
                      >
                        {emoji}
                      </span>
                      {label}
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="flex flex-col gap-3">
                <p
                  role="alert"
                  className="font-body text-[15px] leading-[1.5] font-medium text-ink empty:hidden"
                >
                  {error}
                </p>
                <button
                  type="submit"
                  aria-disabled={status === "sending"}
                  className={cn(
                    "h-[52px] w-full cursor-pointer bg-ink px-[26px] font-display text-[16px] font-medium text-white transition-colors hover:bg-ink/85 aria-disabled:cursor-wait aria-disabled:bg-ink/60 md:w-fit",
                    focusRing,
                  )}
                >
                  {status === "sending" ? "Sending…" : "Submit feedback"}
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </dialog>
  )
}

export default FeedbackDialog
