// Nominees per category. The API enforces the minimum; going over the recommended number only warns.
export const MIN_NOMINEES = 2;
export const RECOMMENDED_NOMINEES = 4;

// Nominees cannot vote in their own category (the API enforces it).
export const isNomineeIn = (category, user) => !!user && category.nominees.some((nominee) => nominee.user_id === user.id);

// Entries being nominated that cannot be saved yet: a guest still without a name.
export const hasUnnamedGuest = (entries) => entries.some((entry) => entry.userId === null && !entry.name.trim());
