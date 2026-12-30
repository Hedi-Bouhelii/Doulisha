/** The Shape Detection API is not in TypeScript's DOM types yet. */
interface BarcodeDetectorLike {
  detect(source: CanvasImageSource): Promise<{ rawValue: string }[]>;
}
interface BarcodeDetectorConstructor {
  new (options: { formats: string[] }): BarcodeDetectorLike;
  getSupportedFormats?: () => Promise<string[]>;
}

export type QrReader = (video: HTMLVideoElement) => Promise<string | null>;

/** Side of the square read in the middle of the picture: enough for a QR code, quick to decode. */
const SIDE = 480;

/**
 * Reads QR codes from the camera (TKT-05, J5). Chrome on Android has a reader
 * built in; Safari on iPhone and most computers do not, so they download a
 * small JavaScript one when the camera starts.
 */
export async function createQrReader(): Promise<QrReader> {
  const Detector = (window as unknown as { BarcodeDetector?: BarcodeDetectorConstructor })
    .BarcodeDetector;
  // Some browsers have the interface without any format behind it.
  const formats = (await Detector?.getSupportedFormats?.().catch(() => [])) ?? [];
  if (Detector && formats.includes('qr_code')) {
    const detector = new Detector({ formats: ['qr_code'] });
    return async (video) => (await detector.detect(video))[0]?.rawValue ?? null;
  }

  const { default: jsQR } = await import('jsqr');
  const canvas = document.createElement('canvas');
  canvas.width = SIDE;
  canvas.height = SIDE;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  return (video) => {
    const { videoWidth: width, videoHeight: height } = video;
    if (!context || !width || !height) return Promise.resolve(null);
    // The screen shows the same centred square of the picture.
    const side = Math.min(width, height);
    context.drawImage(video, (width - side) / 2, (height - side) / 2, side, side, 0, 0, SIDE, SIDE);
    const { data } = context.getImageData(0, 0, SIDE, SIDE);
    return Promise.resolve(
      jsQR(data, SIDE, SIDE, { inversionAttempts: 'dontInvert' })?.data ?? null,
    );
  };
}
