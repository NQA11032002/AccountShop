"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export default function ZaloButton({ inline = false }: { inline?: boolean }) {
    const pathname = usePathname();
    const linkClass = cn(
        "flex shrink-0 items-center justify-center shadow-lg",
        inline
            ? "h-10 w-10 rounded-lg"
            : "h-12 w-12 rounded-full animate-bounce",
    );

    return (
        <div className={inline
            ? "flex gap-3 sm:hidden"
            : cn(
                "fixed right-3 bottom-4 z-[9999] flex-col gap-3 sm:right-5 sm:bottom-5",
                ["/skill", "/doi-file", "/so-do-tu-duy", "/flashcard"].includes(pathname) ? "hidden sm:flex" : "flex",
            )}>
            {/* Zalo */}
            <Link
                href="https://zalo.me/0389660305"
                target="_blank"
                rel="noopener noreferrer nofollow"
                className={cn(linkClass, "bg-[#0068FF]", !inline && "transition-transform hover:scale-110 hover:rotate-6")}
            >
                <Image src="/images/contact/zalo.png" alt="Zalo" width={35} height={35} />
            </Link>

            <Link
                href="https://wa.me/+84389660305" // số điện thoại VN: bỏ số 0, thêm +84
                target="_blank"
                rel="noopener noreferrer"
                className={cn(linkClass, "bg-[#25D366]")}
            >
                <Image src="/images/contact/whatapp.png" alt="WhatsApp" width={35} height={35} />
            </Link>

        </div>
    );
}
