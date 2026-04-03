"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CatalogsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const catalog_item_entity_1 = require("./entities/catalog-item.entity");
let CatalogsService = class CatalogsService {
    constructor(catalogsRepository) {
        this.catalogsRepository = catalogsRepository;
    }
    getList() {
        return this.catalogsRepository.find({ order: { createdAt: 'DESC' } });
    }
    async create(createDto) {
        const exists = await this.catalogsRepository.findOne({ code: createDto.code });
        if (exists) {
            throw new common_1.BadRequestException('Mã catalog đã tồn tại');
        }
        const catalogItem = this.catalogsRepository.create(createDto);
        return this.catalogsRepository.save(catalogItem);
    }
    async update(id, updateDto) {
        const existing = await this.catalogsRepository.findOne(id);
        if (!existing) {
            throw new common_1.NotFoundException('Không tìm thấy catalog');
        }
        if (updateDto.code && updateDto.code !== existing.code) {
            const duplicate = await this.catalogsRepository.findOne({ code: updateDto.code });
            if (duplicate) {
                throw new common_1.BadRequestException('Mã catalog đã tồn tại');
            }
        }
        Object.assign(existing, updateDto);
        return this.catalogsRepository.save(existing);
    }
    async deactivate(id) {
        const existing = await this.catalogsRepository.findOne(id);
        if (!existing) {
            throw new common_1.NotFoundException('Không tìm thấy catalog');
        }
        existing.isActive = false;
        return this.catalogsRepository.save(existing);
    }
};
CatalogsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(catalog_item_entity_1.CatalogItem)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], CatalogsService);
exports.CatalogsService = CatalogsService;
//# sourceMappingURL=catalogs.service.js.map