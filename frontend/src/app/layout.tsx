import type {Metadata} from "next";
import localFont from "next/font/local";
import {Toaster} from 'react-hot-toast';
import "./globals.css";
import React from "react";

const inter = localFont({ src: "../fonts/InterVariable.woff2", weight: "100 900", variable: "--font-texto", display: "swap" });
const titulo = localFont({ src: "../fonts/PlusJakartaSans-Variable.woff2", weight: "200 800", variable: "--font-titulo", display: "swap" });

export const metadata: Metadata = {
    title: "SIA - Movimento Escalada de Brasília",
    description: "Sistema Integrado do Alpinista"
};

export default function RootLayout({
    children,
}: Readonly <{
    children: React.ReactNode;
}>) {
    return (
        <html lang="pt-BR">
            <body className={`${inter.className} ${inter.variable} ${titulo.variable} bg-escalada-fundo text-escalada-texto min-h-screen`}>
                <Toaster position = "bottom-right" reverseOrder={false} containerStyle={{ bottom: "calc(5rem + env(safe-area-inset-bottom))" }} />
                {children}
            </body>
        </html>
    );
}
