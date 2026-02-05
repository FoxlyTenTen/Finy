"use client";

import { useState, useMemo, useEffect } from "react";

import { ItineraryCard } from "@/components/ItineraryCard";
import { BudgetBreakdown } from "@/components/BudgetBreakdown";
import { WeatherCard } from "@/components/WeatherCard";
import { ProductCard } from "@/components/ProductCard";
import { type ItineraryData, type BudgetData, type WeatherData, type RestaurantData, type ProductResearchData, type TransactionData, type FinancialPlanData, type MasterFinancialPlanData, type SummaryPlanData, type FeasibilityData, type InvestmentStrategyData } from "@/components/types";
import { FinancialPlanCard } from "@/components/FinancialPlanCard";
import { MasterPlanCard } from "@/components/MasterPlanCard";
import { SummaryPlanCard } from "@/components/SummaryPlanCard";
import { FeasibilityCard } from "@/components/FeasibilityCard";
import { InvestmentCard } from "@/components/InvestmentCard";
import { DownloadReportButton } from "@/components/DownloadReportButton";
import { TransactionList } from "@/components/TransactionList";
import { SetBudgetModal } from "@/components/SetBudgetModal";
import dynamic from "next/dynamic";
const TravelChat = dynamic(() => import("@/components/travel-chat"), {
  ssr: false, // CRITICAL: Prevents hydration errors
});

