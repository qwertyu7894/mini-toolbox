import path from "path";

export const UPLOADS_DIR = path.join(process.cwd(), "public", "uploads");
export const UPLOADS_URL_PREFIX = "/uploads/";
export const UPLOAD_MAX_SIZE = 50 * 1024 * 1024;
