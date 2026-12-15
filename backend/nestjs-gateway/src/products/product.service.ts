import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Product, ProductDocument } from '../models/product.model';

export class ProductService {
  constructor(@InjectModel('Product') private productModel: Model<ProductDocument>) {}

  async create(data: any) {
    const product = new this.productModel(data);
    return product.save();
  }

  async findAll(filters: any = {}) {
    return this.productModel.find(filters).lean();
  }

  async findById(id: string) {
    return this.productModel.findById(id).lean();
  }

  async update(id: string, data: any) {
    return this.productModel.findByIdAndUpdate(id, data, { new: true, runValidators: true }).lean();
  }

  async delete(id: string) {
    return this.productModel.findByIdAndDelete(id);
  }

  async toggleFeatured(id: string) {
    const product = await this.findById(id);
    if (!product) return null;
    product.isFeatured = !product.isFeatured;
    return product.save();
  }
}
