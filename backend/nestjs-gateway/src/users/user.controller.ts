import { Controller, Post, Body, Get, Param, Put, Query, UseGuards } from '@nestjs/common';
import { UserService } from './user.service';
import { AuthService } from '../auth/auth.service';
import { UserDocument } from '../users/user.entity';

@Controller('api/v1/users')
export class UserController {
  constructor(
    private userService: UserService,
    private authService: AuthService,
  ) {}

  @Post('register')
  async register(@Body() body: any) {
    const { fullName, email, password, role, phone } = body;

    // Validate role against allowed enum values
    const validRoles = ['customer', 'gardener', 'plantdoctor', 'nurseryvendor', 'admin'];
    const validatedRole = validRoles.includes(role) ? role : 'customer';

    const user = await this.userService.register({
      fullName,
      email,
      password,
      role: validatedRole,
      phone,
    });

    return this.authService.login(user);
  }

  @Post('login')
  async login(@Body() body: any) {
    const { email, password } = body;
    const user = await this.authService.validateUser(email, password);
    if (!user) {
      return { error: 'Invalid email or password' };
    }
    return this.authService.login(user);
  }

  @Get('profile')
  @UseGuards(LocalAuthGuard)
  async profile(req: any) {
    return req.user;
  }

  @Post('refresh-token')
  async refreshToken(@Body('refreshToken') refreshToken: string) {
    try {
      const payload = await this.authService.jwtService.verify(refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET,
      });
      const user = await this.userModel.findById(payload.sub);
      if (!user) throw new Error('User not found');
      return this.authService.login(user);
    } catch (error) {
      return { error: 'Invalid refresh token' };
    }
  }

  @Post(':id/wishlist')
  @UseGuards(AuthGuard)
  async toggleWishlist(@Param('id') id: string, @Body() body: any, req: any) {
    return this.userService.toggleWishlist(id, body.productId, req.user._id);
  }

  @Get(':id/wishlist')
  @UseGuards(AuthGuard)
  async getWishlist(@Param('id') id: string, req: any) {
    return this.userService.getWishlist(id, req.user._id);
  }
}
