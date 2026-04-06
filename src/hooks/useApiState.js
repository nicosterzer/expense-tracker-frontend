import { useState } from "react";

export function useApiState(initial = null) {
  const [data, setData] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  return { data, setData, loading, setLoading, error, setError };
}
