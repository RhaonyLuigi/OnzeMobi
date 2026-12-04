import React from "react";
import AccountGate from "../AccountGate";
import { SummaryScreen } from "../screens/Charging";

export default function AccountScreen() {
  return (
    <AccountGate>
      <SummaryScreen />
    </AccountGate>
  );
}
