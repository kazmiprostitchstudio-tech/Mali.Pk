import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Provider, ProviderDocument } from '../models/provider.model';

export class ProviderService {
  constructor(@InjectModel('Provider') private providerModel: Model<ProviderDocument>) {}

  async createProvider(userId: string, data: any) {
    const provider = new this.providerModel({
      user: userId,
      ...data,
    });
    return provider.save();
  }

  async getProviderByUser(userId: string) {
    return this.providerModel.findOne({ user: userId }).lean();
  }

  async updateProvider(userId: string, data: any) {
    return this.providerModel.findOneAndUpdate(
      { user: userId },
      { $set: data },
      { new: true, runValidators: true }
    );
  }

  async searchProviders(filters: any) {
    return this.providerModel.find(filters).lean();
  }
}
