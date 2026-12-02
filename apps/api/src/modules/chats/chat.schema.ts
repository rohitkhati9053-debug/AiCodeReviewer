import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Chat {
  updatedAt!: Date;
  @Prop({ type: Types.ObjectId, required: true, index: true }) userId!: Types.ObjectId;
  @Prop({ required: true, trim: true, maxlength: 120, default: 'New review' }) title!: string;
  @Prop({ default: false, index: true }) archived!: boolean;
  @Prop({ type: Types.ObjectId, index: true }) projectId?: Types.ObjectId;
  @Prop({ default: false }) deleted!: boolean;
}
export type ChatDocument = HydratedDocument<Chat>;
export const ChatSchema = SchemaFactory.createForClass(Chat);
ChatSchema.index({ userId: 1, updatedAt: -1 });
ChatSchema.index({ title: 'text' });

@Schema({ timestamps: true })
export class Message {
  @Prop({ type: Types.ObjectId, required: true, index: true }) userId!: Types.ObjectId;
  @Prop({ type: Types.ObjectId, required: true, index: true }) chatId!: Types.ObjectId;
  @Prop({ enum: ['user', 'assistant'], required: true }) role!: 'user' | 'assistant';
  @Prop({ type: Object, required: true }) content!: unknown;
}
export type MessageDocument = HydratedDocument<Message>;
export const MessageSchema = SchemaFactory.createForClass(Message);
MessageSchema.index({ chatId: 1, createdAt: -1 });
