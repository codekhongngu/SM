import { Repository } from 'typeorm';
import { CreateCatalogItemDto } from './dto/create-catalog-item.dto';
import { UpdateCatalogItemDto } from './dto/update-catalog-item.dto';
import { CatalogItem } from './entities/catalog-item.entity';
export declare class CatalogsService {
    private readonly catalogsRepository;
    constructor(catalogsRepository: Repository<CatalogItem>);
    getList(): Promise<CatalogItem[]>;
    create(createDto: CreateCatalogItemDto): Promise<CatalogItem>;
    update(id: string, updateDto: UpdateCatalogItemDto): Promise<CatalogItem>;
    deactivate(id: string): Promise<CatalogItem>;
}
