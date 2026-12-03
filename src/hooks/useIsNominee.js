import { useAuth } from "@/lib/AuthContext";

// Nominees cannot vote in their own category (the API enforces it).
export default function useIsNominee(category) {
  const { user } = useAuth();
  return !!user && !!category?.nominees.some((nominee) => nominee.user_id === user.id);
}
