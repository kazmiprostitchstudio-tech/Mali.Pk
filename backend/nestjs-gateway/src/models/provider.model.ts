import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import * as mongoose from 'mongoose';

export type ProviderDocument = Provider & Document;

@Schema({ timestamps: true })
export class Provider {
  @Prop({ type: String, trim: true, default: '' })
  city: string;

  @Prop({ type: String, trim: true, default: '' })
  experience: string;

  @Prop({ type: String, trim: true, default: '' })
  qualification: string;

  @Prop({ type: String, trim: true, default: '' })
  specialization: string;

  @Prop({ type: String, trim: true, default: '' })
  description: string;

  @Prop({ type: String, default: '' })
  profilePhoto: string;

  @Prop({ type: Boolean, default: true })
  available: boolean;

  @Prop({
    type: String,
    enum: ['not-applied', 'pending', 'approved', 'rejected'],
    default: 'not-applied',
  })
  applicationStatus: string;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User' })
  user: mongoose.Types.ObjectId;
}

export const ProviderSchema = SchemaFactory.createForClass(Provider);
