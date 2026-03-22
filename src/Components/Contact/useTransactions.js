// src/components/AdminPanel/useTransactions.js
import { useState, useEffect } from "react";
import api from "../../api/adminApi";

const toEventsArray = (txn) => {
  if (Array.isArray(txn?.events)) {
    return txn.events;
  }

  if (txn?.eventName || txn?.name || txn?.eventId) {
    return [
      {
        name: txn.eventName || txn.name || txn.eventId || "Unknown Event",
        price: Number(txn.price) || 0,
        eventId: txn.eventId,
      },
    ];
  }

  return [];
};

const normalizeTransaction = (txn, user = {}, statusFallback = "Pending", index = 0) => {
  const status = txn?.status || statusFallback;
  const trxnId =
    txn?.trxnId ||
    txn?.transactionId ||
    txn?.paymentId ||
    txn?.orderId ||
    `${user?.ABH_ID || txn?.ABH_ID || "TXN"}-${status}-${txn?.eventId || index}`;

  const rawDate = txn?.date || txn?.createdAt || user?.createdAt || "";
  const date = typeof rawDate === "string" ? rawDate.slice(0, 10) : "";

  return {
    trxnId,
    ABH_ID: txn?.ABH_ID || user?.ABH_ID || "",
    email: txn?.email || user?.email || "",
    fullName: txn?.fullName || user?.fullName || "",
    phoneNumber: txn?.phoneNumber || user?.phoneNumber || "",
    status,
    date,
    events: toEventsArray(txn),
  };
};

const flattenUserEvents = (user, key, status) => {
  const source = user?.[key];
  if (!source) return [];

  // eventsPending/eventsPaid are often stored as maps/objects:
  // { "<trxnId>": [event1, event2] }
  // We must preserve the transaction key, otherwise payment update will 404.
  if (!Array.isArray(source) && typeof source === "object") {
    return Object.entries(source).map(([txnId, events], idx) =>
      normalizeTransaction(
        {
          trxnId: txnId,
          events: Array.isArray(events) ? events : [events].filter(Boolean),
          status,
        },
        user,
        status,
        idx
      )
    );
  }

  return source.map((txn, idx) => normalizeTransaction(txn, user, status, idx));
};

const extractTransactionsFromResponse = (responseData) => {
  const transactions =
    responseData?.data?.transactions ||
    responseData?.transactions ||
    responseData?.data?.data?.transactions;

  if (Array.isArray(transactions)) {
    return transactions.map((txn, idx) => normalizeTransaction(txn, {}, txn?.status || "Pending", idx));
  }

  const users =
    responseData?.data?.users ||
    responseData?.users ||
    responseData?.data?.data?.users;

  if (!Array.isArray(users)) {
    return [];
  }

  return users.flatMap((user) => {
    const directTransactions = Array.isArray(user?.transactions)
      ? user.transactions.map((txn, idx) => normalizeTransaction(txn, user, txn?.status || "Pending", idx))
      : [];

    const pending = flattenUserEvents(user, "eventsPending", "Pending");
    const paid = flattenUserEvents(user, "eventsPaid", "Paid");

    return [...directTransactions, ...pending, ...paid];
  });
};

const useTransactions = (search, filterStatus, selectedDate) => {
  const [transactions, setTransactions] = useState([]);
  const [displayedTransactions, setDisplayedTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const fetchTransactions = async () => {
      try {
        setLoading(true);
        setError(null);

        console.log("Fetching from URL:", `${import.meta.env.VITE_BACKEND_API_URL}admin/users-events`);

        const response = await api.get("admin/users-events");
    
        if (isMounted) {
          const normalizedTransactions = extractTransactionsFromResponse(response.data);

          if (normalizedTransactions.length > 0) {
            setTransactions(normalizedTransactions);
            setDisplayedTransactions(normalizedTransactions);
          } else {
            console.warn("No transactions found in response:", response.data);
            setTransactions([]);
            setDisplayedTransactions([]);
          }
        }
      } catch (err) {
        console.error("Error fetching transactions:", err);
        if (isMounted) {
          setError("Failed to load transactions");
          setTransactions([]);
          setDisplayedTransactions([]);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchTransactions();

    return () => {
      isMounted = false;
    };
  }, []);

  // Filter transactions based on search, status, and date
  useEffect(() => {
    if (search || filterStatus !== "All" || selectedDate) {
      let filteredData = transactions.filter(
        (txn) =>
          txn.trxnId?.toLowerCase().includes(search.toLowerCase()) ||
          txn.ABH_ID?.toLowerCase().includes(search.toLowerCase()) ||
          txn.email?.toLowerCase().includes(search.toLowerCase()) ||
          txn.fullName?.toLowerCase().includes(search.toLowerCase()) ||
          (txn.events && txn.events.some(event => 
            event.name?.toLowerCase().includes(search.toLowerCase())
          ))
      );

      if (filterStatus !== "All") {
        filteredData = filteredData.filter((txn) => txn.status === filterStatus);
      }

      if (selectedDate) {
        filteredData = filteredData.filter((txn) => txn.date === selectedDate);
      }

      setDisplayedTransactions(filteredData);
    } else {
      setDisplayedTransactions(transactions);
    }
  }, [search, filterStatus, selectedDate, transactions]);

  const updateTransactionStatus = async (trxnId, ABH_ID) => {
    try {
      // Call API to update transaction status
      console.log(ABH_ID, trxnId)
      await api.post("admin/payment", { trxnId, ABH_ID });

      // Update local state
      const updatedTransactions = transactions.map((txn) =>
        txn.trxnId === trxnId ? { ...txn, status: "Paid" } : txn
      );
      
      setTransactions(updatedTransactions);
      
      // Also update displayed transactions
      setDisplayedTransactions(
        displayedTransactions.map((txn) =>
          txn.trxnId === trxnId ? { ...txn, status: "Paid" } : txn
        )
      );
    } catch (err) {
      console.error("Error updating transaction status:", err);
      const backendMessage =
        err?.response?.data?.message ||
        err?.response?.data?.errorMessage ||
        err?.message ||
        "Failed to update transaction status";
      setError(backendMessage);
    }
  };


  const DeleteTransaction = async (trxnId, ABH_ID) => {
    try {
      // Call API to update transaction status
      console.log(ABH_ID, trxnId)
      await api.post("admin/pay-delete", { trxnId, ABH_ID });

      // Update local state
      const updatedTransactions = transactions.map((txn) =>
        txn.trxnId === trxnId ? { ...txn, status: "-" } : txn
      );
      
      setTransactions(updatedTransactions);
      
      // Also update displayed transactions
      setDisplayedTransactions(
        displayedTransactions.map((txn) =>
          txn.trxnId === trxnId ? { ...txn, status: "-" } : txn
        )
      );
    } catch (err) {
      console.error("Error updating transaction status:", err);
      const backendMessage =
        err?.response?.data?.message ||
        err?.response?.data?.errorMessage ||
        err?.message ||
        "Failed to update transaction status";
      setError(backendMessage);
    }
  };

  const resetFilters = () => {
    setDisplayedTransactions(transactions);
  };

  return {
    transactions,
    displayedTransactions,
    loading,
    error,
    updateTransactionStatus,
    resetFilters,
    DeleteTransaction
  };
};

export default useTransactions;
