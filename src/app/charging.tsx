import React from "react";
import AccountGate from "../AccountGate";
import { ChargingScreen } from "../screens/Charging";

export default function AccountScreen() {
  return (
    <AccountGate>
      <ChargingScreen />
    </AccountGate>
  );
}
