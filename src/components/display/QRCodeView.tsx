import React from 'react';

interface QRCodeViewProps {
  url: string;
  size?: number;
  label?: string;
}

export const QRCodeView: React.FC<QRCodeViewProps> = ({
  url,
  size = 96,
  label = 'Scan to Order via WhatsApp',
}) => {
  // Use quick QR code service with automatic fallback
  const encodedUrl = encodeURIComponent(url);
  const qrImageSrc = `https://api.qrserver.com/v1/create-qr-code/?size=${size * 2}x${size * 2}&data=${encodedUrl}&margin=1&bgcolor=ffffff&color=111827`;

  return (
    <div className="flex flex-col items-center bg-white p-2 rounded-xl shadow-lg border border-amber-500/30 text-neutral-900">
      <img
        src={qrImageSrc}
        alt="WhatsApp Order QR Code"
        width={size}
        height={size}
        className="rounded-lg object-contain bg-white"
        loading="eager"
      />
      {label && (
        <span className="text-[10px] font-bold tracking-tight text-neutral-800 mt-1 uppercase text-center max-w-[100px] leading-tight">
          {label}
        </span>
      )}
    </div>
  );
};
