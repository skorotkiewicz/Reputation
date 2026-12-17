import QRCode from 'qrcode';

/** @param {URL} pageUrl */
export async function makeBadgeQr(pageUrl) {
  const url = new URL(pageUrl);
  url.search = '';
  url.hash = '';
  const href = url.href;
  const image = await QRCode.toDataURL(href, { errorCorrectionLevel: 'M', margin: 4, width: 384 });
  return { href, image };
}
