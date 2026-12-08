const YOUTUBE_REGEX =
  /^(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:watch\?v=|embed\/|v\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})(?:[?&].*)?$/;

export function parseYouTubeId(url) {
  if (!url || typeof url !== "string") return null;
  const match = url.trim().match(YOUTUBE_REGEX);
  return match ? match[1] : null;
}

export function validateYouTubeUrl(url) {
  const id = parseYouTubeId(url);
  if (!id) {
    return {
      valid: false,
      error: "Invalid YouTube URL. Supported formats: youtube.com/watch?v=ID, youtu.be/ID, youtube.com/embed/ID, youtube.com/shorts/ID",
    };
  }
  return { valid: true, youtubeId: id };
}

export function getThumbnailUrl(youtubeId, quality = "hqdefault") {
  if (!youtubeId) return null;
  const qualities = {
    default: "default.jpg",
    medium: "mqdefault.jpg",
    high: "hqdefault.jpg",
    standard: "sddefault.jpg",
    maxres: "maxresdefault.jpg",
  };
  return `https://img.youtube.com/vi/${youtubeId}/${qualities[quality] || "hqdefault.jpg"}`;
}

export function getEmbedUrl(youtubeId) {
  if (!youtubeId) return null;
  return `https://www.youtube-nocookie.com/embed/${youtubeId}`;
}