import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { ProductResolver } from '../products/product.resolver';
import { UserResolver } from '../users/user.resolver';
import { ProviderResolver } from '../providers/provider.resolver';
import { ProductLoader } from '../common/dataloader';
import { UserLoader } from '../common/dataloader';

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: false,
      sortSchema: true,
      playground: true,
      subscriptions: {
        'graphql-ws': true,
      },
    }),
  ],
  providers: [
    ProductResolver,
    UserResolver,
    ProviderResolver,
    ProductLoader,
    UserLoader,
  ],
})
export class GraphqlModule {}
