import React from 'react';
import { Layers } from 'lucide-react';
import DrugPurchaseReportPageTemplate from './DrugPurchaseReportPageTemplate';

const DrugStockAndSaleReport = () => {
    return (
        <DrugPurchaseReportPageTemplate
            reportKey="stock_and_sale"
            title="Stock and Sale Report"
            description="Product-wise Opening, Purchase, S.Return, Dept.Receipts, Sales, Purch.Ret, Dept Iss, Cl. Stock, and Pur.Value across IP, OP & Drug Purchase."
            icon={Layers}
        />
    );
};

export default DrugStockAndSaleReport;
