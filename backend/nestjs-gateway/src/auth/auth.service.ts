import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import { compare, hash } from 'bcryptjs';
import { User } from '../users/user.entity';
import { Provider } from '../providers/provider.entity';

export class AuthService {
  constructor(
    @InjectModel('User') private userModel: Model<User>,
    @InjectModel('Provider') private providerModel: Model<Provider>,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string) {
    const user = await this.userModel.findOne({ email }).select('+password');
    if (!user) return null;

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return null;

    const { password: _pw, ...result } = user.toObject();
    return result;
  }

  async login(user: any) {
    const payload = { sub: user._id, role: user.role, email: user.email };
    const accessToken = this.jwtService.sign(payload);
    const refreshToken = await this.generateRefreshToken(user._id);

    return {
      accessToken,
      refreshToken,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    };
  }

  private async generateRefreshToken(userId: string) {
    const refreshToken = this.jwtService.sign({ sub: userId }, { expiresIn: '7d' });
    return refreshToken;
  }
}
