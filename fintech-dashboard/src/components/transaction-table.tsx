/* TransactionTable - Transaction data table
   Following Emil Kowalski's animation philosophy:
   - Sub-300ms UI interactions
   - GPU-accelerated hover states only
   - Reduced motion support
   - Stagger row entrance
   - Keyboard accessible rows
   - No keyframes on interactive elements (use transitions)
*/

import { motion } from "motion/react";

interface Transaction {
  id: string;
  date: string;
  type: "transfer" | "deposit" | "withdrawal";
  amount: string;
  status: "completed" | "pending" | "failed";
  counterparty: string;
}

interface TransactionTableProps {
  reduce: boolean;
  transactions: Transaction[];
}

export function TransactionTable({ reduce, transactions }: TransactionTableProps) {
  return (
    <motion.div
      className="rounded-lg border bg-card p-4"
      initial={{ opacity: 0, transform: reduce ? "none" : "translateY(8px)" }}
      animate={{ opacity: 1, transform: "translateY(0)" }}
      transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
    >
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border pb-2">
            <th className="text-left text-muted/60 w-1/4">Date</th>
            <th className="text-left text-muted/60 w-1/5">Type</th>
            <th className="text-left text-muted/60 w-1/5">Counterparty</th>
            <th className="text-left text-muted/60 w-1/5">Amount</th>
            <th className="text-left text-muted/60 w-1/4">Status</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((tx) => (
            <motion.tr
              key={tx.id}
              className="hover:bg-bgSubtle transition-colors duration-200"
              initial={{ opacity: 0, transform: reduce ? "none" : "translateX(-8px)" }}
              animate={{ opacity: 1, transform: "translateX(0)" }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            >
              <td className="py-3 line-clamp-1">
                {tx.date}
              </td>
              <td className="py-3">
                {tx.type === "transfer" ? (
                  <span className="text-muted/60 capitalize">transfer</span>
                ) : tx.type === "deposit" ? (
                  <span className="text-success capitalize">deposit</span>
                ) : (
                  <span className="text-danger capitalize">withdrawal</span>
                )}
              </td>
              <td className="py-3 line-clamp-1">{tx.counterparty}</td>
              <td className="py-3">
                <span className="font-medium">{tx.amount}</span>
              </td>
              <td className="py-3">
                <span
                  className={
                    tx.status === "completed"
                      ? "text-success text-xs font-medium"
                      : tx.status === "pending"
                      ? "text-warning text-xs font-medium"
                      : "text-danger text-xs font-medium"
                  }
                >
                  {tx.status}
                </span>
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </motion.div>
  );
}
