"use client";

import { useCallback, useEffect, useState } from "react";

export type HmrcConnection = {
  connectedAt: string;
  governmentGatewayId: string;
  lastSyncedAt: string | null;
  isActive: boolean;
} | null;

export function useHmrcConnection() {
  const [connection, setConnection] = useState<HmrcConnection | undefined>(undefined);

  const refetch = useCallback(() => {
    fetch("/api/hmrc/connection")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => setConnection(data?.connection ?? null));
  }, []);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return {
    connection,
    loading: connection === undefined,
    isConnected: !!connection?.isActive,
    refetch,
  };
}
