"use client"

import React, { useEffect, useState } from "react"
import WelcomeVoucherModal from "@modules/account/components/welcome-voucher-modal"
import {
  consumeJustRegisteredEmail,
  getWelcomeVoucherState,
} from "@lib/util/voucher-wallet"

type WelcomeVoucherTriggerProps = {
  email?: string | null
}

export default function WelcomeVoucherTrigger({
  email,
}: WelcomeVoucherTriggerProps) {
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    if (!email) return
    const justRegistered = consumeJustRegisteredEmail(email)
    const currentVoucher = getWelcomeVoucherState(email)

    if (justRegistered && currentVoucher.status === "unclaimed") {
      setIsOpen(true)
    }
  }, [email])

  return (
    <WelcomeVoucherModal
      isOpen={isOpen}
      email={email}
      onClose={() => setIsOpen(false)}
    />
  )
}