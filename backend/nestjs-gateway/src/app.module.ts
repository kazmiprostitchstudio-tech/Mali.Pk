import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { join } from 'path';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ProvidersModule } from './providers/providers.module';
import { ProductsModule } from './products/products.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
      sortSchema: true,
      playground: true,
      context: ({ req, res }) => ({ req, res }),
      subscriptions: {
        'graphql-ws': true,
        useServer: true,
        onConnect: (connectionParams, webSocket) => {
          const token = connectionParams?.Authorization?.replace('Bearer ', '');
          if (token) {
            try {
              const payload = req?.jwtService?.verify(token, {
                secret: process.env.JWT_SECRET,
              });
              return { user: payload };
            } catch {
              return { user: null };
            }
          }
          return { user: null };
        },
      },
    }),
    AuthModule,
    UsersModule,
    ProvidersModule,
    ProductsModule,
  ],
})
export class AppModule {}
