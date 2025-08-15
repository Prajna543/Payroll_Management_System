import React, { useState, useEffect } from 'react';
import { DollarSign, Play, Search, Trash2, Calendar, TrendingUp } from 'lucide-react';

interface Employee {
  id: number;
  name: string;
}

interface Payroll {
  id: number;
  employee: Employee;
  month: string;
  grossSalary: number;
  leaveDeduction: number;
  netSalary: number;
}

const PayrollManagement: React.FC = () => {
  const [payrolls, setPayrolls] = useState<Payroll[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [monthFilter, setMonthFilter] = useState('');
  const [generateMonth, setGenerateMonth] = useState('');
  const [regenerate, setRegenerate] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchPayrolls();
  }, []);

  const fetchPayrolls = async () => {
    try {
      const response = await fetch('http://localhost:8080/api/payroll');
      const data = await response.json();
      setPayrolls(data);
    } catch (error) {
      console.error('Error fetching payrolls:', error);
      setMessage('Error fetching payrolls');
    } finally {
      setLoading(false);
    }
  };

  const handleGeneratePayroll = async () => {
    if (!generateMonth) {
      setMessage('Please select a month to generate payroll');
      return;
    }

    setGenerating(true);
    try {
      const response = await fetch(
        `http://localhost:8080/api/payroll/generate?month=${generateMonth}&regenerate=${regenerate}`,
        {
          method: 'POST',
        }
      );

      if (response.ok) {
        const result = await response.text();
        setMessage(result);
        fetchPayrolls();
      } else {
        const errorText = await response.text();
        setMessage(errorText || 'Error generating payroll');
      }
    } catch (error) {
      console.error('Error generating payroll:', error);
      setMessage('Error generating payroll');
    } finally {
      setGenerating(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this payroll record?')) {
      try {
        const response = await fetch(`http://localhost:8080/api/payroll/${id}`, {
          method: 'DELETE',
        });

        if (response.ok) {
          setMessage('Payroll record deleted successfully!');
          fetchPayrolls();
        } else {
          setMessage('Error deleting payroll record');
        }
      } catch (error) {
        console.error('Error deleting payroll record:', error);
        setMessage('Error deleting payroll record');
      }
    }
  };

  const filteredPayrolls = payrolls.filter(payroll => {
    const matchesSearch = payroll.employee.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesMonth = !monthFilter || payroll.month === monthFilter;
    return matchesSearch && matchesMonth;
  });

  // Get unique months from payrolls for filter
  const availableMonths = [...new Set(payrolls.map(p => p.month))].sort().reverse();

  // Calculate summary statistics
  const totalGrossSalary = filteredPayrolls.reduce((sum, p) => sum + p.grossSalary, 0);
  const totalDeductions = filteredPayrolls.reduce((sum, p) => sum + p.leaveDeduction, 0);
  const totalNetSalary = filteredPayrolls.reduce((sum, p) => sum + p.netSalary, 0);

  if (loading && payrolls.length === 0) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-3">
        <DollarSign className="h-6 w-6 text-blue-600" />
        <h2 className="text-2xl font-bold text-gray-900">Payroll Management</h2>
      </div>

      {/* Message */}
      {message && (
        <div className={`p-4 rounded-lg ${message.includes('Error') ? 'bg-red-50 text-red-800 border border-red-200' : 'bg-green-50 text-green-800 border border-green-200'}`}>
          {message}
          <button
            onClick={() => setMessage('')}
            className="ml-4 text-sm underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Payroll Generation */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold mb-4">Generate Payroll</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Month</label>
            <input
              type="month"
              value={generateMonth}
              onChange={(e) => setGenerateMonth(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="flex items-center">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={regenerate}
                onChange={(e) => setRegenerate(e.target.checked)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">Regenerate existing payroll</span>
            </label>
          </div>
          <div>
            <button
              onClick={handleGeneratePayroll}
              disabled={generating || !generateMonth}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg flex items-center justify-center space-x-2 transition-colors"
            >
              <Play className="h-4 w-4" />
              <span>{generating ? 'Generating...' : 'Generate Payroll'}</span>
            </button>
          </div>
        </div>
        <p className="text-sm text-gray-600 mt-3">
          Generate payroll for all employees for the selected month. Check "Regenerate" to replace existing payroll records.
        </p>
      </div>

      {/* Summary Cards */}
      {filteredPayrolls.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Gross Salary</p>
                <p className="text-2xl font-bold text-gray-900">₹{totalGrossSalary.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-600" />
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Deductions</p>
                <p className="text-2xl font-bold text-red-600">₹{totalDeductions.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
              </div>
              <Calendar className="h-8 w-8 text-red-600" />
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Net Salary</p>
                <p className="text-2xl font-bold text-blue-600">₹{totalNetSalary.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
              </div>
              <DollarSign className="h-8 w-8 text-blue-600" />
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by employee name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <select
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">All Months</option>
            {availableMonths.map(month => (
              <option key={month} value={month}>{month}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Payroll List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Employee
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Month
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Gross Salary
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Leave Deduction
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Net Salary
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredPayrolls.map((payroll) => (
                <tr key={payroll.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-medium text-gray-900">{payroll.employee.name}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-gray-900">
                    {payroll.month}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-gray-900">
                    ₹{payroll.grossSalary.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`${payroll.leaveDeduction > 0 ? 'text-red-600' : 'text-gray-900'}`}>
                      ₹{payroll.leaveDeduction.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap font-semibold text-green-600">
                    ₹{payroll.netSalary.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button
                      onClick={() => handleDelete(payroll.id)}
                      className="text-red-600 hover:text-red-900 p-1"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredPayrolls.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              {searchTerm || monthFilter ? 'No payroll records found matching your filters.' : 'No payroll records generated yet.'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PayrollManagement;