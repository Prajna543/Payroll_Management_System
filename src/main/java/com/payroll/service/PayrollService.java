package com.payroll.service;

import com.payroll.entity.Employee;
import com.payroll.entity.LeaveRecord;
import com.payroll.entity.Payroll;
import com.payroll.repository.EmployeeRepository;
import com.payroll.repository.LeaveRecordRepository;
import com.payroll.repository.PayrollRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.YearMonth;
import java.util.List;
import java.util.Optional;

@Service
public class PayrollService {
    
    @Autowired
    private PayrollRepository payrollRepository;
    
    @Autowired
    private EmployeeRepository employeeRepository;
    
    @Autowired
    private LeaveRecordRepository leaveRecordRepository;
    
    public List<Payroll> getAllPayrolls() {
        return payrollRepository.findAllOrderByMonthAndEmployeeName();
    }
    
    public Optional<Payroll> getPayrollById(Long id) {
        return payrollRepository.findById(id);
    }
    
    public List<Payroll> getPayrollsByMonth(String month) {
        return payrollRepository.findByMonth(month);
    }
    
    public List<Payroll> getPayrollsByEmployeeId(Long employeeId) {
        return payrollRepository.findByEmployeeIdOrderByMonthDesc(employeeId);
    }
    
    @Transactional
    public String generatePayroll(String month, boolean regenerate) {
        if (regenerate) {
            payrollRepository.deleteByMonth(month);
        }
        
        List<Employee> employees = employeeRepository.findAll();
        List<LeaveRecord> leaveRecords = leaveRecordRepository.findByMonth(month);
        
        // Calculate actual days in the month
        YearMonth yearMonth = YearMonth.parse(month);
        int totalWorkingDays = yearMonth.lengthOfMonth();
        
        int processedEmployees = 0;
        int skippedEmployees = 0;
        
        for (Employee employee : employees) {
            // Skip if payroll already exists and not regenerating
            if (!regenerate && payrollRepository.existsByEmployeeIdAndMonth(employee.getId(), month)) {
                skippedEmployees++;
                continue;
            }
            
            // Find leave record for this employee
            Optional<LeaveRecord> leaveRecordOpt = leaveRecords.stream()
                    .filter(lr -> lr.getEmployee().getId().equals(employee.getId()))
                    .findFirst();
            
            // Calculate payroll components
            double monthlySalary = employee.getCtc() / 12.0;
            int approvedLeaves = leaveRecordOpt.map(LeaveRecord::getApprovedLeaves).orElse(0);
            int unpaidLeaves = Math.max(0, approvedLeaves - employee.getLeaveBalance());
            
            double leaveDeduction = (monthlySalary / totalWorkingDays) * unpaidLeaves;
            double netSalary = monthlySalary - leaveDeduction;
            
            // Create and save payroll record
            Payroll payroll = new Payroll(employee, month, monthlySalary, leaveDeduction, netSalary);
            payrollRepository.save(payroll);
            
            processedEmployees++;
        }
        
        return String.format("Payroll generated for %s: %d employees processed, %d skipped%s", 
                month, processedEmployees, skippedEmployees, 
                regenerate ? " (Regenerated)" : "");
    }
    
    public void deletePayroll(Long id) {
        if (!payrollRepository.existsById(id)) {
            throw new RuntimeException("Payroll not found with id: " + id);
        }
        payrollRepository.deleteById(id);
    }
}