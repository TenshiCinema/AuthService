import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'

import { AuthModule } from '@/modules/auth/auth.module'

import { grpcEnv } from './config'
import { PrismaModule } from './infrastructure/prisma/prisma.module'
import { RedisModule } from './infrastructure/redis/redis.module'
import { OtpModule } from './modules/otp/otp.module'

@Module({
	imports: [
		ConfigModule.forRoot({ isGlobal: true, load: [grpcEnv] }),
		AuthModule,
		PrismaModule,
		RedisModule,
		OtpModule
	]
})
export class AppModule {}
