import pool from '../db.js';

export const notificationService = {
  async createNotification(userId: number | string, title: string, message: string, type: 'info' | 'success' | 'warning' | 'error' = 'info') {
    try {
      await pool.execute(
        'INSERT INTO notifications (user_id, title, message, type, created_at) VALUES (?, ?, ?, ?, NOW())',
        [userId, title, message, type]
      );
    } catch (err) {
      console.error('Failed to create notification:', err);
    }
  },

  async notifyAdmins(title: string, message: string, type: 'info' | 'success' | 'warning' | 'error' = 'info') {
    try {
      const [admins]: any = await pool.execute("SELECT id FROM users WHERE role = 'admin'");
      for (const admin of admins) {
        await this.createNotification(admin.id, title, message, type);
      }
    } catch (err) {
      console.error('Failed to notify admins:', err);
    }
  }
};
