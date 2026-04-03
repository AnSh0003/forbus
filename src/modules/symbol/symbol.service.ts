import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Symbol } from './schemas/symbol.schema';
import { CreateSymbolDto } from './dto/create-symbol.dto';
import { UpdateSymbolDto } from './dto/update-symbol.dto';
import { SymbolsQueryDto } from './dto/symbols-query.dto';

@Injectable()
export class SymbolService {
  constructor(@InjectModel(Symbol.name) private symbolModel: Model<Symbol>) {}

  async create(dto: CreateSymbolDto): Promise<Symbol> {
    return this.symbolModel.create({
      ...dto,
      providerSymbol: dto.providerSymbol.toUpperCase(),
    });
  }

  async findAll(query: SymbolsQueryDto) {
    const page = query.page || 1;
    const count = query.count || 10;
    const skip = (page - 1) * count;

    const [data, total] = await Promise.all([
      this.symbolModel.find().skip(skip).limit(count).exec(),
      this.symbolModel.countDocuments().exec(),
    ]);

    return {
      data,
      total,
      page,
      count,
      lastPage: Math.ceil(total / count),
    };
  }

  async findOne(id: string): Promise<Symbol> {
    const symbol = await this.symbolModel.findById(id).exec();
    if (!symbol) throw new NotFoundException('Symbol not found');
    return symbol;
  }

  async findByProviderSymbol(providerSymbol: string): Promise<Symbol | null> {
    return this.symbolModel.findOne({ providerSymbol: providerSymbol.toUpperCase() }).exec();
  }

  async findAllPublic(): Promise<Symbol[]> {
    return this.symbolModel.find({ public: true }).exec();
  }

  async findAllActive(): Promise<Symbol[]> {
    return this.symbolModel.find().exec();
  }

  async update(id: string, dto: UpdateSymbolDto): Promise<Symbol> {
    const update: any = { ...dto };
    if (dto.providerSymbol) update.providerSymbol = dto.providerSymbol.toUpperCase();

    const symbol = await this.symbolModel
      .findByIdAndUpdate(id, update, { new: true })
      .exec();
    if (!symbol) throw new NotFoundException('Symbol not found');
    return symbol;
  }

  async updatePrice(providerSymbol: string, price: number): Promise<void> {
    await this.symbolModel
      .findOneAndUpdate(
        { providerSymbol: providerSymbol.toUpperCase() },
        { price },
      )
      .exec();
  }

  async remove(id: string): Promise<void> {
    const symbol = await this.symbolModel.findByIdAndDelete(id).exec();
    if (!symbol) throw new NotFoundException('Symbol not found');
  }
}
