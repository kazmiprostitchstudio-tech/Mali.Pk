import { BatchLoader } from 'dataloader';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Product, ProductDocument } from '../models/product.model';
import { User, UserDocument } from '../users/user.entity';

export class ProductLoader extends BatchLoader<string, ProductDocument> {
  constructor(@InjectModel('Product') private productModel: Model<ProductDocument>) {
    super(async (ids) => {
      const products = await this.productModel.find({
        _id: { $in: ids },
      }).lean();
      const productMap = new Map(
        products.map((p) => [p._id.toString(), p]),
      );
      return ids.map((id) => productMap.get(id) || null);
    });
  }
}

export class UserLoader extends BatchLoader<string, UserDocument> {
  constructor(@InjectModel('User') private userModel: Model<UserDocument>) {
    super(async (ids) => {
      const users = await this.userModel.find({
        _id: { $in: ids },
      }).select('+password').lean();
      const userMap = new Map(users.map((u) => [u._id.toString(), u]));
      return ids.map((id) => userMap.get(id) || null);
    });
  }
}
