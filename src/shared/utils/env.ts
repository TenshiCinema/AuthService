import { ClassConstructor, plainToClass } from 'class-transformer'
import { validateSync } from 'class-validator'

export function validateEnv<T extends object>(
	config: Record<string, string | undefined>,
	envVariablesClass: ClassConstructor<T>
) {
	const validatedConfig = plainToClass(envVariablesClass, config, {
		enableImplicitConversion: true
	})

	const errors = validateSync(validatedConfig, {
		skipMissingProperties: false
	})

	if (errors.length > 0) {
		const errorMessage = errors
			.map(
				err =>
					`\nError in ${err.property}:\n` +
					Object.entries(err.constraints)
						.map(([key, value]) => `${key}: ${value}`)
						.join('\n')
			)
			.join('\n')
		console.error(errorMessage.toString())

		throw new Error(errorMessage)
	}

	return validatedConfig
}
