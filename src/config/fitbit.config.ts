import { registerAs } from '@nestjs/config';

export default registerAs('fitbit', () => ({
  clientId: process.env.FITBIT_CLIENT_ID,
  clientSecret: process.env.FITBIT_CLIENT_SECRET,
  redirectUri: process.env.FITBIT_REDIRECT_URI,
  apiBaseUrl: process.env.FITBIT_API_BASE_URL || 'https://api.fitbit.com',
  webhookVerificationCode: process.env.FITBIT_WEBHOOK_VERIFICATION_CODE,
}));
