package com.payroll.controller;

import com.payroll.entity.Payroll;
import com.payroll.service.PayrollService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/payroll")
@CrossOrigin(origins = "*")
public class PayrollController {
    
    @Autowired
    private PayrollService payrollService;
    
    @GetMapping
    public ResponseEntity<List<Payroll>> getAllPayrolls() {
        List<Payroll> payrolls = payrollService.getAllPayrolls();
        return ResponseEntity.ok(payrolls);
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Payroll> getPayrollById(@PathVariable Long id) {
        return payrollService.getPayrollById(id)
                .map(payroll -> ResponseEntity.ok().body(payroll))
                .orElse(ResponseEntity.notFound().build());
    }
    
    @PostMapping("/generate")
    public ResponseEntity<?> generatePayroll(
            @RequestParam String month,
            @RequestParam(defaultValue = "false") boolean regenerate) {
        try {
            String result = payrollService.generatePayroll(month, regenerate);
            return ResponseEntity.ok().body(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error generating payroll: " + e.getMessage());
        }
    }
    
    @GetMapping("/month/{month}")
    public ResponseEntity<List<Payroll>> getPayrollsByMonth(@PathVariable String month) {
        List<Payroll> payrolls = payrollService.getPayrollsByMonth(month);
        return ResponseEntity.ok(payrolls);
    }
    
    @GetMapping("/employee/{employeeId}")
    public ResponseEntity<List<Payroll>> getPayrollsByEmployeeId(@PathVariable Long employeeId) {
        List<Payroll> payrolls = payrollService.getPayrollsByEmployeeId(employeeId);
        return ResponseEntity.ok(payrolls);
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletePayroll(@PathVariable Long id) {
        try {
            payrollService.deletePayroll(id);
            return ResponseEntity.ok().body("Payroll deleted successfully");
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error deleting payroll: " + e.getMessage());
        }
    }
}