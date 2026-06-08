import 'dotenv/config';
import { emailService } from '../backend/services/emailService';

const to = process.env.TEST_EMAIL || '';
const name = process.env.TEST_NAME || 'Test User';

if (!to) {
  console.error('Please set TEST_EMAIL in environment or pass it when running the script.');
  process.exit(1);
}

(async () => {
  try {
    await emailService.sendWelcomeEmail(to, name);
    console.log('Test email sent (if transporter configured).');
  } catch (err) {
    console.error('Error sending test email:', err);
  }
})();
