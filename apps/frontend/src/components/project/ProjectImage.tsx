"use client"

import React from "react"
import Image, { ImageProps } from "next/image"
import { assetLoader } from "./cloudinary"
import { CloudinaryAsset } from "./project"

/** A Cloudinary image, or a video's first frame, in the size the screen needs. */
const ProjectImage = ({
  asset,
  alt,
  ...rest
}: { asset: CloudinaryAsset } & Omit<ImageProps, "src" | "loader">) => (
  <Image
    {...rest}
    alt={alt}
    src={asset.publicId}
    loader={assetLoader(asset)}
  />
)

export default ProjectImage
