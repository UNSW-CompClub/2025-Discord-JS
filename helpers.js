import fs from 'fs';
import QRCode from 'qrcode';

export async function createQRCode(link, messageId) {
  const qr = await QRCode.toDataURL(link, {
    width: 500,
    scale: 4,
  });

  fs.writeFileSync(
    `./qrs/${messageId}.png`,
    Buffer.from(qr.split(',')[1], 'base64')
  );
}
