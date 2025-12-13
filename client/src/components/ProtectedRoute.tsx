import React, { useEffect } from "react";
import { useLocation } from "wouter";
import { useStore } from "@/context/store";

export default function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { isAuthenticated } = useStore();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isAuthenticated) {
      setLocation("/login");
    }
  }, [isAuthenticated, setLocation]);

  if (!isAuthenticated) return null;

  return <Component />;
}
