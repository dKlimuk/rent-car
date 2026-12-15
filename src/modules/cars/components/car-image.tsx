import Image from "next/image";

const CAR_IMAGE_PLACEHOLDER = "/images/cars/placeholder.svg";

type CarImageProps = {
  src: string;
  alt: string;
  sizes: string;
};

export function CarImage({ src, alt, sizes }: CarImageProps) {
  const imageSrc = src.startsWith("/images/cars/")
    ? src
    : CAR_IMAGE_PLACEHOLDER;

  return (
    <div className="relative aspect-video w-full overflow-hidden bg-muted">
      <Image
        src={imageSrc}
        alt={imageSrc === CAR_IMAGE_PLACEHOLDER ? "" : alt}
        fill
        sizes={sizes}
        className="object-contain"
      />
    </div>
  );
}
