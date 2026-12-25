"use client"

import React from "react"
import Image, { ImageProps } from "next/image"
import { assetLoader } from "./cloudinary"
import { CloudinaryAsset } from "./project"

/**
 * A Cloudinary image, or a video's first frame, in the size the screen needs.
 * A picture on another site, given by its address, comes as it is.
 */
const ProjectImage = ({
  asset,
  alt,
  ...rest
}: { asset: CloudinaryAsset | string } & Omit<ImageProps, "src" | "loader">) =>
  typeof asset === "string" ? (
    <Image {...rest} alt={alt} src={asset} unoptimized />
  ) : (
    <Image
      {...rest}
      alt={alt}
      src={asset.publicId}
      loader={assetLoader(asset)}
    />
  )

export default ProjectImage
