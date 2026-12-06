import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  name: string;
  children: ReactNode;
}

interface State {
  error: Error | null;
  errorId: string;
}

export class TabErrorBoundary extends Component<Props, State> {
  state: State = { error: null, errorId: '' };

  static getDerivedStateFromError(error: Error): State {
    return { error, errorId: crypto.randomUUID().slice(0, 8) };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(`[TabErrorBoundary:${this.props.name}]`, error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <div role="alert">
          {this.props.name} gagal dimuat. Kode error: {this.state.errorId}
          <button type="button" onClick={() => this.setState({ error: null, errorId: '' })}>
            Coba lagi
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
