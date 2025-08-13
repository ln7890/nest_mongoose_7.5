import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Category } from './schemas/category.schema';
import { Model } from 'mongoose';
import { threadId } from 'worker_threads';
import { addAbortListener } from 'events';

@Injectable()
export class CategoryService {
  constructor(
    @InjectModel(Category.name) private readonly categoryModel: Model<Category>,
  ) {}

  async create(createCategoryDto: CreateCategoryDto) {
    const existCategory = await this.categoryModel.findOne({
      name: createCategoryDto.name,
    });
    if (existCategory) {
      throw new ConflictException(`Category exist already`);
    }
    const category = new this.categoryModel(createCategoryDto);
    category.save();
    return category;
  }

  async findAll() {
    const categories = await this.categoryModel.find();
    return categories;
  }

  async findOne(id: string) {
    const category = await this.categoryModel.findById(id);
    if (!category) {
      throw new NotFoundException(`Category not found`);
    }
    return category;
  }

  async update(id: string, updateCategoryDto: UpdateCategoryDto) {
    let res = await this.categoryModel.findOne({
      name: updateCategoryDto.name,
    });
    if (res) {
      throw new ConflictException(`This category exists already`);
    }
    const category = await this.categoryModel.findByIdAndUpdate(
      id,
      updateCategoryDto,
      { new: true },
    );
    if (!category) {
      throw new NotFoundException(`Category not found`);
    }

    return category;
  }

  async remove(id: string) {
    await this.categoryModel.findByIdAndDelete(id);
    return `Category deleted`;
  }
}
