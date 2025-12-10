import { glass, initials } from "@dicebear/collection";
import { createAvatar } from "@dicebear/core";

export type Avatar = {
  seed: string;
  variant: "initials" | "glass";
};

export function generateAvatarUri({ seed, variant }: Avatar) {
  let avatar;

  switch (variant) {
    case "glass":
      avatar = createAvatar(glass, {
        seed,
        backgroundType: ["gradientLinear"],
      });
      break;
    case "initials":
      avatar = createAvatar(initials, {
        seed,
        backgroundType: ["gradientLinear"],
      });
      break;
  }

  return avatar.toDataUri();
}
