"use client";

import { useEffect, useRef } from "react";

export function AppearanceSelect() {
  const control = useRef<HTMLSelectElement>(null);
  useEffect(() => {
    if (control.current)
      control.current.value =
        document.documentElement.dataset.theme ?? "system";
  }, []);
  function setAppearance(value: string) {
    if (value === "system") delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = value;
    try {
      if (value === "system") localStorage.removeItem("playground-theme");
      else localStorage.setItem("playground-theme", value);
    } catch {
      // Private browsing may allow changing the current page only.
    }
  }
  return (
    <label className="appearance-select">
      Appearance
      <select
        ref={control}
        defaultValue="system"
        onChange={(event) => setAppearance(event.target.value)}
      >
        <option value="system">System</option>
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </select>
    </label>
  );
}
