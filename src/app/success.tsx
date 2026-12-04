import React from "react";
import AccountGate from "../AccountGate";
import { SuccessScreen } from "../screens/Charging";

export default function AccountScreen() {
  return (
    <AccountGate>
      <SuccessScreen />
    </AccountGate>
  );
}
