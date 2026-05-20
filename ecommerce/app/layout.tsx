import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist-sans" });

export const metadata: Metadata = {
  title: "ShopNow — Buy Digital & Physical Products",
  description:
    "Your one-stop shop for digital downloads and physical goods. Pay with Stripe or Razorpay.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${geist.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-gray-50 text-gray-900">
        <Navbar />
        <main className="flex-1">{children}</main>
        <footer className="bg-white border-t border-gray-200 mt-16 py-8 text-center text-sm text-gray-500">
          © {new Date().getFullYear()} ShopNow. All rights reserved.
        </footer>
      </body>
    </html>
  );
}
