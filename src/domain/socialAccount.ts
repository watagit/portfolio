export type SocialAccount = {
  accountType: AccountType;
  url: string;
  size: number;
};

type AccountType = "x" | "github";

export const accountTypeLabel: Record<AccountType, string> = {
  x: "X",
  github: "GitHub",
};
