import { CatalogsService } from './catalogs.service';
import { CreateCatalogItemDto } from './dto/create-catalog-item.dto';
import { UpdateCatalogItemDto } from './dto/update-catalog-item.dto';
export declare class CatalogsController {
    private readonly catalogsService;
    constructor(catalogsService: CatalogsService);
    getList(): Promise<import("./entities/catalog-item.entity").CatalogItem[]>;
    create(createDto: CreateCatalogItemDto): Promise<import("./entities/catalog-item.entity").CatalogItem>;
    update(id: string, updateDto: UpdateCatalogItemDto): Promise<import("./entities/catalog-item.entity").CatalogItem>;
    deactivate(id: string): Promise<import("./entities/catalog-item.entity").CatalogItem>;
}
