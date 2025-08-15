package com.payroll.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;

@Entity
@Table(name = "leave_records")
public class LeaveRecord {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "employee_id", nullable = false)
    private Employee employee;
    
    @NotNull(message = "Approved leaves is required")
    @Min(value = 0, message = "Approved leaves cannot be negative")
    private Integer approvedLeaves;
    
    @NotBlank(message = "Month is required")
    @Pattern(regexp = "\\d{4}-(0[1-9]|1[0-2])", message = "Month must be in YYYY-MM format")
    private String month;
    
    // Constructors
    public LeaveRecord() {}
    
    public LeaveRecord(Employee employee, Integer approvedLeaves, String month) {
        this.employee = employee;
        this.approvedLeaves = approvedLeaves;
        this.month = month;
    }
    
    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public Employee getEmployee() { return employee; }
    public void setEmployee(Employee employee) { this.employee = employee; }
    
    public Integer getApprovedLeaves() { return approvedLeaves; }
    public void setApprovedLeaves(Integer approvedLeaves) { this.approvedLeaves = approvedLeaves; }
    
    public String getMonth() { return month; }
    public void setMonth(String month) { this.month = month; }
}