import VideoClip from '../models/VideoClip.js';

/**
 * GET /api/videos
 */
export const getVideoClips = async (_req, res, next) => {
  try {
    const clips = await VideoClip.find({ isActive: true }).sort({ order: 1 });
    res.json({ success: true, count: clips.length, data: clips });
  } catch (err) {
    next(err);
  }
};
