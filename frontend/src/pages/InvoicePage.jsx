import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { invoiceAPI } from '../api';
import toast from 'react-hot-toast';
import { FiDownload, FiPrinter } from 'react-icons/fi';

export default function InvoicePage() {
  const { bookingId } = useParams();
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    invoiceAPI.getByBookingId(bookingId).then(r => setInvoice(r.data.data || r.data))
      .catch(() => toast.error('Invoice not found')).finally(() => setLoading(false));
  }, [bookingId]);

  if (loading) return <div className="page"><div className="loading"><div className="spinner"></div></div></div>;
  if (!invoice) return <div className="page"><div className="empty-state"><p>Invoice not available</p></div></div>;

  return (
    <div className="page fade-in">
      <div className="container" style={{ maxWidth: 650, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }} className="print-hidden">
          <button className="btn btn-outline btn-sm" onClick={() => window.print()}><FiPrinter size={14}/> Print</button>
        </div>
        <div className="invoice-card">
          <div className="invoice-header">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
                <img
                  src="https://st3.depositphotos.com/22052918/32067/v/450/depositphotos_320674452-stock-illustration-letter-mg-slice-colorful-logo.jpg"
                  alt="MotoGlide Logo"
                  style={{ width: 36, height: 36, borderRadius: '6px', objectFit: 'cover' }}
                />
                <h2 style={{ fontFamily: 'Poppins', color: 'var(--primary-dark)', margin: 0 }}>MOTOGLIDE</h2>
              </div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Car Rental System</p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <h3>INVOICE</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>#{invoice.invoiceNumber || invoice.id}</p>
            </div>
          </div>
          <div className="invoice-row"><span style={{ color: 'var(--text-muted)' }}>Customer</span><span>{invoice.userName}</span></div>
          <div className="invoice-row"><span style={{ color: 'var(--text-muted)' }}>Car</span><span>{invoice.carBrand} {invoice.carModel}</span></div>
          <div className="invoice-row"><span style={{ color: 'var(--text-muted)' }}>Duration</span><span>{invoice.startDate} → {invoice.endDate}</span></div>
          <div className="invoice-row"><span style={{ color: 'var(--text-muted)' }}>Rental Amount</span><span>₹{invoice.rentalAmount?.toLocaleString()}</span></div>
          {invoice.deliveryFee > 0 && <div className="invoice-row"><span style={{ color: 'var(--text-muted)' }}>Delivery Fee</span><span>₹{invoice.deliveryFee?.toLocaleString()}</span></div>}
          {invoice.extraCharges > 0 && <div className="invoice-row"><span style={{ color: 'var(--text-muted)' }}>Extra Charges</span><span>₹{invoice.extraCharges?.toLocaleString()}</span></div>}
          {invoice.discount > 0 && <div className="invoice-row"><span style={{ color: 'var(--text-muted)' }}>Discount</span><span style={{ color: '#27ae60' }}>-₹{invoice.discount?.toLocaleString()}</span></div>}
          <div className="invoice-row invoice-total">
            <span>Total Amount</span>
            <span style={{ color: 'var(--primary-dark)' }}>₹{invoice.totalAmount?.toLocaleString()}</span>
          </div>
          <div style={{ marginTop: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
            Thank you for choosing MotoGlide Car Rental!
          </div>
        </div>
      </div>
    </div>
  );
}
