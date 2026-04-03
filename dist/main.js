"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const fs_1 = require("fs");
const path_1 = require("path");
const app_module_1 = require("./app.module");
async function bootstrap() {
    var _a;
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.enableCors({
        origin: ((_a = process.env.FE_ORIGIN) === null || _a === void 0 ? void 0 : _a.split(',').map((item) => item.trim())) || [
            'http://localhost:5173',
            'http://localhost:3000',
        ],
        credentials: true,
    });
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
    }));
    const staticPaths = [
        (0, path_1.join)(process.cwd(), 'public'),
        (0, path_1.join)(__dirname, 'public'),
        (0, path_1.join)(__dirname, '..', 'public'),
    ];
    staticPaths.forEach((path) => {
        if ((0, fs_1.existsSync)(path)) {
            app.useStaticAssets(path);
        }
    });
    const port = Number(process.env.PORT || 3000);
    await app.listen(port);
}
bootstrap();
//# sourceMappingURL=main.js.map