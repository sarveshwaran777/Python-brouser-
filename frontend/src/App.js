import React, { useState, useEffect } from "react";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import axios from "axios";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./components/ui/tabs";
import { Badge } from "./components/ui/badge";
import { Progress } from "./components/ui/progress";
import { Separator } from "./components/ui/separator";
import { Avatar, AvatarFallback } from "./components/ui/avatar";
import { useToast } from "./hooks/use-toast";
import { Toaster } from "./components/ui/toaster";
import { 
  PlusCircle, 
  TrendingUp, 
  TrendingDown, 
  Target, 
  MessageCircle, 
  DollarSign, 
  PieChart,
  User,
  Calendar,
  Send,
  Trash2,
  IndianRupee
} from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Format currency in Indian Rupees
const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR'
  }).format(amount);
};

const Dashboard = ({ user, refreshData }) => {
  const [analysis, setAnalysis] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [goals, setGoals] = useState([]);

  useEffect(() => {
    if (user) {
      fetchAnalysis();
      fetchTransactions();
      fetchGoals();
    }
  }, [user]);

  const fetchAnalysis = async () => {
    try {
      const response = await axios.get(`${API}/analysis/${user.id}`);
      setAnalysis(response.data);
    } catch (error) {
      console.error('Error fetching analysis:', error);
    }
  };

  const fetchTransactions = async () => {
    try {
      const response = await axios.get(`${API}/transactions/${user.id}`);
      setTransactions(response.data.slice(0, 5)); // Show latest 5
    } catch (error) {
      console.error('Error fetching transactions:', error);
    }
  };

  const fetchGoals = async () => {
    try {
      const response = await axios.get(`${API}/goals/${user.id}`);
      setGoals(response.data);
    } catch (error) {
      console.error('Error fetching goals:', error);
    }
  };

  if (!analysis) {
    return <div className="flex items-center justify-center p-8">Loading dashboard...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Financial Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-emerald-700">Total Income</p>
                <p className="text-2xl font-bold text-emerald-900">{formatCurrency(analysis.total_income)}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-emerald-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-red-700">Total Expenses</p>
                <p className="text-2xl font-bold text-red-900">{formatCurrency(analysis.total_expenses)}</p>
              </div>
              <TrendingDown className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-700">Savings Rate</p>
                <p className="text-2xl font-bold text-blue-900">{analysis.savings_rate.toFixed(1)}%</p>
              </div>
              <PieChart className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-purple-700">Health Score</p>
                <p className="text-2xl font-bold text-purple-900">{analysis.financial_health_score.toFixed(0)}/100</p>
              </div>
              <Target className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Transactions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Recent Transactions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {transactions.map((tx) => (
                <div key={tx.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                  <div className="flex-1">
                    <p className="font-medium">{tx.description}</p>
                    <p className="text-sm text-gray-600">{tx.category}</p>
                  </div>
                  <div className="text-right">
                    <p className={`font-bold ${tx.transaction_type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                      {tx.transaction_type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                    </p>
                    <p className="text-sm text-gray-500">
                      {new Date(tx.date).toLocaleDateString('en-IN')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Financial Goals */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Financial Goals
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {goals.slice(0, 3).map((goal) => (
                <div key={goal.id} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <p className="font-medium">{goal.title}</p>
                    <Badge variant={goal.status === 'completed' ? 'default' : 'secondary'}>
                      {goal.status}
                    </Badge>
                  </div>
                  <Progress 
                    value={(goal.current_amount / goal.target_amount) * 100} 
                    className="h-2"
                  />
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>{formatCurrency(goal.current_amount)}</span>
                    <span>{formatCurrency(goal.target_amount)}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Expense Categories */}
      <Card>
        <CardHeader>
          <CardTitle>Top Expense Categories</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {analysis.top_expense_categories.map((category, index) => (
              <div key={index} className="text-center p-4 rounded-lg bg-gray-50">
                <p className="font-medium text-gray-900">{category.category}</p>
                <p className="text-2xl font-bold text-gray-700">{formatCurrency(category.amount)}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

const TransactionManager = ({ user }) => {
  const [transactions, setTransactions] = useState([]);
  const [newTransaction, setNewTransaction] = useState({
    amount: '',
    category: '',
    description: '',
    transaction_type: 'expense'
  });
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      fetchTransactions();
    }
  }, [user]);

  const fetchTransactions = async () => {
    try {
      const response = await axios.get(`${API}/transactions/${user.id}`);
      setTransactions(response.data);
    } catch (error) {
      console.error('Error fetching transactions:', error);
    }
  };

  const addTransaction = async () => {
    if (!newTransaction.amount || !newTransaction.category || !newTransaction.description) {
      toast({
        title: "Error",
        description: "Please fill all fields",
        variant: "destructive"
      });
      return;
    }

    try {
      await axios.post(`${API}/transactions`, {
        ...newTransaction,
        amount: parseFloat(newTransaction.amount),
        user_id: user.id
      });
      
      setNewTransaction({
        amount: '',
        category: '',
        description: '',
        transaction_type: 'expense'
      });
      
      fetchTransactions();
      toast({
        title: "Success",
        description: "Transaction added successfully",
      });
    } catch (error) {
      console.error('Error adding transaction:', error);
      toast({
        title: "Error",
        description: "Failed to add transaction",
        variant: "destructive"
      });
    }
  };

  const deleteTransaction = async (transactionId) => {
    try {
      await axios.delete(`${API}/transactions/${transactionId}`);
      fetchTransactions();
      toast({
        title: "Success",
        description: "Transaction deleted successfully",
      });
    } catch (error) {
      console.error('Error deleting transaction:', error);
      toast({
        title: "Error",
        description: "Failed to delete transaction",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Add Transaction Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <PlusCircle className="h-5 w-5" />
            Add New Transaction
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Type</label>
              <select 
                value={newTransaction.transaction_type}
                onChange={(e) => setNewTransaction({...newTransaction, transaction_type: e.target.value})}
                className="w-full p-2 border rounded-md"
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Amount (₹)</label>
              <Input
                type="number"
                value={newTransaction.amount}
                onChange={(e) => setNewTransaction({...newTransaction, amount: e.target.value})}
                placeholder="0.00"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Category</label>
              <Input
                value={newTransaction.category}
                onChange={(e) => setNewTransaction({...newTransaction, category: e.target.value})}
                placeholder="e.g., Food, Transport"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Description</label>
              <Input
                value={newTransaction.description}
                onChange={(e) => setNewTransaction({...newTransaction, description: e.target.value})}
                placeholder="Transaction details"
              />
            </div>
            <div className="flex items-end">
              <Button onClick={addTransaction} className="w-full">
                Add Transaction
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Transaction List */}
      <Card>
        <CardHeader>
          <CardTitle>All Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {transactions.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between p-4 rounded-lg border hover:bg-gray-50">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${tx.transaction_type === 'income' ? 'bg-green-500' : 'bg-red-500'}`}></div>
                    <div>
                      <p className="font-medium">{tx.description}</p>
                      <p className="text-sm text-gray-600">{tx.category}</p>
                    </div>
                  </div>
                </div>
                <div className="text-right mr-4">
                  <p className={`font-bold ${tx.transaction_type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                    {tx.transaction_type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                  </p>
                  <p className="text-sm text-gray-500">
                    {new Date(tx.date).toLocaleDateString('en-IN')}
                  </p>
                </div>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => deleteTransaction(tx.id)}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

const GoalManager = ({ user }) => {
  const [goals, setGoals] = useState([]);
  const [newGoal, setNewGoal] = useState({
    title: '',
    target_amount: '',
    target_date: '',
    category: ''
  });
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      fetchGoals();
    }
  }, [user]);

  const fetchGoals = async () => {
    try {
      const response = await axios.get(`${API}/goals/${user.id}`);
      setGoals(response.data);
    } catch (error) {
      console.error('Error fetching goals:', error);
    }
  };

  const addGoal = async () => {
    if (!newGoal.title || !newGoal.target_amount || !newGoal.target_date || !newGoal.category) {
      toast({
        title: "Error",
        description: "Please fill all fields",
        variant: "destructive"
      });
      return;
    }

    try {
      await axios.post(`${API}/goals`, {
        ...newGoal,
        target_amount: parseFloat(newGoal.target_amount),
        target_date: new Date(newGoal.target_date).toISOString(),
        user_id: user.id
      });
      
      setNewGoal({
        title: '',
        target_amount: '',
        target_date: '',
        category: ''
      });
      
      fetchGoals();
      toast({
        title: "Success",
        description: "Goal created successfully",
      });
    } catch (error) {
      console.error('Error adding goal:', error);
      toast({
        title: "Error",
        description: "Failed to create goal",
        variant: "destructive"
      });
    }
  };

  const updateGoalProgress = async (goalId, amount) => {
    try {
      await axios.put(`${API}/goals/${goalId}/update?amount=${amount}`);
      fetchGoals();
      toast({
        title: "Success",
        description: "Goal progress updated",
      });
    } catch (error) {
      console.error('Error updating goal:', error);
      toast({
        title: "Error",
        description: "Failed to update goal",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Add Goal Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Create New Goal
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Goal Title</label>
              <Input
                value={newGoal.title}
                onChange={(e) => setNewGoal({...newGoal, title: e.target.value})}
                placeholder="e.g., Emergency Fund"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Target Amount (₹)</label>
              <Input
                type="number"
                value={newGoal.target_amount}
                onChange={(e) => setNewGoal({...newGoal, target_amount: e.target.value})}
                placeholder="100000"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Target Date</label>
              <Input
                type="date"
                value={newGoal.target_date}
                onChange={(e) => setNewGoal({...newGoal, target_date: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Category</label>
              <Input
                value={newGoal.category}
                onChange={(e) => setNewGoal({...newGoal, category: e.target.value})}
                placeholder="e.g., Savings, Investment"
              />
            </div>
          </div>
          <div className="mt-4">
            <Button onClick={addGoal}>Create Goal</Button>
          </div>
        </CardContent>
      </Card>

      {/* Goals List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {goals.map((goal) => (
          <Card key={goal.id}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>{goal.title}</span>
                <Badge variant={goal.status === 'completed' ? 'default' : 'secondary'}>
                  {goal.status}
                </Badge>
              </CardTitle>
              <CardDescription>{goal.category}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Progress</span>
                    <span>{((goal.current_amount / goal.target_amount) * 100).toFixed(1)}%</span>
                  </div>
                  <Progress value={(goal.current_amount / goal.target_amount) * 100} />
                </div>
                
                <div className="flex justify-between text-sm">
                  <span>Current: {formatCurrency(goal.current_amount)}</span>
                  <span>Target: {formatCurrency(goal.target_amount)}</span>
                </div>
                
                <div className="text-sm text-gray-600">
                  Target Date: {new Date(goal.target_date).toLocaleDateString('en-IN')}
                </div>
                
                <div className="flex gap-2">
                  <Input
                    type="number"
                    placeholder="Add amount"
                    id={`goal-${goal.id}`}
                    className="flex-1"
                  />
                  <Button 
                    size="sm"
                    onClick={() => {
                      const amount = document.getElementById(`goal-${goal.id}`).value;
                      if (amount) {
                        updateGoalProgress(goal.id, parseFloat(amount));
                        document.getElementById(`goal-${goal.id}`).value = '';
                      }
                    }}
                  >
                    Add
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

const AICoaching = ({ user }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      fetchCoachingHistory();
    }
  }, [user]);

  const fetchCoachingHistory = async () => {
    try {
      const response = await axios.get(`${API}/coaching/history/${user.id}`);
      setMessages(response.data.reverse()); // Show oldest first
    } catch (error) {
      console.error('Error fetching coaching history:', error);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim()) return;

    setIsLoading(true);
    const userMessage = newMessage;
    setNewMessage('');

    try {
      const response = await axios.post(`${API}/coaching/chat`, {
        user_id: user.id,
        message: userMessage
      });

      // Add both user message and AI response
      setMessages(prev => [...prev, {
        id: Date.now(),
        message: userMessage,
        response: response.data.response,
        timestamp: new Date().toISOString()
      }]);

    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: "Error",
        description: "Failed to get response from AI coach",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5" />
            AI Financial Coach
          </CardTitle>
          <CardDescription>
            Get personalized financial advice and coaching based on your financial data
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Chat Messages */}
          <div className="h-96 overflow-y-auto space-y-4 mb-4 p-4 border rounded-lg bg-gray-50">
            {messages.length === 0 ? (
              <div className="text-center text-gray-500 mt-8">
                <MessageCircle className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>Start a conversation with your AI financial coach!</p>
                <p className="text-sm mt-2">Ask about budgeting, investments, savings, or any financial planning questions.</p>
              </div>
            ) : (
              messages.map((msg) => (
                <div key={msg.id} className="space-y-3">
                  {/* User Message */}
                  <div className="flex justify-end">
                    <div className="bg-blue-600 text-white p-3 rounded-lg max-w-xs">
                      <p>{msg.message}</p>
                    </div>
                  </div>
                  
                  {/* AI Response */}
                  <div className="flex justify-start">
                    <div className="flex gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="bg-purple-100 text-purple-600">AI</AvatarFallback>
                      </Avatar>
                      <div className="bg-white p-3 rounded-lg border max-w-md">
                        <p className="whitespace-pre-wrap">{msg.response}</p>
                        <p className="text-xs text-gray-500 mt-2">
                          {new Date(msg.timestamp).toLocaleString('en-IN')}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
            
            {isLoading && (
              <div className="flex justify-start">
                <div className="flex gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-purple-100 text-purple-600">AI</AvatarFallback>
                  </Avatar>
                  <div className="bg-white p-3 rounded-lg border">
                    <p>Thinking...</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Message Input */}
          <div className="flex gap-2">
            <Input
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Ask your financial coach anything..."
              onKeyPress={(e) => e.key === 'Enter' && !isLoading && sendMessage()}
              disabled={isLoading}
            />
            <Button onClick={sendMessage} disabled={isLoading || !newMessage.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

const UserProfile = ({ user, setUser }) => {
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    monthly_income: user?.monthly_income || 0,
    occupation: user?.occupation || ''
  });
  const { toast } = useToast();

  const saveProfile = async () => {
    try {
      if (user) {
        // Update existing user (this endpoint would need to be implemented)
        toast({
          title: "Info",
          description: "Profile updates will be available in the next version",
        });
      } else {
        // Create new user
        const response = await axios.post(`${API}/users`, profileData);
        setUser(response.data);
        localStorage.setItem('financial_coach_user', JSON.stringify(response.data));
        toast({
          title: "Success",
          description: "Profile created successfully! Welcome to Financial Coach AI!",
        });
      }
    } catch (error) {
      console.error('Error saving profile:', error);
      toast({
        title: "Error",
        description: "Failed to save profile",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            {user ? 'User Profile' : 'Create Your Profile'}
          </CardTitle>
          <CardDescription>
            {user ? 'View and update your profile information' : 'Set up your profile to get personalized financial coaching'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Full Name</label>
              <Input
                value={profileData.name}
                onChange={(e) => setProfileData({...profileData, name: e.target.value})}
                placeholder="Your full name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <Input
                type="email"
                value={profileData.email}
                onChange={(e) => setProfileData({...profileData, email: e.target.value})}
                placeholder="your.email@example.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Phone</label>
              <Input
                value={profileData.phone}
                onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
                placeholder="+91 9876543210"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Monthly Income (₹)</label>
              <Input
                type="number"
                value={profileData.monthly_income}
                onChange={(e) => setProfileData({...profileData, monthly_income: parseFloat(e.target.value) || 0})}
                placeholder="50000"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Occupation</label>
            <Input
              value={profileData.occupation}
              onChange={(e) => setProfileData({...profileData, occupation: e.target.value})}
              placeholder="e.g., Software Engineer, Business Owner, Student"
            />
          </div>
          <Button onClick={saveProfile} className="w-full">
            {user ? 'Update Profile' : 'Create Profile & Get Started'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

function App() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    // Check for saved user in localStorage
    const savedUser = localStorage.getItem('financial_coach_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const refreshData = () => {
    // Function to refresh data across components
    window.location.reload();
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-3 mb-4">
              <IndianRupee className="h-12 w-12 text-blue-600" />
              <h1 className="text-4xl font-bold text-gray-900">Financial Coach AI</h1>
            </div>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Your personal AI-powered financial advisor for smart money management, 
              goal planning, and investment guidance in Indian Rupees.
            </p>
          </div>
          <UserProfile user={user} setUser={setUser} />
        </div>
        <Toaster />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <BrowserRouter>
        <div className="container mx-auto px-4 py-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <IndianRupee className="h-8 w-8 text-blue-600" />
              <h1 className="text-3xl font-bold text-gray-900">Financial Coach AI</h1>
            </div>
            <div className="flex items-center gap-4">
              <p className="text-gray-600">Welcome, {user.name}!</p>
              <Button 
                variant="outline" 
                onClick={() => {
                  localStorage.removeItem('financial_coach_user');
                  setUser(null);
                }}
              >
                Logout
              </Button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="dashboard" className="flex items-center gap-2">
                <PieChart className="h-4 w-4" />
                Dashboard
              </TabsTrigger>
              <TabsTrigger value="transactions" className="flex items-center gap-2">
                <DollarSign className="h-4 w-4" />
                Transactions
              </TabsTrigger>
              <TabsTrigger value="goals" className="flex items-center gap-2">
                <Target className="h-4 w-4" />
                Goals
              </TabsTrigger>
              <TabsTrigger value="coaching" className="flex items-center gap-2">
                <MessageCircle className="h-4 w-4" />
                AI Coach
              </TabsTrigger>
              <TabsTrigger value="profile" className="flex items-center gap-2">
                <User className="h-4 w-4" />
                Profile
              </TabsTrigger>
            </TabsList>

            <TabsContent value="dashboard">
              <Dashboard user={user} refreshData={refreshData} />
            </TabsContent>

            <TabsContent value="transactions">
              <TransactionManager user={user} />
            </TabsContent>

            <TabsContent value="goals">
              <GoalManager user={user} />
            </TabsContent>

            <TabsContent value="coaching">
              <AICoaching user={user} />
            </TabsContent>

            <TabsContent value="profile">
              <UserProfile user={user} setUser={setUser} />
            </TabsContent>
          </Tabs>
        </div>
        <Toaster />
      </BrowserRouter>
    </div>
  );
}

export default App;