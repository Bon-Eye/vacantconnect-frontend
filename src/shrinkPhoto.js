// Makes a photo small enough to send on mobile data, as a JPEG data URL.
// Redrawing it also drops hidden details, such as where the photo was taken.
const LONGEST_SIDE = 1280;
const MAX_BYTES = 500 * 1024; // the server refuses anything bigger

export const shrinkPhoto = async (file) => {
  const address = URL.createObjectURL(file);
  try {
    const image = await new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("Not a photo this browser can open"));
      img.src = address;
    });
    const scale = Math.min(1, LONGEST_SIDE / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const pen = canvas.getContext("2d");
    pen.fillStyle = "#fff"; // see-through pictures would turn black
    pen.fillRect(0, 0, canvas.width, canvas.height);
    pen.drawImage(image, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.75, 0.55, 0.35]) {
      const url = canvas.toDataURL("image/jpeg", quality);
      if (url.startsWith("data:image/jpeg") && url.length * 0.75 <= MAX_BYTES) return url;
    }
    throw new Error("Photo is too big");
  } finally {
    URL.revokeObjectURL(address);
  }
};
