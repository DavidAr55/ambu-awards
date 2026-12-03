import { useEffect, useState } from "react";
import { getMyVotes } from "@/lib/server-fns";
import { useAuth } from "@/lib/AuthContext";

export default function useMyVotes() {
  const { isAuthenticated } = useAuth();
  const [votes, setVotes] = useState({});

  useEffect(() => {
    if (!isAuthenticated) {
      setVotes({});
      return;
    }
    let alive = true;
    getMyVotes()
      .then((map) => {
        if (alive) setVotes(map);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [isAuthenticated]);

  return { votes, setVotes };
}
