import type { Metadata } from "next";
import "./globals.css";
import { AppContextProvider } from "./context/AppContext";
import Header from "./components/Header";
import Footer from "./components/Footer";
import CartDrawer from "./components/CartDrawer";

export const metadata: Metadata = {
  title: "RanRu Jewellers | Luxury Jewelry Boutique",
  description: "Whether natural or lab grown, each of our diamonds is responsibly sourced and selected for its brilliant sparkle.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-white text-[#1c1c1c]">
        <AppContextProvider>
          <Header />
          <main className="flex-1 flex flex-col">{children}</main>
          <CartDrawer />
          <Footer />
        </AppContextProvider>
      </body>
    </html>
  );
}
