'use client';

import { QRCodeSVG } from 'qrcode.react';

interface QRCodeDisplayProps {
  address: string;
}

export default function QRCodeDisplay({ address }: QRCodeDisplayProps) {
  if (!address) {
    return null;
  }

  return (
    <div className="inline-block p-5 bg-white rounded-xl shadow-lg shadow-cyan/30">
      <QRCodeSVG
        value={address}
        size={240}
        level="M"
        bgColor="#ffffff"
        fgColor="#0a0e1a"
        marginSize={1}
        title={`QR code for ${address}`}
      />
    </div>
  );
}
