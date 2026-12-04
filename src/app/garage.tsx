import React from "react";
import AccountGate from "../AccountGate";
import { GarageScreen } from "../screens/Main";

export default function AccountScreen() {
  return (
    <AccountGate>
      <GarageScreen />
    </AccountGate>
  );
}
