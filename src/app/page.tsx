"use client";

import { useState, useEffect } from "react";
import feather from "feather-icons";

interface ConsoleLine {
  message: string;
  type: "info" | "success" | "error";
}

interface AdminForm {
  userId: string;
  email: string;
}

interface RedeemForm {
  code: string;
  amount: string;
}

interface PfunstoreForm {
  persona: string;
}
export default function Home() {
  const [activeTab, setActiveTab] = useState<string>("admin");
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [consoleOutput, setConsoleOutput] = useState<ConsoleLine[]>([]);

  const [adminForm, setAdminForm] = useState<AdminForm>({
    userId: "",
    email: "",
  });

  const [redeemForm, setRedeemForm] = useState<RedeemForm>({
    code: "",
    amount: "",
  });

  const [pfunstoreForm, setPfunstoreForm] = useState<PfunstoreForm>({
    persona: "",
  });

  useEffect(() => {
    feather.replace();
  }, [activeTab]); // Re-initialize feather icons when activeTab changes

  const addToConsole = (
    message: string,
    type: ConsoleLine["type"] = "info"
  ) => {
    setConsoleOutput((prevOutput) => {
      const newOutput = [...prevOutput, { message, type }];
      return newOutput.length > 100 ? newOutput.slice(1) : newOutput;
    });
  };

  const clearConsole = () => {
    setConsoleOutput([]);
  };

  const executeCommand = (command: string, param: string | null = null) => {
    setIsRunning(true);
    setProgress(0);

    addToConsole(`Executing: ${command} ${param ? `(${param})` : ""}`, "info");

    const steps = Math.floor(Math.random() * 5) + 3;
    let currentStep = 0;

    const interval = setInterval(() => {
      currentStep++;
      setProgress((currentStep / steps) * 100);

      if (currentStep === 1) {
        addToConsole("Initializing test environment...", "info");
      } else if (currentStep === Math.floor(steps / 2)) {
        addToConsole("Running test scenarios...", "info");
      } else if (currentStep === steps - 1) {
        addToConsole("Analyzing results...", "info");
      } else if (currentStep === steps) {
        const success = Math.random() > 0.2;
        addToConsole(
          success ? "Test completed successfully!" : "Test failed with errors",
          success ? "success" : "error"
        );

        setIsRunning(false);
        setProgress(0);
        clearInterval(interval);
      }
    }, 500);
  };

  const exportResults = () => {
    const data = {
      timestamp: new Date().toISOString(),
      console: consoleOutput,
      activeTab: activeTab,
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `qa-results-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const runAllTests = () => {
    addToConsole("Starting comprehensive test suite...", "info");
    const commands: string[] = [
      "healthCheck",
      "apiSmoke",
      "testLogin",
      "validateCode",
    ];
    commands.forEach((cmd, index) => {
      setTimeout(() => executeCommand(cmd), index * 2000);
    });
  };

  const scheduleTests = () => {
    addToConsole("Test scheduling feature - coming soon!", "info");
  };

  const generateReport = () => {
    addToConsole("Generating test report...", "info");
    setTimeout(() => {
      addToConsole("Report generated successfully!", "success");
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-black">
      {/* Header */}
      <header className="bg-black border-b border-gray-800">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <i data-feather="terminal" className="w-8 h-8 text-pink-500"></i>
              <h1 className="text-2xl font-bold text-white">
                QA Automation Command Center
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={clearConsole}
                className="btn-primary px-4 py-2 rounded-lg text-sm"
              >
                <i data-feather="trash-2" className="w-4 h-4 inline mr-2"></i>
                Clear
              </button>
              <button
                onClick={exportResults}
                className="btn-primary px-4 py-2 rounded-lg text-sm"
              >
                <i data-feather="download" className="w-4 h-4 inline mr-2"></i>
                Export
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Panel - Navigation */}
          <div className="lg:col-span-1">
            <div className="bg-gray-900 rounded-lg p-6">
              <h2 className="text-lg font-semibold mb-4 text-white">
                Test Categories
              </h2>
              <div className="space-y-2">
                <button
                  onClick={() => setActiveTab("admin")}
                  className={`w-full px-4 py-3 rounded-lg text-left transition-colors ${
                    activeTab === "admin"
                      ? "tab-active"
                      : "bg-gray-800 hover:bg-gray-700"
                  }`}
                >
                  <i
                    data-feather="settings"
                    className="w-4 h-4 inline mr-2"
                  ></i>
                  Admin Portal
                </button>
                <button
                  onClick={() => setActiveTab("redeem")}
                  className={`w-full px-4 py-3 rounded-lg text-left transition-colors ${
                    activeTab === "redeem"
                      ? "tab-active"
                      : "bg-gray-800 hover:bg-gray-700"
                  }`}
                >
                  <i data-feather="gift" className="w-4 h-4 inline mr-2"></i>
                  Redeem Portal
                </button>
                <button
                  onClick={() => setActiveTab("pfunstore")}
                  className={`w-full px-4 py-3 rounded-lg text-left transition-colors ${
                    activeTab === "pfunstore"
                      ? "tab-active"
                      : "bg-gray-800 hover:bg-gray-700"
                  }`}
                >
                  <i
                    data-feather="shopping-cart"
                    className="w-4 h-4 inline mr-2"
                  ></i>
                  Pfunstore Frontend
                </button>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-gray-900 rounded-lg p-6 mt-6">
              <h2 className="text-lg font-semibold mb-4 text-white">
                Quick Actions
              </h2>
              <div className="space-y-2">
                <button
                  onClick={runAllTests}
                  className="btn-primary w-full px-4 py-2 rounded-lg text-sm"
                >
                  <i data-feather="play" className="w-4 h-4 inline mr-2"></i>Run
                  All Tests
                </button>
                <button
                  onClick={scheduleTests}
                  className="btn-primary w-full px-4 py-2 rounded-lg text-sm"
                >
                  <i data-feather="clock" className="w-4 h-4 inline mr-2"></i>
                  Schedule Tests
                </button>
                <button
                  onClick={generateReport}
                  className="btn-primary w-full px-4 py-2 rounded-lg text-sm"
                >
                  <i
                    data-feather="file-text"
                    className="w-4 h-4 inline mr-2"
                  ></i>
                  Generate Report
                </button>
              </div>
            </div>
          </div>

          {/* Center Panel - Command Interface */}
          <div className="lg:col-span-2">
            <div className="bg-gray-900 rounded-lg p-6">
              {/* Admin Portal Commands */}
              {activeTab === "admin" && (
                <div className="space-y-6">
                  <h2 className="text-xl font-bold text-white mb-4">
                    Admin Portal Commands
                  </h2>

                  {/* User Management */}
                  <div className="command-card rounded-lg p-4">
                    <h3 className="text-lg font-semibold mb-3 text-pink-500">
                      User Management
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <input
                          value={adminForm.userId}
                          onChange={(e) =>
                            setAdminForm({
                              ...adminForm,
                              userId: e.target.value,
                            })
                          }
                          type="text"
                          placeholder="User ID"
                          className="w-full px-3 py-2 bg-black border border-gray-700 rounded-lg text-white"
                        />
                        <button
                          onClick={() =>
                            executeCommand("createUser", adminForm.userId)
                          }
                          className="btn-primary w-full mt-2 px-3 py-2 rounded-lg text-sm"
                        >
                          Create User
                        </button>
                      </div>
                      <div>
                        <input
                          value={adminForm.email}
                          onChange={(e) =>
                            setAdminForm({
                              ...adminForm,
                              email: e.target.value,
                            })
                          }
                          type="email"
                          placeholder="Email"
                          className="w-full px-3 py-2 bg-black border border-gray-700 rounded-lg text-white"
                        />
                        <button
                          onClick={() =>
                            executeCommand("deleteUser", adminForm.email)
                          }
                          className="btn-primary w-full mt-2 px-3 py-2 rounded-lg text-sm"
                        >
                          Delete User
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* System Configuration */}
                  <div className="command-card rounded-lg p-4">
                    <h3 className="text-lg font-semibold mb-3 text-pink-500">
                      System Configuration
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <button
                        onClick={() => executeCommand("healthCheck")}
                        className="btn-primary px-4 py-2 rounded-lg"
                      >
                        Health Check
                      </button>
                      <button
                        onClick={() => executeCommand("configTest")}
                        className="btn-primary px-4 py-2 rounded-lg"
                      >
                        Config Test
                      </button>
                      <button
                        onClick={() => executeCommand("dbBackup")}
                        className="btn-primary px-4 py-2 rounded-lg"
                      >
                        DB Backup
                      </button>
                    </div>
                  </div>

                  {/* API Testing */}
                  <div className="command-card rounded-lg p-4">
                    <h3 className="text-lg font-semibold mb-3 text-pink-500">
                      API Testing
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <button
                        onClick={() => executeCommand("apiSmoke")}
                        className="btn-primary px-4 py-2 rounded-lg"
                      >
                        Smoke Tests
                      </button>
                      <button
                        onClick={() => executeCommand("apiRegression")}
                        className="btn-primary px-4 py-2 rounded-lg"
                      >
                        Regression Tests
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Redeem Portal Commands */}
              {activeTab === "redeem" && (
                <div className="space-y-6">
                  <h2 className="text-xl font-bold text-white mb-4">
                    Redeem Portal Commands
                  </h2>

                  {/* Redemption Testing */}
                  <div className="command-card rounded-lg p-4">
                    <h3 className="text-lg font-semibold mb-3 text-pink-500">
                      Redemption Testing
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <input
                          value={redeemForm.code}
                          onChange={(e) =>
                            setRedeemForm({
                              ...redeemForm,
                              code: e.target.value,
                            })
                          }
                          type="text"
                          placeholder="Redemption Code"
                          className="w-full px-3 py-2 bg-black border border-gray-700 rounded-lg text-white"
                        />
                        <button
                          onClick={() =>
                            executeCommand("validateCode", redeemForm.code)
                          }
                          className="btn-primary w-full mt-2 px-3 py-2 rounded-lg text-sm"
                        >
                          Validate Code
                        </button>
                      </div>
                      <div>
                        <input
                          value={redeemForm.amount}
                          onChange={(e) =>
                            setRedeemForm({
                              ...redeemForm,
                              amount: e.target.value,
                            })
                          }
                          type="number"
                          placeholder="Amount"
                          className="w-full px-3 py-2 bg-black border border-gray-700 rounded-lg text-white"
                        />
                        <button
                          onClick={() =>
                            executeCommand(
                              "processRedemption",
                              redeemForm.amount
                            )
                          }
                          className="btn-primary w-full mt-2 px-3 py-2 rounded-lg text-sm"
                        >
                          Process Redemption
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Balance Checks */}
                  <div className="command-card rounded-lg p-4">
                    <h3 className="text-lg font-semibold mb-3 text-pink-500">
                      Balance & Account
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <button
                        onClick={() => executeCommand("checkBalance")}
                        className="btn-primary px-4 py-2 rounded-lg"
                      >
                        Check Balance
                      </button>
                      <button
                        onClick={() => executeCommand("accountHistory")}
                        className="btn-primary px-4 py-2 rounded-lg"
                      >
                        Account History
                      </button>
                      <button
                        onClick={() => executeCommand("fraudDetection")}
                        className="btn-primary px-4 py-2 rounded-lg"
                      >
                        Fraud Detection
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Pfunstore Frontend Commands */}
              {activeTab === "pfunstore" && (
                <div className="space-y-6">
                  <h2 className="text-xl font-bold text-white mb-4">
                    Pfunstore Frontend Commands
                  </h2>

                  {/* User Flow Testing */}
                  <div className="command-card rounded-lg p-4">
                    <h3 className="text-lg font-semibold mb-3 text-pink-500">
                      User Flow Testing
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <button
                        onClick={() => executeCommand("testLogin")}
                        className="btn-primary px-4 py-2 rounded-lg"
                      >
                        Test Login
                      </button>
                      <button
                        onClick={() => executeCommand("testCheckout")}
                        className="btn-primary px-4 py-2 rounded-lg"
                      >
                        Test Checkout
                      </button>
                    </div>
                  </div>

                  {/* UI/UX Testing */}
                  <div className="command-card rounded-lg p-4">
                    <h3 className="text-lg font-semibold mb-3 text-pink-500">
                      UI/UX Testing
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <button
                        onClick={() => executeCommand("formValidation")}
                        className="btn-primary px-4 py-2 rounded-lg"
                      >
                        Form Validation
                      </button>
                      <button
                        onClick={() => executeCommand("responsiveTest")}
                        className="btn-primary px-4 py-2 rounded-lg"
                      >
                        Responsive Test
                      </button>
                      <button
                        onClick={() => executeCommand("crossBrowser")}
                        className="btn-primary px-4 py-2 rounded-lg"
                      >
                        Cross Browser
                      </button>
                    </div>
                  </div>

                  {/* User Personas */}
                  <div className="command-card rounded-lg p-4">
                    <h3 className="text-lg font-semibold mb-3 text-pink-500">
                      User Personas
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <select
                        value={pfunstoreForm.persona}
                        onChange={(e) =>
                          setPfunstoreForm({
                            ...pfunstoreForm,
                            persona: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 bg-black border border-gray-700 rounded-lg text-white"
                      >
                        <option value="">Select Persona</option>
                        <option value="newUser">New User</option>
                        <option value="returningUser">Returning User</option>
                        <option value="premiumUser">Premium User</option>
                      </select>
                      <button
                        onClick={() =>
                          executeCommand("testPersona", pfunstoreForm.persona)
                        }
                        className="btn-primary px-4 py-2 rounded-lg"
                      >
                        Test Persona
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Console Output */}
            <div className="bg-gray-900 rounded-lg p-6 mt-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white">
                  Console Output
                </h3>
                <div className="flex items-center space-x-2">
                  {isRunning && (
                    <span className="pulse text-pink-500 text-sm">
                      Running...
                    </span>
                  )}
                  {progress > 0 && (
                    <div className="w-20 bg-gray-700 rounded-full h-1">
                      <div
                        className="progress-bar rounded-full"
                        style={{ width: `${progress}%` }}
                      ></div>
                    </div>
                  )}
                </div>
              </div>
              <div className="console-output p-4 rounded-lg">
                {consoleOutput.map((line, index) => (
                  <div
                    key={index}
                    className={
                      line.type === "error"
                        ? "text-red-500"
                        : line.type === "success"
                        ? "text-green-500"
                        : "text-gray-300"
                    }
                  >
                    {line.message}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
