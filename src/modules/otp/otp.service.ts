import { Injectable } from '@nestjs/common'
import { RpcException } from '@nestjs/microservices'
import { RpcStatus } from '@tenshi-cinema/common'
import { createHash } from 'node:crypto'
import { generateCode } from 'patcode'

import { RedisService } from '@/infrastructure/redis/redis.service'

@Injectable()
export class OtpService {
	public constructor(private readonly redisService: RedisService) {}

	public async send(identifier: string, channel: 'phone' | 'email') {
		const { code, hashed } = this.generate()

		await this.redisService.set(
			`otp:${channel}:${identifier}`,
			hashed,
			'EX',
			300
		)

		console.debug('CODE: ' + code)

		return code
	}

	public async verify(
		identifier: string,
		code: string,
		channel: 'phone' | 'email'
	) {
		const storedHash = await this.redisService.get(
			`otp:${channel}:${identifier}`
		)

		if (!storedHash) {
			throw new RpcException({
				code: RpcStatus.UNAUTHENTICATED,
				details: 'Invalid or expired code'
			})
		}

		const incomingHash = createHash('sha256').update(code).digest('hex')

		if (storedHash !== incomingHash) {
			throw new RpcException({
				code: RpcStatus.UNAUTHENTICATED,
				details: 'Invalid or expired code'
			})
		}

		await this.redisService.del(`otp:${channel}:${identifier}`)
	}

	private generate() {
		const code = generateCode()
		const hashed = createHash('sha256').update(String(code)).digest('hex')

		return { code, hashed }
	}
}
