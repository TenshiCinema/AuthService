import { Injectable } from '@nestjs/common'
import { RpcException } from '@nestjs/microservices'
import { Account } from '@prisma/generated/client'
import { RpcStatus } from '@tenshi-cinema/common'
import {
	SendOtpRequest,
	SendOtpResponse,
	VerifyOtpRequest,
	VerifyOtpResponse
} from '@tenshi-cinema/contracts/gen/auth'

import { AuthRepository } from '@/modules/auth/auth.repository'

import { OtpService } from '../otp/otp.service'

@Injectable()
export class AuthService {
	public constructor(
		private readonly authRepository: AuthRepository,
		private readonly otpService: OtpService
	) {}

	public async sendOtp(data: SendOtpRequest): Promise<SendOtpResponse> {
		const { identifier, channel } = data

		let account: Account | null

		if (channel === 'phone')
			account = await this.authRepository.findByPhone(identifier)
		else account = await this.authRepository.findByEmail(identifier)

		if (!account)
			await this.authRepository.create({
				email: channel === 'email' ? identifier : undefined,
				phone: channel === 'phone' ? identifier : undefined
			})
		await this.otpService.send(identifier, channel as 'phone' | 'email')
		return { ok: true }
	}

	public async verifyOtp(data: VerifyOtpRequest): Promise<VerifyOtpResponse> {
		const { identifier, code, channel } = data

		let account: Account | null

		if (channel === 'phone')
			account = await this.authRepository.findByPhone(identifier)
		else account = await this.authRepository.findByEmail(identifier)

		if (!account) {
			throw new RpcException({
				code: RpcStatus.NOT_FOUND,
				details: 'Account not found'
			})
		}

		await this.otpService.verify(
			identifier,
			code,
			channel as 'phone' | 'email'
		)

		if (channel === 'phone' && !account.isPhoneVerified) {
			await this.authRepository.update(account.id, {
				isPhoneVerified: true
			})
		}

		if (channel === 'email' && !account.isEmailVerified) {
			await this.authRepository.update(account.id, {
				isEmailVerified: true
			})
		}

		return { accessToken: '123456', refreshToken: '123456' }
	}
}
