"use client";

import Image from "next/image";
import { useMemo } from "react";

import { type Avatar as AvatarUri, generateAvatarUri } from "@/lib/avatar";
import { cn } from "@/lib/utils";

import { Avatar, AvatarImage } from "@/components/ui/avatar";

interface GeneratedAvatarProps extends AvatarUri {
  imageUrl?: string;
  className?: string;
}

export const GeneratedAvatar = ({
  seed,
  variant,
  imageUrl,
  className,
}: GeneratedAvatarProps) => {
  const avatarUrl = useMemo(
    () => generateAvatarUri({ seed, variant }),
    [seed, variant]
  );

  return (
    <Avatar className={cn("relative size-10", className)}>
      {imageUrl ? (
        <Image
          src={imageUrl}
          alt={seed}
          fill
          className="object-cover size-full shrink-0"
        />
      ) : (
        <AvatarImage src={avatarUrl} alt={seed} />
      )}
    </Avatar>
  );
};
