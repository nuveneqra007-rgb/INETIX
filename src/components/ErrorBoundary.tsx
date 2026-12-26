import { Component, type ErrorInfo, type ReactNode } from 'react';
import { WHATSAPP_PHONE } from '../utils/format';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[KINETIX ErrorBoundary]', error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0B0D10] px-6 text-center text-[#F4F5F7]">
        <p className="font-mono text-xs font-bold tracking-[0.14em] text-[#C8FF00] uppercase">
          KINETIX RD
        </p>
        <h1 className="kx-display mt-3 text-4xl sm:text-5xl">ALGO SALIÓ MAL AL CARGAR LA TIENDA</h1>
        <p className="mt-3 max-w-md text-sm text-[#A6ACB8]">
          Recarga la página para restaurar tu sesión o escríbenos directo por WhatsApp si necesitas
          completar tu pedido de inmediato.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="h-11 rounded-full bg-[#C8FF00] px-6 font-mono text-xs font-bold text-[#0B0D10] uppercase"
          >
            Recargar tienda
          </button>
          <a
            href={`https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(
              'Hola KINETIX, necesito ayuda para hacer un pedido.'
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center rounded-full border border-white/20 px-6 font-mono text-xs font-bold text-[#F4F5F7] uppercase"
          >
            Pedir por WhatsApp
          </a>
        </div>
      </div>
    );
  }
}
