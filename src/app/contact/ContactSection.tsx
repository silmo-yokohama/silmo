"use client";
// 仕様: SCR-contact
// 設計: ARC-layers
import { mailCommand, type Outcome } from "@/domain/terminal/delivery";
import { ContactForm } from "@/features/contact/ContactForm";
import { Delivery } from "@/features/layout/terminal/Delivery";
import { usePrint } from "@/features/layout/terminal/usePrint";

/** フォームと、枠のターミナルをつなぐ。送り始めたら、ターミナルに進み具合を出す */
export function ContactSection() {
  const print = usePrint();
  const showDelivery = (subject: string, outcome: Promise<Outcome>) =>
    print([
      { kind: "command", text: mailCommand(subject) },
      { kind: "live", node: <Delivery outcome={outcome} /> },
    ]);
  return <ContactForm onSend={showDelivery} />;
}
