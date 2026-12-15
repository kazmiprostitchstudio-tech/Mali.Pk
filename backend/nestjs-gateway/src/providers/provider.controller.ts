import { Controller, Post, Body, Get, Param, Put, Query } from '@nestjs/common';
import { ProviderService } from './provider.service';

@Controller('api/v1/providers')
export class ProviderController {
  constructor(private providerService: ProviderService) {}

  @Post()
  async create(@Body() body: any) {
    return this.providerService.createProvider(body.userId, body.data);
  }

  @Get('by-user/:userId')
  async getByUser(@Param('userId') userId: string) {
    return this.providerService.getProviderByUser(userId);
  }

  @Put('by-user/:userId')
  async updateByUser(@Param('userId') userId: string, @Body() body: any) {
    return this.providerService.updateProvider(userId, body);
  }

  @Get()
  async search(@Query() filters: any) {
    return this.providerService.searchProviders(filters);
  }
}
