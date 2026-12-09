import { useEffect, useState } from "react";
import { getMyVotes } from "@/lib/api-fns";
import { useAuth } from "@/lib/AuthContext";

// `loaded` tells an empty ballot apart from one that has not arrived yet.
export default function useMyVotes() {
  const { isAuthenticated, isLoadingAuth } = useAuth();
  const [votes, setVotes] = useState({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (isLoadingAuth) return;
    if (!isAuthenticated) {
      setVotes({});
      setLoaded(true);
      return;
    }
    let alive = true;
    getMyVotes()
      .then((map) => {
        if (alive) setVotes(map);
      })
      .catch(() => {})
      .finally(() => {
        if (alive) setLoaded(true);
      });
    return () => {
      alive = false;
    };
  }, [isAuthenticated, isLoadingAuth]);

  return { votes, setVotes, loaded };
}
