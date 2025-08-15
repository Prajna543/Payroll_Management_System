import React, { useState, useEffect } from 'react';
import { Calendar, Plus, Edit, Trash2, Search } from 'lucide-react';

interface Employee {
  id: number;
  name: string;
  leaveBalance: number;
}

interface LeaveRecord {
  id: number;
  employee: Employee;
  approvedLeaves: number;
  month: string;
}

const LeaveManagement: React.FC = () => {
  const [leaveRecords, setLeaveRecords] = useState<LeaveRecord[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [monthFilter, setMonthFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingRecord, setEditingRecord] = useState<LeaveRecord | null>(null);
  const [formData, setFormData] = useState({
    employeeId: '',
    approvedLeaves: '',
    month: ''
  });
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchLeaveRecords();
    fetchEmployees();
  }, []);

  const fetchLeaveRecords = async () => {
    try {
      const response = await fetch('http://localhost:8080/api/leave-records');
      const data = await response.json();
      setLeaveRecords(data);
    } catch (error) {
      console.error('Error fetching leave records:', error);
      setMessage('Error fetching leave records');
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployees = async () => {
    try {
      const response = await fetch('http://localhost:8080/api/employees');
      const data = await response.json();
      setEmployees(data);
    } catch (error) {
      console.error('Error fetching employees:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const leaveData = {
        employeeId: parseInt(formData.employeeId),
        approvedLeaves: parseInt(formData.approvedLeaves),
        month: formData.month
      };

      const url = editingRecord 
        ? `http://localhost:8080/api/leave-records/${editingRecord.id}`
        : 'http://localhost:8080/api/leave-records';
      
      const method = editingRecord ? 'PUT' : 'POST';

      let response;
      if (editingRecord) {
        // For update, send the full LeaveRecord object
        response = await fetch(url, {
          method,
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            approvedLeaves: parseInt(formData.approvedLeaves),
            month: formData.month
          }),
        });
      } else {
        // For create, send the creation request format
        response = await fetch(url, {
          method,
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(leaveData),
        });
      }

      if (response.ok) {
        setMessage(editingRecord ? 'Leave record updated successfully!' : 'Leave record created successfully!');
        setShowForm(false);
        setEditingRecord(null);
        setFormData({ employeeId: '', approvedLeaves: '', month: '' });
        fetchLeaveRecords();
      } else {
        const errorText = await response.text();
        setMessage(errorText || 'Error saving leave record');
      }
    } catch (error) {
      console.error('Error saving leave record:', error);
      setMessage('Error saving leave record');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (record: LeaveRecord) => {
    setEditingRecord(record);
    setFormData({
      employeeId: record.employee.id.toString(),
      approvedLeaves: record.approvedLeaves.toString(),
      month: record.month
    });
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this leave record?')) {
      try {
        const response = await fetch(`http://localhost:8080/api/leave-records/${id}`, {
          method: 'DELETE',
        });

        if (response.ok) {
          setMessage('Leave record deleted successfully!');
          fetchLeaveRecords();
        } else {
          setMessage('Error deleting leave record');
        }
      } catch (error) {
        console.error('Error deleting leave record:', error);
        setMessage('Error deleting leave record');
      }
    }
  };

  const filteredRecords = leaveRecords.filter(record => {
    const matchesSearch = record.employee.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesMonth = !monthFilter || record.month === monthFilter;
    return matchesSearch && matchesMonth;
  });

  // Get unique months from records for filter
  const availableMonths = [...new Set(leaveRecords.map(r => r.month))].sort().reverse();

  if (loading && leaveRecords.length === 0) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <Calendar className="h-6 w-6 text-blue-600" />
          <h2 className="text-2xl font-bold text-gray-900">Leave Management</h2>
        </div>
        <button
          onClick={() => {
            setShowForm(true);
            setEditingRecord(null);
            setFormData({ employeeId: '', approvedLeaves: '', month: '' });
          }}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span>Add Leave Record</span>
        </button>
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

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 space-y-4">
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

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">
              {editingRecord ? 'Edit Leave Record' : 'Add New Leave Record'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Employee</label>
                <select
                  required
                  value={formData.employeeId}
                  onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                  disabled={!!editingRecord}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
                >
                  <option value="">Select Employee</option>
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} (Balance: {emp.leaveBalance} days)
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Approved Leaves</label>
                <input
                  type="number"
                  required
                  min="0"
                  value={formData.approvedLeaves}
                  onChange={(e) => setFormData({ ...formData, approvedLeaves: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Month (YYYY-MM)</label>
                <input
                  type="month"
                  required
                  value={formData.month}
                  onChange={(e) => setFormData({ ...formData, month: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                  {loading ? 'Saving...' : editingRecord ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Leave Records List */}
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
                  Leave Balance
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Approved Leaves
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredRecords.map((record) => {
                const unpaidLeaves = Math.max(0, record.approvedLeaves - record.employee.leaveBalance);
                const isOverBalance = record.approvedLeaves > record.employee.leaveBalance;
                
                return (
                  <tr key={record.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-medium text-gray-900">{record.employee.name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-900">
                      {record.month}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-900">
                      {record.employee.leaveBalance} days
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`font-medium ${isOverBalance ? 'text-red-600' : 'text-gray-900'}`}>
                        {record.approvedLeaves} days
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {isOverBalance ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                          {unpaidLeaves} unpaid days
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          Within balance
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                      <button
                        onClick={() => handleEdit(record)}
                        className="text-blue-600 hover:text-blue-900 p-1"
                        title="Edit"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(record.id)}
                        className="text-red-600 hover:text-red-900 p-1"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filteredRecords.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              {searchTerm || monthFilter ? 'No leave records found matching your filters.' : 'No leave records added yet.'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LeaveManagement;