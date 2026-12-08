import Image from "next/image";
import { ActionForm } from "@/components/action-form";
import { changeImage } from "./image-actions";
import { ImageInput } from "./image-input";
import { imageSource, type ImageKind } from "./image-path";

export function ImageEditor({
  kind,
  id,
  version,
}: {
  kind: ImageKind;
  id: string;
  version: string | null;
}) {
  const title = kind === "avatars" ? "Profile picture" : "Cover image";
  return (
    <section className="panel form-stack image-editor" aria-label={title}>
      <h2>{title}</h2>
      {version && (
        <Image
          unoptimized
          src={imageSource(kind, id, version)}
          alt={`Current ${title.toLowerCase()}`}
          width={240}
          height={160}
        />
      )}
      <ActionForm
        action={changeImage.bind(null, kind, id, "upload")}
        label="Upload image"
      >
        <ImageInput label={`Choose ${title.toLowerCase()}`} required />
      </ActionForm>
      {version && (
        <ActionForm
          action={changeImage.bind(null, kind, id, "remove")}
          label="Remove image"
        />
      )}
    </section>
  );
}
