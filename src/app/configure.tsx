import React from "react";
import AccountGate from "../AccountGate";
import { ConfigureScreen } from "../screens/Charging";

export default function AccountScreen() {
  return (
    <AccountGate>
      <ConfigureScreen />
    </AccountGate>
  );
}
