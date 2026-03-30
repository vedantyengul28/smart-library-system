import React, { useState } from 'react';
import BarcodeScannerComponent from 'react-qr-barcode-scanner';
import { X, Camera } from 'lucide-react';
import './QRScanner.css';

const QRScanner = ({ onScan, onClose }) => {
    const [data, setData] = useState("Not Found");

    return (
        <div className="qr-scanner-overlay">
            <div className="qr-scanner-modal">
                <div className="modal-header">
                    <h3><Camera size={20} /> Scan Book QR Code</h3>
                    <button onClick={onClose}><X size={20} /></button>
                </div>
                <div className="scanner-container">
                    <BarcodeScannerComponent
                        width={400}
                        height={300}
                        onUpdate={(err, result) => {
                            if (result) {
                                setData(result.text);
                                onScan(result.text);
                            }
                        }}
                    />
                </div>
                <p className="scanner-hint">Align the QR code within the frame to scan.</p>
                <div className="scan-result">
                    Last Scan: <strong>{data}</strong>
                </div>
            </div>
        </div>
    );
};

export default QRScanner;
