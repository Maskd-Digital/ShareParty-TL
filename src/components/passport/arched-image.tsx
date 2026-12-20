import Image from "next/image";

type ArchedImageProps = {
  image?: { src: string; alt: string };
  fallbackLabel: string; // shown while the toy has no photo yet
};

/** The toy picture in the arched-top panel. Only used for the toy photo. */
export function ArchedImage({ image, fallbackLabel }: ArchedImageProps) {
  return (
    <div className="relative aspect-4/5 w-full overflow-hidden rounded-t-[50%_40%] rounded-b-panel bg-forest/8">
      {image ? (
        <Image
          src={image.src}
          alt={image.alt}
          fill
          priority
          sizes="(min-width: 960px) 416px, 320px"
          className="object-cover"
        />
      ) : (
        <p className="absolute inset-x-0 bottom-8 px-6 text-center text-small text-moss">
          {fallbackLabel}
        </p>
      )}
    </div>
  );
}
