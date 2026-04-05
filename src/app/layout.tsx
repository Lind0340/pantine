import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: {
    default: 'Patiné — Style that deepens with time',
    template: '%s | Patiné',
  },
  description: 'Your personal AI styling companion. Discover, build, and celebrate your timeless personal style.',
  keywords: ['personal styling', 'wardrobe', 'fashion', 'AI stylist', 'capsule wardrobe'],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="antialiased">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400;1,500&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-patine-white text-patine-ink font-body">
        {children}
      </body>
    </html>
  )
}
