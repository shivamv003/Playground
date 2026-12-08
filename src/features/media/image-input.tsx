"use client";

import { maxUploadBytes } from "./image-path";

export function ImageInput({
  label,
  required = false,
}: {
  label: string;
  required?: boolean;
}) {
  return (
    <div className="form-field">
      <label htmlFor="image">{label}</label>
      <input
        type="file"
        id="image"
        name="image"
        accept="image/jpeg,image/png,image/webp"
        required={required}
        aria-describedby="image-hint"
        onChange={(event) => {
          const control = event.currentTarget;
          control.setCustomValidity(
            (control.files?.[0]?.size ?? 0) > maxUploadBytes
              ? "Choose an image smaller than 3 MB."
              : "",
          );
          control.reportValidity();
        }}
      />
      <span className="field-hint" id="image-hint">
        JPEG, PNG, or WebP, up to 3 MB.
      </span>
    </div>
  );
}
