import './globals.css';

export const metadata = {
  title: 'அதிர்ஷ்டக் குலுக்கல் – Lucky Draw Raffle · ATS Muperum Vizha',
  description: 'ATS Muperum Vizha lucky draw raffle – top 3 winners',
  icons: { icon: '/img/favicon.png' },
};

export const viewport = { themeColor: '#2a0622' };

export default function RootLayout({ children }) {
  return (
    <html lang="ta">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700&family=Noto+Sans+Tamil:wght@400;500;600;700;800&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
