import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import * as mongoose from 'mongoose';

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User {
  @Prop({ type: String, required: true, unique: true, lowercase: true, trim: true })
  email: string;

  @Prop({ type: String, required: true, trim: true, maxlength: 120 })
  fullName: string;

  @Prop({ type: String, trim: true, default: '', maxlength: 30 })
  phone: string;

  @Prop({ type: String, trim: true, default: '', maxlength: 120 })
  city: string;

  @Prop({ type: String, required: true, minlength: 8, select: false })
  password: string;

  @Prop({
    type: String,
    enum: ['customer', 'gardener', 'plantdoctor', 'nurseryvendor', 'admin'],
    default: 'customer',
    index: true,
  })
  role: string;

  @Prop({ type: Boolean, default: true, index: true })
  isActive: boolean;

  @Prop({ type: Number, default: 0 })
  authVersion: number;

  @Prop({ type: String, trim: true, default: '' })
  address: string;

  @Prop({ type: mongoose.Schema.Types.Mixed, default: {} })
  provider: any;

  @Prop([
    { type: mongoose.Schema.Types.ObjectId, ref: 'Product' }
  ])
  wishlist: mongoose.Types.ObjectId[];

  @Prop({
    emailNotifications: { type: Boolean, default: true },
    orderUpdates: { type: Boolean, default: true },
    bookingUpdates: { type: Boolean, default: true },
    consultationUpdates: { type: Boolean, default: true },
  })
  settings: any;

  @Prop({ type: String, select: false })
  refreshTokenHash: string;

  @Prop({ type: String, select: false })
  passwordResetTokenHash: string;

  @Prop({ type: Date, select: false })
  passwordResetExpires: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);
