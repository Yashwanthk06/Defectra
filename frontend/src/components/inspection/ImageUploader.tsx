import {
  useState,
  useRef,
  useEffect,
} from "react";

import type {
  DragEvent,
  ChangeEvent,
} from "react";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "motion/react";

import {
  UploadCloud,
  ImagePlus,
  ImageIcon,
  X,
  AlertCircle,
  CheckCircle2,
  ScanLine,
  RefreshCw,
} from "lucide-react";

interface Props {
  file: File | null;
  onFileChange: (file: File | null) => void;
  disabled?: boolean;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

function formatFileSize(bytes: number) {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function ImageUploader({
  file,
  onFileChange,
  disabled = false,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  const dragDepth = useRef(0);

  const [dragging, setDragging] = useState(false);

  const [preview, setPreview] = useState("");

  const [error, setError] = useState("");

  const reducedMotion = useReducedMotion();

  // Create and clean up the local image preview.
  useEffect(() => {
    if (!file) {
      setPreview("");
      return;
    }

    const url = URL.createObjectURL(file);

    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [file]);

  function validateFile(selectedFile: File) {
    setError("");

    if (!ALLOWED_TYPES.includes(selectedFile.type)) {
      setError(
        "Unsupported file format. Please upload a JPG, PNG or WEBP image."
      );

      return;
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      setError(
        "The image exceeds the maximum file size of 10 MB."
      );

      return;
    }

    if (selectedFile.size === 0) {
      setError("The selected image is empty.");

      return;
    }

    onFileChange(selectedFile);
  }

  function handleInputChange(
    event: ChangeEvent<HTMLInputElement>
  ) {
    if (disabled) return;

    const selectedFile = event.target.files?.[0];

    if (selectedFile) {
      validateFile(selectedFile);
    }

    event.target.value = "";
  }

  function handleDragEnter(event: DragEvent) {
    event.preventDefault();

    if (disabled) return;

    dragDepth.current += 1;

    setDragging(true);
  }

  function handleDragLeave(event: DragEvent) {
    event.preventDefault();

    dragDepth.current = Math.max(
      0,
      dragDepth.current - 1
    );

    if (dragDepth.current === 0) {
      setDragging(false);
    }
  }

  function handleDrop(event: DragEvent) {
    event.preventDefault();

    dragDepth.current = 0;

    setDragging(false);

    if (disabled) return;

    if (event.dataTransfer.files.length > 1) {
      setError("Please upload only one image at a time.");

      return;
    }

    const selectedFile =
      event.dataTransfer.files[0];

    if (selectedFile) {
      validateFile(selectedFile);
    }
  }

  function removeImage() {
    if (disabled) return;

    setError("");

    onFileChange(null);

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  return (
    <section>

      {/* Section heading */}
      <div className="mb-5 flex items-center gap-3">

        <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/5">

          <ImagePlus
            size={18}
            className="text-cyan-300"
          />

        </div>

        <div>

          <p className="font-mono text-[10px] tracking-widest text-cyan-400">
            STEP 02
          </p>

          <h2 className="mt-1 text-lg font-semibold">
            Upload inspection image
          </h2>

        </div>

      </div>

      {/* Hidden file input */}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleInputChange}
        disabled={disabled}
        className="hidden"
      />

      {/* Upload workstation */}
      <motion.div
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={(event) => event.preventDefault()}
        onDrop={handleDrop}
        animate={{
          borderColor: dragging
            ? "#22d3ee"
            : "#ffffff18",
          backgroundColor: dragging
            ? "#0c2635"
            : "#08111b",
        }}
        transition={{
          duration: reducedMotion ? 0 : 0.2,
        }}
        className="relative min-h-[380px] overflow-hidden rounded-[28px] border"
      >

        {/* Industrial grid */}
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "linear-gradient(#22d3ee0c 1px, transparent 1px), linear-gradient(90deg, #22d3ee0c 1px, transparent 1px)",
            backgroundSize: "30px 30px",
          }}
        />

        {/* Corner targeting brackets */}
        <div className="pointer-events-none absolute left-5 top-5 h-7 w-7 rounded-tl-md border-l-2 border-t-2 border-cyan-400/30" />

        <div className="pointer-events-none absolute right-5 top-5 h-7 w-7 rounded-tr-md border-r-2 border-t-2 border-cyan-400/30" />

        <div className="pointer-events-none absolute bottom-5 left-5 h-7 w-7 rounded-bl-md border-b-2 border-l-2 border-cyan-400/30" />

        <div className="pointer-events-none absolute bottom-5 right-5 h-7 w-7 rounded-br-md border-b-2 border-r-2 border-cyan-400/30" />

        <AnimatePresence mode="wait">

          {!file ? (

            <motion.div
              key="upload"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative flex min-h-[380px] flex-col items-center justify-center px-6 py-10 text-center"
            >

              <motion.div
                animate={
                  reducedMotion
                    ? {}
                    : {
                        y: dragging
                          ? -10
                          : [0, -7, 0],
                      }
                }
                transition={{
                  duration: 3,
                  repeat: dragging || reducedMotion
                    ? 0
                    : Infinity,
                }}
                className="relative flex h-24 w-24 items-center justify-center rounded-[28px] border border-cyan-400/20 bg-cyan-400/[0.06]"
              >

                <UploadCloud
                  size={43}
                  strokeWidth={1.4}
                  className="text-cyan-300"
                />

              </motion.div>

              <h3 className="mt-6 text-xl font-semibold">

                {dragging
                  ? "Release to upload"
                  : "Drop your product image here"}

              </h3>

              <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-500">
                Upload a clear image of the selected product
                for visual anomaly detection.
              </p>

              <motion.button
                type="button"
                disabled={disabled}
                onClick={() => inputRef.current?.click()}
                whileHover={
                  disabled || reducedMotion
                    ? {}
                    : { y: -3 }
                }
                className="mt-6 flex items-center gap-2 rounded-xl border border-cyan-400/25 bg-cyan-400/10 px-6 py-3 text-sm font-medium text-cyan-300 transition hover:bg-cyan-400/15 disabled:opacity-50"
              >

                <ImageIcon size={17} />

                Browse images

              </motion.button>

              <p className="mt-5 font-mono text-[10px] tracking-wider text-slate-600">
                JPG / PNG / WEBP · MAX 10 MB
              </p>

            </motion.div>

          ) : (

            <motion.div
              key="preview"
              initial={
                reducedMotion
                  ? false
                  : { opacity: 0, scale: 0.97 }
              }
              animate={{
                opacity: 1,
                scale: 1,
              }}
              exit={{ opacity: 0 }}
              className="relative p-8"
            >

              {/* Preview status */}
              <div className="mb-5 flex items-center justify-between gap-3">

                <div className="flex items-center gap-2 text-xs text-emerald-400">

                  <CheckCircle2 size={15} />

                  IMAGE SELECTED

                </div>

                <button
                  type="button"
                  aria-label="Remove image"
                  disabled={disabled}
                  onClick={removeImage}
                  className="rounded-lg border border-white/10 p-2 text-slate-400 transition hover:border-red-400/30 hover:text-red-400 disabled:opacity-50"
                >

                  <X size={17} />

                </button>

              </div>

              {/* Actual image preview */}
              <div className="relative flex h-[300px] items-center justify-center overflow-hidden rounded-2xl border border-white/[0.07] bg-black/30">

                {preview && (

                  <img
                    src={preview}
                    alt="Selected product for inspection"
                    onError={() =>
                      setError("Unable to preview this image. Please select another file.")
                    }
                    className="h-full w-full object-contain"
                  />

                )}

                <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-2 rounded-lg border border-white/10 bg-black/60 px-3 py-2 backdrop-blur-md">

                  <ScanLine
                    size={13}
                    className="text-cyan-300"
                  />

                  <span className="font-mono text-[9px] tracking-wider text-slate-300">
                    INPUT IMAGE
                  </span>

                </div>

              </div>

              {/* File information */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-4">

                <div className="flex min-w-0 items-center gap-3">

                  <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3">

                    <ImageIcon
                      size={19}
                      className="text-cyan-300"
                    />

                  </div>

                  <div className="min-w-0">

                    <p
                      title={file.name}
                      className="max-w-[200px] truncate text-xs font-medium text-slate-200"
                    >
                      {file.name}
                    </p>

                    <p className="mt-1 text-[10px] text-slate-500">
                      {formatFileSize(file.size)}
                    </p>

                  </div>

                </div>

                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => inputRef.current?.click()}
                  className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-400 transition hover:text-cyan-300 disabled:opacity-50"
                >

                  <RefreshCw size={13} />

                  Replace

                </button>

              </div>

            </motion.div>

          )}

        </AnimatePresence>

      </motion.div>

      {/* Validation errors */}
      <AnimatePresence>

        {error && (

          <motion.div
            role="alert"
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-4 flex items-start gap-3 rounded-xl border border-red-400/20 bg-red-400/[0.05] p-4 text-xs text-red-300"
          >

            <AlertCircle
              size={17}
              className="shrink-0"
            />

            {error}

          </motion.div>

        )}

      </AnimatePresence>

    </section>
  );
}