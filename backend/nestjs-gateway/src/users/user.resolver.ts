import { Resolver, Query, Mutation, Arg, UseMiddleware } from '@nestjs/graphql';
import { UserService } from './user.service';
import { User, UserDocument } from '../users/user.entity';
import { AuthService } from '../auth/auth.service';
import { ProductLoader } from '../common/dataloader';
import { UserLoader } from '../common/dataloader';

@Resolver(() => User)
export class UserResolver {
  constructor(
    private userService: UserService,
    private authService: AuthService,
    private productLoader: ProductLoader,
    private userLoader: UserLoader,
  ) {}

  @Query(() => [User], { name: 'users' })
  async getUsers() {
    return this.userService.findByEmail(''); // find all
  }

  @Query(() => User, { name: 'user', nullable: true })
  async getUser(@Arg('id') id: string) {
    return this.userLoader.load(id);
  }

  @Mutation(() => AuthPayload)
  async register(
    @Arg('input') input: RegisterInput,
  ) {
    const user = await this.userService.register({
      fullName: input.fullName,
      email: input.email,
      password: input.password,
      role: input.role,
      phone: input.phone,
    });

    return this.authService.login(user);
  }

  @Mutation(() => AuthPayload)
  async login(
    @Arg('input') input: LoginInput,
  ) {
    const user = await this.userService.findByEmail(input.email);
    if (!user) {
      throw new Error('User not found');
    }
    return this.authService.login(user);
  }

  @Mutation(() => Boolean)
  async toggleWishlist(@Arg('productId') productId: string) {
    return this.userService.toggleWishlist(
      this.authService.getCurrentUserId(),
      productId,
      this.authService.getCurrentUserId(),
    );
  }
}
