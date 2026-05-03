import { AlertTriangle, Home, RefreshCw } from "lucide-react";
import React, { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  onNavigateHome?: () => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export default class PageErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Page error caught by boundary:", error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="min-h-screen bg-background flex items-center justify-center p-6"
          dir="rtl"
        >
          <div className="max-w-md w-full text-center animate-fade-in">
            {/* Icon */}
            <div className="w-20 h-20 rounded-full bg-destructive/10 border border-destructive/20 flex items-center justify-center mx-auto mb-6">
              <AlertTriangle className="w-10 h-10 text-destructive" />
            </div>

            {/* Title */}
            <h1 className="text-2xl font-bold text-foreground mb-3 font-cairo">
              حدث خطأ في تحميل الصفحة
            </h1>

            {/* Description */}
            <p className="text-muted-foreground mb-8 leading-relaxed">
              عذراً، حدث خطأ غير متوقع. يمكنك المحاولة مرة أخرى أو العودة للصفحة
              الرئيسية.
            </p>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                type="button"
                onClick={this.handleRetry}
                className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-secondary text-foreground font-semibold transition-all hover:bg-secondary/80 active:scale-95"
              >
                <RefreshCw className="w-4 h-4" />
                <span>إعادة المحاولة</span>
              </button>

              {this.props.onNavigateHome && (
                <button
                  type="button"
                  onClick={this.props.onNavigateHome}
                  className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all active:scale-95"
                  style={{
                    background:
                      "linear-gradient(135deg, oklch(0.85 0.14 75), oklch(0.65 0.16 65))",
                    color: "oklch(0.08 0.005 240)",
                    boxShadow: "0 4px 15px oklch(0.75 0.14 75 / 0.3)",
                  }}
                >
                  <Home className="w-4 h-4" />
                  <span>العودة للرئيسية</span>
                </button>
              )}
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
