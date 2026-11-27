import React from "react";
import Layout from "@/components/layouts/Layout";
import WithdrawTransactionsTable from "@/components/tables/WithdrawTransactionsTable";

const transactionsPage: React.FC = () => {
    return (
        <Layout>
            <WithdrawTransactionsTable />
        </Layout>
    );
};

export default transactionsPage;
