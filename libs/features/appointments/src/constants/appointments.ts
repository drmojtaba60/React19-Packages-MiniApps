export const categoryIds = ["work", "personal", "other"] as const;
export const categories = {
  work: "کاری",
  personal: "شخصی",
  other: "سایر",
} as const;
export const appointmentLimits = {
  title: 100,
  message: 240,
  details: 1200,
} as const;
