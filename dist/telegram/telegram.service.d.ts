import { ConfigService } from '@nestjs/config';
export declare class TelegramService {
    private readonly configService;
    constructor(configService: ConfigService);
    sendMessage(chatId: string, message: string): Promise<void>;
}
