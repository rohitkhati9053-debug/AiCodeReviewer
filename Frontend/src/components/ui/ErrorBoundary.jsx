import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.error('UI crashed', error);
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="center-screen">
          <div>
            <h1>Something broke</h1>
            <p>Refresh the page and try again.</p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
