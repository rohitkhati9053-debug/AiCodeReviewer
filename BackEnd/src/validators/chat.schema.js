const { z } = require('zod');

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');

const listChatsSchema = z.object({
  query: z.object({
    search: z.string().trim().max(100).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(20)
  })
});

const createChatSchema = z.object({
  body: z.object({
    title: z.string().trim().min(1).max(120).optional()
  })
});

const chatIdParamSchema = z.object({
  params: z.object({
    chatId: objectId
  })
});

const renameChatSchema = z.object({
  params: z.object({
    chatId: objectId
  }),
  body: z.object({
    title: z.string().trim().min(1, 'Title is required').max(120)
  })
});

const listMessagesSchema = z.object({
  params: z.object({
    chatId: objectId
  }),
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(30)
  })
});

module.exports = {
  listChatsSchema,
  createChatSchema,
  chatIdParamSchema,
  renameChatSchema,
  listMessagesSchema
};
