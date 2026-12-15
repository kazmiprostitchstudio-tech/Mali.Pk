import { Resolver, Query, Mutation, Arg, Int, UseMiddleware, Ctx } from '@nestjs/graphql';
import { ProductService } from './product.service';
import { Product, ProductDocument } from '../models/product.model';
import { Context } from 'koa';
import { UseInterceptors, ClassSerializerInterceptor } from '@nestjs/common';

@Resolver(() => Product)
@UseInterceptors(ClassSerializerInterceptor)
export class ProductResolver {
  constructor(private productService: ProductService) {}

  @Query(() => [Product], { name: 'products' })
  async getProducts(
    @Arg('category', { nullable: true }) category?: string,
    @Arg('featured', { nullable: true }) featured?: boolean,
  ) {
    return this.productService.findAll({ category, isActive: true, ...(featured && { isFeatured: true }) });
  }

  @Query(() => Product, { name: 'product', nullable: true })
  async getProduct(@Arg('id') id: string) {
    return this.productService.findById(id);
  }

  @Mutation(() => Product)
  async createProduct(
    @Arg('name') name: string,
    @Arg('slug') slug: string,
    @Arg('description') description: string,
    @Arg('price') price: number,
    @Arg('category') category: string,
  ) {
    return this.productService.create({ name, slug, description, price, category });
  }

  @Mutation(() => Product)
  async updateProduct(
    @Arg('id') id: string,
    @Arg('name', { nullable: true }) name?: string,
    @Arg('description', { nullable: true }) description?: string,
    @Arg('price', { nullable: true }) price?: number,
    @Arg('category', { nullable: true }) category?: string,
    @Arg('isFeatured', { nullable: true }) isFeatured?: boolean,
  ) {
    return this.productService.update(id, { name, description, price, category, isFeatured });
  }
}
