package com.payroll.service;

import com.payroll.entity.Employee;
import com.payroll.entity.LeaveRecord;
import com.payroll.repository.EmployeeRepository;
import com.payroll.repository.LeaveRecordRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class LeaveRecordService {
    
    @Autowired
    private LeaveRecordRepository leaveRecordRepository;
    
    @Autowired
    private EmployeeRepository employeeRepository;
    
    public List<LeaveRecord> getAllLeaveRecords() {
        return leaveRecordRepository.findAllOrderByMonthAndEmployeeName();
    }
    
    public Optional<LeaveRecord> getLeaveRecordById(Long id) {
        return leaveRecordRepository.findById(id);
    }
    
    public LeaveRecord saveLeaveRecord(LeaveRecord leaveRecord) {
        return leaveRecordRepository.save(leaveRecord);
    }
    
    public LeaveRecord createLeaveRecord(Long employeeId, Integer approvedLeaves, String month) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new RuntimeException("Employee not found with id: " + employeeId));
        
        // Check if leave record already exists for this employee and month
        Optional<LeaveRecord> existingRecord = leaveRecordRepository.findByEmployeeIdAndMonth(employeeId, month);
        if (existingRecord.isPresent()) {
            throw new RuntimeException("Leave record already exists for employee " + employee.getName() + " in month " + month);
        }
        
        LeaveRecord leaveRecord = new LeaveRecord(employee, approvedLeaves, month);
        return leaveRecordRepository.save(leaveRecord);
    }
    
    public LeaveRecord updateLeaveRecord(Long id, LeaveRecord leaveRecordDetails) {
        LeaveRecord leaveRecord = leaveRecordRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Leave record not found with id: " + id));
        
        leaveRecord.setApprovedLeaves(leaveRecordDetails.getApprovedLeaves());
        leaveRecord.setMonth(leaveRecordDetails.getMonth());
        
        return leaveRecordRepository.save(leaveRecord);
    }
    
    public void deleteLeaveRecord(Long id) {
        if (!leaveRecordRepository.existsById(id)) {
            throw new RuntimeException("Leave record not found with id: " + id);
        }
        leaveRecordRepository.deleteById(id);
    }
    
    public List<LeaveRecord> getLeaveRecordsByMonth(String month) {
        return leaveRecordRepository.findByMonth(month);
    }
    
    public List<LeaveRecord> getLeaveRecordsByEmployeeId(Long employeeId) {
        return leaveRecordRepository.findByEmployeeIdOrderByMonthDesc(employeeId);
    }
}