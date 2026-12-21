// Payment method marks. Logos: Iconify "logos" set (CC0) and PaymentFont (OFL/MIT) for iDEAL and Klarna.
// Only the methods switched on in Mollie for the Netherlands. Add Bancontact here when Belgium opens.
export const METHODS = [
  { key: 'ideal', label: 'iDEAL | Wero', src: '/payment/ideal-wero.png' },
  { key: 'visa', label: 'Visa' },
  { key: 'mastercard', label: 'Mastercard' },
  { key: 'amex', label: 'American Express' },
  { key: 'klarna', label: 'Klarna' },
  { key: 'apple-pay', label: 'Apple Pay' },
  { key: 'google-pay', label: 'Google Pay' },
];

export function PaymentIcons({ className = '' }) {
  return (
    <ul className={`payicons ${className}`} aria-label="Betaalmethoden">
      {METHODS.map((m) => (
        <li key={m.key} className={`payicon payicon--${m.key}`}>
          <img src={m.src || `/payment/${m.key}.svg`} alt={m.label} width="38" height="20" loading="lazy" />
        </li>
      ))}
    </ul>
  );
}

export function SecureCheckout() {
  return (
    <div className="securepay">
      <p className="securepay-label">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
        Veilig afrekenen
      </p>
      <PaymentIcons />
    </div>
  );
}
