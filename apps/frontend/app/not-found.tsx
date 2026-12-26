import React from "react"
import Footer from "@/components/Footer"
import { getFooterContent } from "@/data/siteSettings"

const NotFound = async () => {
  const footerContent = await getFooterContent()

  return (
    // The message is short, so this keeps the footer at the bottom.
    <div className="flex min-h-dvh flex-col justify-between">
      <h1 style={{ color: "black" }}>
        {" "}
        The page you are trying to view is not available.{" "}
      </h1>
      <Footer content={footerContent} />
    </div>
  )
}

export default NotFound
