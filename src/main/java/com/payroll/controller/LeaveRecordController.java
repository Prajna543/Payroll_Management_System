package com.payroll.controller;

import com.payroll.entity.LeaveRecord;
import com.payroll.service.LeaveRecordService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/leave-records")
@CrossOrigin(origins = "*")
public class LeaveRecordController {
    
    @Autowired
    private LeaveRecordService leaveRecordService;
    
    @GetMapping
    public ResponseEntity<List<LeaveRecord>> getAllLeaveRecords() {
        List<LeaveRecord> leaveRecords = leaveRecordService.getAllLeaveRecords();
        return ResponseEntity.ok(leaveRecords);
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<LeaveRecord> getLeaveRecordById(@PathVariable Long id) {
        return leaveRecordService.getLeaveRecordById(id)
                .map(leaveRecord -> ResponseEntity.ok().body(leaveRecord))
                .orElse(ResponseEntity.notFound().build());
    }
    
    @PostMapping
    public ResponseEntity<?> createLeaveRecord(@RequestBody Map<String, Object> request) {
        try {
            Long employeeId = Long.valueOf(request.get("employeeId").toString());
            Integer approvedLeaves = Integer.valueOf(request.get("approvedLeaves").toString());
            String month = request.get("month").toString();
            
            LeaveRecord leaveRecord = leaveRecordService.createLeaveRecord(employeeId, approvedLeaves, month);
            return ResponseEntity.ok(leaveRecord);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error creating leave record: " + e.getMessage());
        }
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<?> updateLeaveRecord(@PathVariable Long id, @Valid @RequestBody LeaveRecord leaveRecordDetails) {
        try {
            LeaveRecord updatedLeaveRecord = leaveRecordService.updateLeaveRecord(id, leaveRecordDetails);
            return ResponseEntity.ok(updatedLeaveRecord);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error updating leave record: " + e.getMessage());
        }
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteLeaveRecord(@PathVariable Long id) {
        try {
            leaveRecordService.deleteLeaveRecord(id);
            return ResponseEntity.ok().body("Leave record deleted successfully");
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error deleting leave record: " + e.getMessage());
        }
    }
    
    @GetMapping("/month/{month}")
    public ResponseEntity<List<LeaveRecord>> getLeaveRecordsByMonth(@PathVariable String month) {
        List<LeaveRecord> leaveRecords = leaveRecordService.getLeaveRecordsByMonth(month);
        return ResponseEntity.ok(leaveRecords);
    }
    
    @GetMapping("/employee/{employeeId}")
    public ResponseEntity<List<LeaveRecord>> getLeaveRecordsByEmployeeId(@PathVariable Long employeeId) {
        List<LeaveRecord> leaveRecords = leaveRecordService.getLeaveRecordsByEmployeeId(employeeId);
        return ResponseEntity.ok(leaveRecords);
    }
}