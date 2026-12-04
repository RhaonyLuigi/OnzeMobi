import React from "react";
import AccountGate from "../AccountGate";
import { TripScreen } from "../screens/Trip";

export default function AccountScreen() {
  return (
    <AccountGate>
      <TripScreen />
    </AccountGate>
  );
}
