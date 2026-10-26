import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { query } from '../db';
import { requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';

const router = Router();

// Get list of conversations for current user
router.get('/conversations', requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;

    const convsRes = await query(`
      SELECT c.id, c.title, c.is_group, c.created_at,
             (
               SELECT json_build_object(
                 'id', m.id,
                 'content', m.content,
                 'senderId', m.sender_id,
                 'senderName', CONCAT(u.first_name, ' ', u.last_name),
                 'createdAt', TO_CHAR(m.created_at, 'HH24:MI')
               )
               FROM messages m
               JOIN users u ON m.sender_id = u.id
               WHERE m.conversation_id = c.id
               ORDER BY m.created_at DESC
               LIMIT 1
             ) as last_message
      FROM conversations c
      JOIN conversation_members cm ON c.id = cm.conversation_id
      WHERE cm.user_id = $1
      ORDER BY c.created_at DESC
    `, [userId]);

    res.json({ success: true, data: convsRes.rows });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get messages for a specific conversation
router.get('/conversations/:id/messages', requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    // Verify membership
    const memberCheck = await query(
      'SELECT 1 FROM conversation_members WHERE conversation_id = $1 AND user_id = $2',
      [id, userId]
    );

    if (req.user?.role !== 'ADMIN' && memberCheck.rows.length === 0) {
      res.status(403).json({ success: false, error: 'You are not a member of this conversation' });
      return;
    }

    const messages = await query(`
      SELECT m.id, m.content, m.sender_id, m.created_at,
             CONCAT(u.first_name, ' ', u.last_name) as sender_name,
             u.role as sender_role, u.avatar_url as sender_avatar
      FROM messages m
      JOIN users u ON m.sender_id = u.id
      WHERE m.conversation_id = $1
      ORDER BY m.created_at ASC
    `, [id]);

    res.json({ success: true, data: messages.rows });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Send message
const sendMessageSchema = z.object({
  body: z.object({
    content: z.string().min(1),
  }),
});

router.post('/conversations/:id/messages', requireAuth, validate(sendMessageSchema), async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    const { content } = req.body;

    const msgRes = await query(`
      INSERT INTO messages (conversation_id, sender_id, content)
      VALUES ($1, $2, $3)
      RETURNING id, conversation_id, sender_id, content, created_at;
    `, [id, userId, content]);

    const userRes = await query('SELECT first_name, last_name, role, avatar_url FROM users WHERE id = $1', [userId]);
    const u = userRes.rows[0];

    const messageData = {
      ...msgRes.rows[0],
      sender_name: `${u.first_name} ${u.last_name}`,
      sender_role: u.role,
      sender_avatar: u.avatar_url
    };

    // Emit Socket.IO event if available
    const io = req.app.get('io');
    if (io) {
      io.to(id).emit('new_message', messageData);
    }

    res.status(201).json({ success: true, data: messageData });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
