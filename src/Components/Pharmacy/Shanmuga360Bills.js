import React from "react";
import OPPharmacyViewBills from "./PharmacyViewBills";

export default function Shanmuga360Bills(props) {
  return (
    <OPPharmacyViewBills
      apiEndpoint="shanmuga360_view_bills/"
      pageTitle="Shanmuga 360 Bills — View Bills"
      showOrderId={true}
      {...props}
    />
  );
}
