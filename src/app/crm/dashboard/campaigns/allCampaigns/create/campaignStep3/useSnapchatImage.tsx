import { useEffect, useRef, useState, type Dispatch } from "react";
import { Button } from "@/components/ui/button";

type ImageSettings = {
  width: number;
  height: number;
  maxBytes: number;
  allowWebp: boolean;
  minSourceSize: number;
};
const DEFAULT_SETTINGS: ImageSettings = {
  width: 1080,
  height: 1920,
  maxBytes: 5 * 1024 * 1024,
  allowWebp: false,
  minSourceSize: 720,
};

async function validateFinalImage(file: File, settings: ImageSettings) {
  if (
    !["image/jpeg", "image/png"].includes(file.type) ||
    file.size > settings.maxBytes
  )
    throw new Error(
      `Final image must be PNG or JPEG and ${
        settings.maxBytes / 1024 / 1024
      } MB or smaller.`
    );
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () =>
        reject(new Error("Unable to read the prepared image."));
      image.src = url;
    });
    if (
      image.naturalWidth !== settings.width ||
      image.naturalHeight !== settings.height
    )
      throw new Error(
        `Final image must be ${settings.width} x ${settings.height} px.`
      );
    return file;
  } finally {
    URL.revokeObjectURL(url);
  }
}
type Crop = { x: number; y: number; mode: "fit" | "crop" };
type CropRequest = {
  image: HTMLImageElement;
  settings: ImageSettings;
  resolve: Dispatch<Crop | null>;
};

function cropBounds(image: HTMLImageElement, crop: Crop, ratio: number) {
  const width = Math.min(image.naturalWidth, image.naturalHeight * ratio);
  const height = width / ratio;
  return {
    width,
    height,
    x: ((image.naturalWidth - width) * crop.x) / 100,
    y: ((image.naturalHeight - height) * crop.y) / 100,
  };
}

function drawPreparedImage(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  crop: Crop,
  width: number,
  height: number
) {
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, width, height);
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  if (crop.mode === "fit") {
    const scale = Math.min(
      width / image.naturalWidth,
      height / image.naturalHeight
    );
    const fittedWidth = image.naturalWidth * scale;
    const fittedHeight = image.naturalHeight * scale;
    context.drawImage(
      image,
      0,
      0,
      image.naturalWidth,
      image.naturalHeight,
      (width - fittedWidth) / 2,
      (height - fittedHeight) / 2,
      fittedWidth,
      fittedHeight
    );
    return;
  }
  const bounds = cropBounds(image, crop, width / height);
  context.drawImage(
    image,
    bounds.x,
    bounds.y,
    bounds.width,
    bounds.height,
    0,
    0,
    width,
    height
  );
}

