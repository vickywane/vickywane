import { ImageLoaderProps } from "next/image"
import { CloudinaryAsset } from "./project"

const CLOUDINARY = "https://res.cloudinary.com/dkfptto8m"

/** A picture at a width, never enlarged. For a video, its first frame. */
export const cloudinaryUrl = (
  { publicId, type }: CloudinaryAsset,
  width: number,
  format = "f_auto",
) =>
  type === "video"
    ? `${CLOUDINARY}/video/upload/so_0,c_limit,w_${width},${format},q_auto/${publicId}.jpg`
    : `${CLOUDINARY}/image/upload/c_limit,w_${width},${format},q_auto/${publicId}`

/** `next/image` loader for an asset. */
export const assetLoader =
  (asset: CloudinaryAsset) =>
  ({ width }: ImageLoaderProps) =>
    cloudinaryUrl(asset, width)
