package com.payroll.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;

@Entity
@Table(name = "payrolls")
public class Payroll {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "employee_id", nullable = false)
    private Employee employee;
    
    @NotBlank(message = "Month is required")
    @Pattern(regexp = "\\d{4}-(0[1-9]|1[0-2])", message = "Month must be in YYYY-MM format")
    private String month;
    
    @NotNull(message = "Gross salary is required")
    @DecimalMin(value = "0.0", message = "Gross salary cannot be negative")
    private Double grossSalary;
    
    @NotNull(message = "Leave deduction is required")
    @DecimalMin(value = "0.0", message = "Leave deduction cannot be negative")
    private Double leaveDeduction;
    
    @NotNull(message = "Net salary is required")
    @DecimalMin(value = "0.0", message = "Net salary cannot be negative")
    private Double netSalary;
    
    // Constructors
    public Payroll() {}
    
    public Payroll(Employee employee, String month, Double grossSalary, Double leaveDeduction, Double netSalary) {
        this.employee = employee;
        this.month = month;
        this.grossSalary = grossSalary;
        this.leaveDeduction = leaveDeduction;
        this.netSalary = netSalary;
    }
    
    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public Employee getEmployee() { return employee; }
    public void setEmployee(Employee employee) { this.employee = employee; }
    
    public String getMonth() { return month; }
    public void setMonth(String month) { this.month = month; }
    
    public Double getGrossSalary() { return grossSalary; }
    public void setGrossSalary(Double grossSalary) { this.grossSalary = grossSalary; }
    
    public Double getLeaveDeduction() { return leaveDeduction; }
    public void setLeaveDeduction(Double leaveDeduction) { this.leaveDeduction = leaveDeduction; }
    
    public Double getNetSalary() { return netSalary; }
    public void setNetSalary(Double netSalary) { this.netSalary = netSalary; }
}