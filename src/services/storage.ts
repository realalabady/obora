import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from "firebase/storage";
import { storage } from "../config/firebase";
import { storagePath } from "../config/store";

/**
 * Upload an image file to Firebase Storage and return the download URL.
 * الرفع يتم تحت stores/{STORE_ID}/ حتى لا يتشارك متجران نفس البادئة في
 * الـ bucket — يبقى `path` نسبياً ("products"، "categories").
 */
export const uploadImage = async (
  file: File,
  path: string = "products",
): Promise<string> => {
  // Create a unique filename
  const timestamp = Date.now();
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const storageRef = ref(
    storage,
    storagePath(`${path}/${timestamp}_${safeName}`),
  );

  // Upload the file
  const snapshot = await uploadBytes(storageRef, file, {
    contentType: file.type,
  });

  // Get and return the download URL
  const downloadURL = await getDownloadURL(snapshot.ref);
  return downloadURL;
};

/**
 * يصغّر الصورة ويحوّلها إلى WebP قبل الرفع: صورة الجوال 8MB تصبح مئات
 * الكيلوبايتات، فلا يرفضها حد 5MB في storage.rules ولا تبطئ الرئيسية.
 * SVG وGIF تمر كما هي، وكذلك أي صورة لا يصغّرها التحويل.
 */
export const shrinkImage = async (file: File, maxSide = 2000): Promise<File> => {
  if (/svg|gif/.test(file.type)) return file;
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/webp", 0.86),
  );
  if (!blob || blob.size >= file.size) return file;
  // متصفح لا يدعم ترميز WebP يعيد PNG، فالامتداد من النوع الفعلي.
  const ext = blob.type.split("/")[1];
  return new File([blob], file.name.replace(/\.[^.]*$/, "") + "." + ext, { type: blob.type });
};

/**
 * Upload multiple image files and return array of download URLs
 */
export const uploadImages = async (
  files: File[],
  path: string = "products",
): Promise<string[]> => {
  const uploadPromises = files.map((file) => uploadImage(file, path));
  return Promise.all(uploadPromises);
};

/**
 * Delete an image from Firebase Storage by its URL
 */
export const deleteImage = async (imageUrl: string): Promise<void> => {
  try {
    // Only delete if it's a Firebase Storage URL
    if (
      imageUrl.includes("firebasestorage.googleapis.com") ||
      imageUrl.includes("firebasestorage.app")
    ) {
      const imageRef = ref(storage, imageUrl);
      await deleteObject(imageRef);
    }
  } catch (error) {
    console.warn("Failed to delete image from storage:", error);
  }
};

/**
 * Check if a string is a base64 data URL (legacy format)
 */
export const isBase64Image = (url: string): boolean => {
  return url.startsWith("data:image/");
};
