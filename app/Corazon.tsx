// El corazón del logo, dibujado a mano.
export default function Corazon({ tam = 14 }: { tam?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={tam} height={tam} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="corazon">
      <path d="M12 20.5C8 16.5 3.5 13 3.8 8.6 4 5.6 6.4 3.8 8.8 4.2c1.6.3 2.6 1.6 3.2 3.2.7-1.7 1.9-3 3.6-3.2 2.5-.3 4.6 1.7 4.6 4.4 0 4.4-4.4 8-8.2 11.9" />
    </svg>
  );
}
