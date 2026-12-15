import { Strategy } from 'passport-local';
import { AuthService } from './auth.service';

export class LocalStrategy extends Strategy {
  constructor(private authService: AuthService) {
    super({ usernameField: 'email' });
  }

  async authenticate(email: string, password: string, done: any) {
    try {
      const user = await this.authService.validateUser(email, password);
      if (!user) {
        return done(null, false, { message: 'Invalid email or password.' });
      }
      return done(null, user);
    } catch (error) {
      return done(error);
    }
  }
}
