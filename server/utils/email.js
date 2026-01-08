import nodemailer from 'nodemailer';

const isDevelopment = process.env.NODE_ENV !== 'production';

const useConsoleLog = process.env.USE_CONSOLE_EMAIL === 'true';

if (!global.emailConfigLogged) {
  console.log('\n📧 Email Configuration:');
  console.log('  NODE_ENV:', process.env.NODE_ENV || 'development');
  console.log('  USE_CONSOLE_EMAIL:', process.env.USE_CONSOLE_EMAIL);
  console.log('  SMTP_USER:', process.env.SMTP_USER ? 'SET (' + process.env.SMTP_USER + ')' : 'NOT SET');
  console.log('  useConsoleLog:', useConsoleLog);
  console.log('  Mode:', useConsoleLog ? 'CONSOLE (codes will be printed here)' : 'SMTP (codes will be sent via email)');
  console.log('');
  global.emailConfigLogged = true;
}

let transporter = null;
if (!useConsoleLog) {
  const smtpUser = process.env.SMTP_USER || process.env.EMAIL_USER;
  const smtpPass = process.env.SMTP_PASS || process.env.EMAIL_PASSWORD;
  
  if (!smtpUser || !smtpPass) {
    console.warn('⚠️  SMTP credentials not fully configured. Falling back to console mode.');
    console.warn('  Set SMTP_USER and SMTP_PASS in .env to send real emails.');
  } else {
    const smtpConfig = {
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: false, // true для 465, false для других портов
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    };

    transporter = nodemailer.createTransport(smtpConfig);
    
    transporter.verify((error, success) => {
      if (error) {
        console.error('❌ SMTP connection verification failed:');
        console.error('  Error:', error.message);
        console.error('  Code:', error.code);
        if (error.code === 'EAUTH') {
          console.error('\n⚠️  GMAIL AUTHENTICATION ERROR:');
        }
      } else {
        console.log('✅ SMTP connection verified successfully');
        console.log('  Ready to send emails via:', smtpUser);
      }
    });
  }
}

/**
 * Отправляет код верификации на email
 */
export const sendEmailVerificationCode = async (email, code) => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Подтверждение email</title>
    </head>
    <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f9f9f9; padding: 30px;">
      <div style="background: linear-gradient(135deg, #6f2232, #8b2e43); padding: 20px; border-radius: 10px 10px 0 0; text-align: center;">
        <h1 style="color: white; margin: 0;">MDYnasty Cases</h1>
      </div>
      
      <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
        <h2 style="color: #333; margin-top: 0;">Подтверждение email</h2>
        
        <p style="color: #666; line-height: 1.6;">Вы начали регистрацию в сервисе "Кейсы Dota 2". Для завершения регистрации введите следующий код:</p>
        
        <div style="text-align: center; margin: 30px 0;">
          <div style="font-size: 36px; letter-spacing: 10px; font-weight: bold; color: #6f2232; 
                      padding: 20px; background: #f5f5f5; border-radius: 8px; display: inline-block; font-family: monospace;">
            ${code}
          </div>
        </div>
        
        <p style="color: #666; font-size: 14px; line-height: 1.6;">
          <strong>Код действителен в течение 15 минут.</strong><br>
          Если вы не регистрировались на нашем сервисе, проигнорируйте это письмо.
        </p>
        
        <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
        
        <div style="color: #999; font-size: 12px; text-align: center;">
          <p style="margin: 5px 0;">© ${new Date().getFullYear()} Кейсы Dota 2. Все права защищены.</p>
          <p style="margin: 5px 0;">Это автоматическое письмо, пожалуйста, не отвечайте на него.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const mailOptions = {
    from: `"Кейсы Dota 2" <${process.env.SMTP_USER || process.env.EMAIL_USER || 'noreply@example.com'}>`,
    to: email,
    subject: 'Код подтверждения регистрации',
    html,
  };

  console.log('\n🔍 [EMAIL] sendEmailVerificationCode called');
  console.log('  Email:', email);
  console.log('  Code:', code);
  console.log('  useConsoleLog:', useConsoleLog);
  
  if (useConsoleLog) {
    console.log('\n' + '='.repeat(70));
    console.log('📧 EMAIL VERIFICATION CODE (CONSOLE MODE)');
    console.log('='.repeat(70));
    console.log(`📬 To: ${email}`);
    console.log(`🔑 Code: ${code}`);
    console.log('='.repeat(70));
    console.log('⚠️  ВНИМАНИЕ: Код выводится в консоль, так как USE_CONSOLE_EMAIL=true');
    console.log('='.repeat(70) + '\n');
    return Promise.resolve();
  }

  if (!transporter) {
    console.error('Email transporter not configured. Falling back to console log.');
    console.log('\n' + '='.repeat(60));
    console.log('📧 EMAIL VERIFICATION CODE (CONSOLE MODE)');
    console.log('='.repeat(60));
    console.log(`To: ${email}`);
    console.log(`Code: ${code}`);
    console.log('='.repeat(60) + '\n');
    return Promise.resolve();
  }

  try {
    console.log('📤 Attempting to send email via SMTP...');
    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ Verification code sent to ${email}`);
    console.log('  Message ID:', info.messageId);
    return Promise.resolve();
  } catch (error) {
    console.error('❌ Error sending email:', error.message);
    console.error('  Error code:', error.code);
    console.error('  Error command:', error.command);
    
    // Специальная обработка ошибок Gmail
    if (error.code === 'EAUTH' || error.message.includes('Invalid login')) {
      console.error('\n⚠️  GMAIL AUTHENTICATION ERROR:');
      console.error('  Проблема: Неверные учетные данные или требуется пароль приложения');
      console.error('  Решение:');
      console.error('    1. Включите двухфакторную аутентификацию в Google аккаунте');
      console.error('    2. Создайте пароль приложения:');
      console.error('       - Перейдите: https://myaccount.google.com/apppasswords');
      console.error('       - Выберите "Почта" и "Другое устройство"');
      console.error('       - Используйте сгенерированный пароль в SMTP_PASS');
      console.error('    3. Или установите USE_CONSOLE_EMAIL=true для консольного режима\n');
    }
    
    // В режиме разработки выводим код в консоль при ошибке
    if (isDevelopment) {
      console.log('\n' + '='.repeat(70));
      console.log('📧 EMAIL VERIFICATION CODE (FALLBACK - Email failed)');
      console.log('='.repeat(70));
      console.log(`📬 To: ${email}`);
      console.log(`🔑 Code: ${code}`);
      console.log('='.repeat(70));
      console.log('⚠️  Email отправка не удалась, код выведен в консоль');
      console.log('='.repeat(70) + '\n');
      return Promise.resolve();
    }
    
    throw new Error('Ошибка отправки email: ' + error.message);
  }
};

/**
 * Проверяет валидность email
 */
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

