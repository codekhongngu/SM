import { CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Journal } from 'src/journals/entities/journal.entity';
import { Repository } from 'typeorm';
export declare class OwnershipGuard implements CanActivate {
    private readonly reflector;
    private readonly journalsRepository;
    constructor(reflector: Reflector, journalsRepository: Repository<Journal>);
    canActivate(context: ExecutionContext): Promise<boolean>;
}
