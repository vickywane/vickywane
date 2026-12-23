"use client"

import React, { useEffect, useRef } from "react"
import cn from "classnames"

interface FullScreenDialogProps {
  isOpen: boolean
  /** Escape, or the window growing to the desktop layout. */
  onClose: () => void
  label: string
  className?: string
  children: React.ReactNode
}

/**
 * Covers the screen below the desktop layout (filters and search). A native
 * modal <dialog>: it sits above the sticky header, traps focus, and returns
 * focus to the button that opened it.
 */
const FullScreenDialog = ({
  isOpen,
  onClose,
  label,
  className,
  children,
}: FullScreenDialogProps) => {
  const ref = useRef<HTMLDialogElement>(null)

  // Layout effect timing: iOS only raises the keyboard for a field focused
  // while the tap is still being handled.
  React.useLayoutEffect(() => {
    const dialog = ref.current
    if (!dialog || dialog.open === isOpen) return
    if (isOpen) {
      dialog.showModal()
      dialog.querySelector<HTMLElement>("[data-autofocus]")?.focus()
    } else {
      dialog.close()
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    const desktop = window.matchMedia("(min-width: 1024px)")
    const onChange = () => desktop.matches && onClose()

    desktop.addEventListener("change", onChange)
    return () => desktop.removeEventListener("change", onChange)
  }, [isOpen, onClose])

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={event => {
        event.preventDefault()
        onClose()
      }}
      className={cn(
        "m-0 h-dvh max-h-none w-full max-w-none flex-col bg-white text-ink open:flex",
        className,
      )}
    >
      {children}
    </dialog>
  )
}

export default FullScreenDialog
