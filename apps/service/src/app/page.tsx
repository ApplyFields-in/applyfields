import Home from './home-client';

// The home screen is a client component, so its canonical address lives here.
export const metadata = { alternates: { canonical: '/' } };

export default function Page() {
  return <Home />;
}
