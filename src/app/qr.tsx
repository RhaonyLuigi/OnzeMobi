import React from "react";
import AccountGate from "../AccountGate";
import { QRScreen } from "../screens/Discovery";

export default function AccountScreen() {
  return (
    <AccountGate>
      <QRScreen />
    </AccountGate>
  );
}
