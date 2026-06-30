import ActivityLog from '../models/ActivityLog.js';

export const logActivity = async ({ userId, action, entity, entityId, details, ip }) => {
  try {
    await ActivityLog.create({
      user: userId,
      action,
      entity,
      entityId,
      details,
      ip,
    });
  } catch (error) {
    console.error('Activity log error:', error.message);
  }
};
