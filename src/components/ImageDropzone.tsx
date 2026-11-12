// components/ImageDropzone.tsx
import { useRef, useState } from "react";
import "./ImageDropzone.css";

interface ImageDropzoneProps {
  onFileSelect: (file: File | null) => void;
}

export default function ImageDropzone({ onFileSelect }: ImageDropzoneProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;

    if (!file) {
      setPreviewUrl(null);
      onFileSelect(null);
      return;
    }

    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    onFileSelect(file);
  }

  function handleRemove(event: React.MouseEvent) {
    event.stopPropagation();
    setPreviewUrl(null);
    onFileSelect(null);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  function handleClick() {
    inputRef.current?.click();
  }

  return (
    <div
      className="image-dropzone-wrapper"
      onClick={handleClick}
      role="button"
      tabIndex={0}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="image-dropzone-input"
      />

      {previewUrl ? (
        <div className="image-dropzone-preview">
          <img src={previewUrl} alt="Pré-visualização do evento" />
          <button
            type="button"
            className="image-dropzone-remove"
            onClick={handleRemove}
          >
            Remover
          </button>
        </div>
      ) : (
        <div className="image-dropzone-placeholder">
          <span>Clique para selecionar uma imagem</span>
          <span className="image-dropzone-hint">PNG ou JPG, até 5MB</span>
        </div>
      )}
    </div>
  );
}