function CropDialog({
  request,
  onClose,
}: {
  request: CropRequest;
  onClose: Dispatch<Crop | null>;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const { width, height } = request.settings;
  const scale = Math.min(320 / width, 480 / height);
  const previewWidth = Math.round(width * scale);
  const previewHeight = Math.round(height * scale);
  const [crop, setCrop] = useState<Crop>({ x: 50, y: 50, mode: "fit" });
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  useEffect(() => {
    const context = canvas.current?.getContext("2d");
    if (!context) return;
    drawPreparedImage(
      context,
      request.image,
      crop,
      previewWidth,
      previewHeight
    );
  }, [request, crop, previewWidth, previewHeight]);
  const horizontal =
    request.image.naturalWidth / request.image.naturalHeight > width / height;
  return (
    <dialog
      ref={dialog}
      onCancel={(event) => {
        event.preventDefault();
        onClose(null);
      }}
      aria-labelledby="campaign-crop-title"
      className="fixed inset-0 m-auto max-h-[90vh] w-[min(95vw,440px)] overflow-y-auto rounded-xl bg-white p-5 shadow-xl backdrop:bg-black/50"
    >
      <h2 id="campaign-crop-title" className="text-lg font-semibold">
        Prepare image: {width} x {height}
      </h2>
      <p className="my-2 text-sm text-gray-600">
        Fit keeps the full image and text visible, with white space where
        needed. Choose crop to fill the frame by trimming the edges.
      </p>
      <fieldset className="my-3 flex flex-wrap gap-4 text-sm">
        <legend className="sr-only">Image sizing</legend>
        <label className="flex items-center gap-2">
          <input
            type="radio"
            name="campaign-image-sizing"
            checked={crop.mode === "fit"}
            onChange={() => setCrop({ ...crop, mode: "fit" })}
          />
          Fit full image
        </label>
        <label className="flex items-center gap-2">
          <input
            type="radio"
            name="campaign-image-sizing"
            checked={crop.mode === "crop"}
            onChange={() => setCrop({ ...crop, mode: "crop" })}
          />
          Crop to fill
        </label>
      </fieldset>
      <canvas
        ref={canvas}
        width={previewWidth}
        height={previewHeight}
        aria-label={`${width} by ${height} image preview`}
        style={{ width: previewWidth, maxHeight: "45vh", objectFit: "contain" }}
        className="mx-auto block h-auto max-w-full"
      />
      {crop.mode === "crop" && (
        <label className="my-4 block text-sm">
          {horizontal ? "Horizontal position" : "Vertical position"}
          <input
            type="range"
            min="0"
            max="100"
            value={horizontal ? crop.x : crop.y}
            onChange={(event) =>
              setCrop({
                ...crop,
                [horizontal ? "x" : "y"]: Number(event.target.value),
              })
            }
            className="mt-2 block w-full"
          />
        </label>
      )}
      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="dangerOutline"
          onClick={() => onClose(null)}
        >
          Cancel
        </Button>
        <Button type="button" onClick={() => onClose(crop)}>
          {crop.mode === "fit" ? "Fit and upload" : "Crop and upload"}
        </Button>
      </div>
    </dialog>
  );
}

export function useSnapchatImage(settings: ImageSettings = DEFAULT_SETTINGS) {
  const [request, setRequest] = useState<CropRequest | null>(null);
  const pending = useRef<CropRequest | null>(null);
  useEffect(
    () => () => {
      pending.current?.resolve(null);
    },
    []
  );

  const prepareImage = async (file: File): Promise<File | null> => {
    if (
      ![
        "image/jpeg",
        "image/png",
        ...(settings.allowWebp ? ["image/webp"] : []),
      ].includes(file.type)
    )
      throw new Error(
        settings.allowWebp
          ? "Please upload a JPG, PNG or WEBP image."
          : "Please upload a PNG or JPEG image."
      );
    if (file.size > settings.maxBytes)
      throw new Error(
        `Image must be ${settings.maxBytes / 1024 / 1024} MB or smaller.`
      );
    const url = URL.createObjectURL(file);
    try {
      const image = new Image();
      await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve();
        image.onerror = () =>
          reject(
            new Error(
              "Unable to read the image. Please upload a valid PNG or JPEG."
            )
          );
        image.src = url;
      });
      const matchesRatio =
        image.naturalWidth * settings.height ===
        image.naturalHeight * settings.width;
      if (
        Math.min(image.naturalWidth, image.naturalHeight) <
        settings.minSourceSize
      )
        throw new Error(
          `Image is too small. Use at least ${settings.minSourceSize} px on each side.`
        );
      let crop: Crop | null = { x: 50, y: 50, mode: "fit" };
      if (!matchesRatio) {
        crop = await new Promise<Crop | null>((resolve) => {
          const next = { image, settings, resolve };
          pending.current = next;
          setRequest(next);
        });
      }
      if (!crop) return null;
      if (
        image.naturalWidth === settings.width &&
        image.naturalHeight === settings.height &&
        file.type !== "image/webp"
      )
        return validateFinalImage(file, settings);
      const canvas = document.createElement("canvas");
      canvas.width = settings.width;
      canvas.height = settings.height;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Unable to resize the image.");
      drawPreparedImage(context, image, crop, settings.width, settings.height);
      for (const quality of [0.9, 0.75, 0.6, 0.45]) {
        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, "image/jpeg", quality)
        );
        if (!blob) throw new Error("Unable to prepare the image.");
        if (blob.size <= settings.maxBytes)
          return await validateFinalImage(
            new File([blob], file.name.replace(/\.[^.]+$/, "") + ".jpg", {
              type: "image/jpeg",
            }),
            settings
          );
      }
      throw new Error(
        `Prepared image exceeds ${
          settings.maxBytes / 1024 / 1024
        } MB. Please choose another image.`
      );
    } finally {
      URL.revokeObjectURL(url);
    }
  };

  const cropDialog = request ? (
    <CropDialog
      request={request}
      onClose={(crop) => {
        pending.current = null;
        setRequest(null);
        request.resolve(crop);
      }}
    />
  ) : null;
  return { prepareImage, cropDialog };
}
webhookUrl: "https://crm-dev.faima.ai/api/campaign/snapchat/lead-webhook";
