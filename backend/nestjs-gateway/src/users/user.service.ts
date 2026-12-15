import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from '../users/user.entity';
import { SignupDto } from '../auth/dto/signup.dto';

export class UserService {
  constructor(@InjectModel('User') private userModel: Model<User>) {}

  async register(dto: SignupDto) {
    const exists = await this.userModel.findOne({ email: dto.email });
    if (exists) throw new Error('Email already registered');

    const user = new this.userModel({
      fullName: dto.fullName,
      email: dto.email,
      password: dto.password,
      role: dto.role || 'customer',
      phone: dto.phone,
    });

    return user.save();
  }

  async findByEmail(email: string) {
    return this.userModel.findOne({ email }).lean();
  }

  async findById(id: string) {
    return this.userModel.findById(id).lean();
  }

  async toggleWishlist(userId: string, productId: string, currentUserId: string) {
    const user = await this.userModel.findById(userId);
    if (!user) return null;

    const index = user.wishlist.indexOf(productId);
    if (index === -1) {
      user.wishlist.push(productId);
    } else {
      user.wishlist.splice(index, 1);
    }

    return user.save();
  }

  async getWishlist(userId: string, currentUserId: string) {
    const user = await this.userModel.findById(userId).select('wishlist').lean();
    return user?.wishlist || [];
  }
}
