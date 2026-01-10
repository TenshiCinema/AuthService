import {
	Injectable,
	Logger,
	OnModuleDestroy,
	OnModuleInit
} from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@prisma/generated/client'

@Injectable()
export class PrismaService
	extends PrismaClient
	implements OnModuleInit, OnModuleDestroy
{
	private readonly logger = new Logger(PrismaService.name)

	public constructor(private readonly config: ConfigService) {
		const adapter = new PrismaPg({
			user: config.getOrThrow<string>('POSTGRES_USER'),
			password: config.getOrThrow<string>('POSTGRES_PASSWORD'),
			database: config.getOrThrow<string>('POSTGRES_DATABASE'),
			host: config.getOrThrow<string>('POSTGRES_HOST'),
			port: config.getOrThrow<number>('POSTGRES_PORT')
		})

		super({ adapter })
	}

	public async onModuleInit(): Promise<void> {
		const start = Date.now()
		this.logger.log('Connecting to Database...')

		try {
			await this.$connect()

			const ms = Date.now() - start

			this.logger.log(`Database connection established (time=${ms}ms)`)
		} catch (error) {
			this.logger.error(`failed to connect to Database: ${error}`)
			throw error
		}
	}

	public async onModuleDestroy(): Promise<void> {
		this.logger.log('disconnecting from Database...')

		try {
			await this.$disconnect()

			this.logger.log('database connection closed')
		} catch (error) {
			this.logger.error(`failed to connect from Database: ${error}`)
			throw error
		}
	}
}
