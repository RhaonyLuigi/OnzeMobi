import React from "react";
import AccountGate from "../AccountGate";
import { ProfileScreen } from "../screens/Main";

export default function AccountScreen() {
  return (
    <AccountGate>
      <ProfileScreen />
    </AccountGate>
  );
}