export default function Home() {
  const [itineraryData, setItineraryData] = useState<ItineraryData | null>(null);
  const [budgetData, setBudgetData] = useState<BudgetData | null>(null);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [restaurantData, setRestaurantData] = useState<RestaurantData | null>(null);
  const [productData, setProductData] = useState<ProductResearchData | null>(null);
  const [transactionData, setTransactionData] = useState<TransactionData | null>(null);
  const [financialPlanData, setFinancialPlanData] = useState<FinancialPlanData | null>(null);
  const [masterPlanData, setMasterPlanData] = useState<MasterFinancialPlanData | null>(null);
  const [summaryPlanData, setSummaryPlanData] = useState<SummaryPlanData | null>(null);
  const [feasibilityData, setFeasibilityData] = useState<FeasibilityData | null>(null);
  const [investmentData, setInvestmentData] = useState<InvestmentStrategyData | null>(null);


  const [activeTab, setActiveTab] = useState<'banking' | 'planning'>('planning');


  // Calculate Banking Metrics from Real-Time Transaction Data
  const bankingMetrics = useMemo(() => {
    if (!transactionData?.transactions) return { balance: 0, income: 0, expense: 0 };

    let income = 0;
    let expense = 0;

    transactionData.transactions.forEach((t) => {
      const amt = Number(t.amount) || 0;
      if (t.type?.toLowerCase() === 'income') {
        income += amt;
      } else {
        expense += amt;
      }
    });

    return {
      balance: income - expense,
      income,
      expense
    };
  }, [transactionData]);

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat('en-MY', { style: 'currency', currency: 'MYR' }).format(val);



  // Manual Transaction Management
  const [showAddModal, setShowAddModal] = useState(false);
  const [showBudgetModal, setShowBudgetModal] = useState(false);
  const [newTxn, setNewTxn] = useState({ description: '', amount: '', type: 'expense', category: 'Groceries', notes: '' });

  const refreshTransactions = async () => {
    try {
      const res = await fetch('/api/transactions');
      const data = await res.json();
      if (data.status === 'success') {
        // Ensure data matches TransactionData type
        setTransactionData(data);
      }
    } catch (e) {
      console.error("Failed to fetch transactions", e);
    }
  };

  useEffect(() => {
    refreshTransactions();
  }, []);

  const handleDeleteTransaction = async (id: string) => {
    if (confirm("Delete this transaction?")) {
      await fetch(`/api/transactions?transaction_id=${id}`, { method: 'DELETE' });
      refreshTransactions();
    }
  };

  const handleAddTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTxn.amount || !newTxn.description) return;

    await fetch('/api/transactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: newTxn.description, // Mapped to name
        description: newTxn.notes, // New notes field
        amount: Number(newTxn.amount),
        type: newTxn.type,
        category: newTxn.category,
        date: new Date().toISOString()
      })
    });
    setShowAddModal(false);
    setNewTxn({ description: '', amount: '', type: 'expense', category: 'Groceries', notes: '' });
    refreshTransactions();
  };

  return (
    <div className="relative flex h-screen overflow-hidden bg-[#DEDEE9] p-2">
      {/* Background Blobs ... */}
      <div className="absolute w-[445.84px] h-[445.84px] left-[1040px] top-[11px] rounded-full z-0"
        style={{ background: 'rgba(255, 172, 77, 0.2)', filter: 'blur(103.196px)' }} />
      <div className="absolute w-[609.35px] h-[609.35px] left-[1338.97px] top-[624.5px] rounded-full z-0"
        style={{ background: '#C9C9DA', filter: 'blur(103.196px)' }} />
      <div className="absolute w-[609.35px] h-[609.35px] left-[670px] top-[-365px] rounded-full z-0"
        style={{ background: '#C9C9DA', filter: 'blur(103.196px)' }} />
      <div className="absolute w-[609.35px] h-[609.35px] left-[507.87px] top-[702.14px] rounded-full z-0"
        style={{ background: '#F3F3FC', filter: 'blur(103.196px)' }} />
      <div className="absolute w-[445.84px] h-[445.84px] left-[127.91px] top-[331px] rounded-full z-0"
        style={{ background: 'rgba(255, 243, 136, 0.3)', filter: 'blur(103.196px)' }} />
      <div className="absolute w-[445.84px] h-[445.84px] left-[-205px] top-[802.72px] rounded-full z-0"
        style={{ background: 'rgba(255, 172, 77, 0.2)', filter: 'blur(103.196px)' }} />

      {/* Add Transaction Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
            <h3 className="text-xl font-bold mb-4">Add Transaction</h3>
            <form onSubmit={handleAddTransaction} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Transaction Name</label>
                <input
                  type="text"
                  value={newTxn.description}
                  onChange={e => setNewTxn({ ...newTxn, description: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-lg"
                  placeholder="e.g. Starbucks"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Notes (Optional)</label>
                <input
                  type="text"
                  value={newTxn.notes}
                  onChange={e => setNewTxn({ ...newTxn, notes: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-lg"
                  placeholder="Additional details..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Amount</label>
                  <input
                    type="number"
                    value={newTxn.amount}
                    onChange={e => setNewTxn({ ...newTxn, amount: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-lg"
                    placeholder="0.00"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Type</label>
                  <select
                    value={newTxn.type}
                    onChange={e => setNewTxn({ ...newTxn, type: e.target.value })}
                    className="w-full mt-1 p-2 border rounded-lg"
                  >
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Category</label>
                <select
                  value={newTxn.category}
                  onChange={e => setNewTxn({ ...newTxn, category: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-lg"
                >
                  {["Food", "Transport", "Accommodation", "Shopping", "Entertainment", "Bills", "Health", "Other", "Groceries", "Travel"].map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-2 mt-6">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
                >
                  Save Transaction
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showBudgetModal && (
        <SetBudgetModal onClose={() => setShowBudgetModal(false)} />
      )}

      <div className="flex flex-1 overflow-hidden z-10 gap-2">
        <div className="w-[450px] flex-shrink-0 border-2 border-white bg-white/50 backdrop-blur-md shadow-elevation-lg flex flex-col rounded-lg overflow-hidden print:hidden">
          <div className="p-6 border-b border-[#DBDBE5]">
            <h1 className="text-2xl font-semibold text-[#010507] mb-1">Financial Assistant</h1>
            <p className="text-sm text-[#57575B] leading-relaxed">
              Multi-Agent Demo:{" "}
              <span className="text-[#1B936F] font-semibold">Orchestrator</span> +{" "}
              <span className="text-[#BEC2FF] font-semibold">Specialists</span>
            </p>
            <p className="text-xs text-[#838389] mt-1">Powered by ADK & A2A Protocol</p>
          </div>

          <div className="flex-1 overflow-hidden">
            <TravelChat
              // Data Props (Shared State)
              financialPlanData={financialPlanData}
              summaryPlanData={summaryPlanData}
              feasibilityData={feasibilityData}
              investmentData={investmentData}

              // Update Handlers
              onItineraryUpdate={setItineraryData}
              onBudgetUpdate={setBudgetData}
              onWeatherUpdate={setWeatherData}
              onRestaurantUpdate={setRestaurantData}
              onProductUpdate={setProductData}
              onTransactionUpdate={setTransactionData}
              onFinancialPlanUpdate={setFinancialPlanData}
              onMasterPlanUpdate={setMasterPlanData}
              onSummaryPlanUpdate={setSummaryPlanData}
              onFeasibilityUpdate={setFeasibilityData}
              onInvestmentUpdate={setInvestmentData}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto rounded-lg bg-white/30 backdrop-blur-sm print:w-full print:bg-white print:shadow-none print:rounded-none print:overflow-visible">
          <div className="max-w-5xl mx-auto p-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-3xl font-semibold text-[#010507] mb-2">
                  {activeTab === 'planning' ? 'Financial Dashboard' : 'Banking Overview'}
                </h2>
                <p className="text-[#57575B]">
                  {activeTab === 'planning' ? 'Real-time financial insights & coaching' : 'Track your income, expenses, and transactions'}
                </p>
              </div>

              {/* Modern Segmented Control */}
              <div className="bg-white/50 p-1 rounded-full border border-white/60 shadow-sm flex items-center relative">
                <button
                  onClick={() => setActiveTab('banking')}
                  className={`relative z-10 px-6 py-2 rounded-full text-sm font-semibold transition-all duration-300 ${activeTab === 'banking' ? 'text-gray-900 shadow-sm bg-white' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  🏦 Banking
                </button>
                <button
                  onClick={() => setActiveTab('planning')}
                  className={`relative z-10 px-6 py-2 rounded-full text-sm font-semibold transition-all duration-300 ${activeTab === 'planning' ? 'text-gray-900 shadow-sm bg-white' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  📊 Planning
                </button>
              </div>
            </div>

            {/* PLANNING VIEW */}
            {activeTab === 'planning' && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                {!masterPlanData && !financialPlanData && !itineraryData && !budgetData && !weatherData && !productData && !summaryPlanData && !feasibilityData && !investmentData && (
                  <div className="flex items-center justify-center h-[400px] bg-white/60 backdrop-blur-md rounded-xl border-2 border-dashed border-[#DBDBE5] shadow-elevation-sm">
                    <div className="text-center">
                      <div className="text-6xl mb-4">💰</div>
                      <h3 className="text-xl font-semibold text-[#010507] mb-2">
                        Start Your Financial Journey
                      </h3>
                      <p className="text-[#57575B] max-w-md">
                        Ask the assistant to analyze your finances, track transactions, or find product deals.
                      </p>
                    </div>
                  </div>
                )}

                {financialPlanData && (
                  <div className="mb-4">
                    <FinancialPlanCard
                      data={financialPlanData}
                      onUpdate={(updated) => setFinancialPlanData(updated)}
                    />
                  </div>
                )}

                {/* Summary & Feasibility Row */}
                {(summaryPlanData || feasibilityData) && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    {summaryPlanData && (
                      <div>
                        <SummaryPlanCard
                          data={summaryPlanData}
                          onUpdate={(updated) => setSummaryPlanData(updated)}
                        />
                      </div>
                    )}
                    {feasibilityData && (
                      <div>
                        <FeasibilityCard
                          data={feasibilityData}
                          onUpdate={(updated) => setFeasibilityData(updated)}
                        />
                      </div>
                    )}
                  </div>
                )}

                {investmentData && (
                  <div className="mb-4">
                    <InvestmentCard
                      data={investmentData}
                      onUpdate={(updated) => setInvestmentData(updated)}
                    />
                  </div>
                )}

                {masterPlanData && (
                  <div className="mb-4">
                    <MasterPlanCard data={masterPlanData} />
                  </div>
                )}

                {/* Itinerary & Weather (Travel Context) */}
                {itineraryData && (
                  <div className="mb-4">
                    <ItineraryCard data={itineraryData} restaurantData={restaurantData} />
                  </div>
                )}

                {(weatherData || budgetData) && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {weatherData && (
                      <div>
                        <WeatherCard data={weatherData} />
                      </div>
                    )}

                    {budgetData && (
                      <div>
                        <BudgetBreakdown data={budgetData} />
                      </div>
                    )}
                  </div>
                )}

                {productData && (
                  <div className="mt-4">
                    <ProductCard data={productData} />
                  </div>
                )}

                <DownloadReportButton
                  masterPlanData={masterPlanData}
                  investmentData={investmentData}
                  feasibilityData={feasibilityData}
                  summaryPlanData={summaryPlanData}
                  financialPlanData={financialPlanData}
                />
              </div>
            )}

            {/* BANKING VIEW */}
            {activeTab === 'banking' && (
              <div className="animate-in fade-in slide-in-from-right-4 duration-500 space-y-6">
                {/* Real-time Banking Visuals */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-white/80 p-6 rounded-xl shadow-sm border border-gray-100">
                    <p className="text-xs font-bold text-gray-400 uppercase">Total Balance</p>
                    <p className={`text-2xl font-bold mt-1 ${bankingMetrics.balance >= 0 ? 'text-gray-900' : 'text-red-500'}`}>
                      {formatCurrency(bankingMetrics.balance)}
                    </p>
                    <span className="text-xs text-gray-500 font-medium">Available liquid assets</span>
                  </div>
                  <div className="bg-white/80 p-6 rounded-xl shadow-sm border border-gray-100">
                    <p className="text-xs font-bold text-gray-400 uppercase">Total Income</p>
                    <p className="text-2xl font-bold text-green-600 mt-1">{formatCurrency(bankingMetrics.income)}</p>
                    <span className="text-xs text-green-600 font-medium">Inflows</span>
                  </div>
                  <div className="bg-white/80 p-6 rounded-xl shadow-sm border border-gray-100">
                    <p className="text-xs font-bold text-gray-400 uppercase">Total Expenses</p>
                    <p className="text-2xl font-bold text-red-500 mt-1">{formatCurrency(bankingMetrics.expense)}</p>
                    <span className="text-xs text-red-500 font-medium">Outflows</span>
                  </div>
                </div>

                {/* Transactions List */}
                <div className="bg-white/80 rounded-xl shadow-sm border border-gray-100 overflow-hidden min-h-[500px]">
                  <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                    <h3 className="font-bold text-gray-800">Recent Transactions</h3>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setShowBudgetModal(true)}
                        className="text-xs bg-[#1B936F] text-white px-4 py-2 rounded-full font-bold hover:bg-[#157a5b] transition-colors shadow-sm flex items-center gap-1"
                      >
                        💰 Set Budget
                      </button>
                      <button
                        onClick={() => setShowAddModal(true)}
                        className="text-xs bg-green-600 text-white px-4 py-2 rounded-full font-bold hover:bg-green-700 transition-colors shadow-sm flex items-center gap-1"
                      >
                        ➕ Add Transaction
                      </button>
                    </div>
                  </div>
                  <div className="p-0">
                    {transactionData ? (
                      <TransactionList data={transactionData} onDelete={handleDeleteTransaction} />
                    ) : (
                      <div className="p-12 text-center text-gray-400">
                        <p>No recent transactions loaded.</p>
                        <p className="text-xs mt-2">Ask the agent to "Show my transactions"</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
