import { useState } from 'react';
import { assetUrl } from '../../../../utils/assetUrl';

interface CategoryIconProps {
  image: string | null;
  icon: string | null;
  alt?: string;
  imageClassName?: string;
  emojiClassName?: string;
  /** Shown when the category has neither a working image nor an emoji. */
  defaultEmoji?: string;
}

/**
 * Category picture with a fallback chain: image → emoji icon → defaultEmoji.
 * If the image fails to load (404, deleted file), it falls back instead of
 * showing a broken-image box.
 */
export const CategoryIcon = ({
  image,
  icon,
  alt = '',
  imageClassName,
  emojiClassName,
  defaultEmoji,
}: CategoryIconProps) => {
  // Remember which src failed, so a new image (e.g. after an admin edit) is tried again.
  const [failedImage, setFailedImage] = useState<string | null>(null);

  if (image && image !== failedImage) {
    return (
      <img
        className={imageClassName}
        src={assetUrl(image)}
        alt={alt}
        onError={() => setFailedImage(image)}
      />
    );
  }

  const emoji = icon || defaultEmoji;
  return emoji ? <span className={emojiClassName}>{emoji}</span> : null;
};
