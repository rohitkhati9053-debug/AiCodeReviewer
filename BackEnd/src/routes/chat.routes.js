const express = require('express');
const chatController = require('../controllers/chat.controller');
const validate = require('../middlewares/validate');
const {
  listChatsSchema,
  createChatSchema,
  chatIdParamSchema,
  renameChatSchema,
  listMessagesSchema
} = require('../validators/chat.schema');

const router = express.Router();

router.get('/', validate(listChatsSchema), chatController.listChats);
router.post('/', validate(createChatSchema), chatController.createChat);
router.get('/:chatId', validate(chatIdParamSchema), chatController.getChat);
router.patch('/:chatId', validate(renameChatSchema), chatController.renameChat);
router.delete('/:chatId', validate(chatIdParamSchema), chatController.deleteChat);
router.get('/:chatId/messages', validate(listMessagesSchema), chatController.listMessages);

module.exports = router;
