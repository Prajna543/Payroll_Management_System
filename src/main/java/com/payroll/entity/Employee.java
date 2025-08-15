package com.payroll.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;

@Entity
@Table(name = "employees")
public class Employee {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @NotBlank(message = "Name is required")
    @Size(min = 2, max = 100, message = "Name must be between 2 and 100 characters")
    private String name;
    
    @NotNull(message = "Age is required")
    @Min(value = 18, message = "Age must be at least 18")
    @Max(value = 65, message = "Age must not exceed 65")
    private Integer age;
    
    @NotNull(message = "CTC is required")
    @DecimalMin(value = "0.01", message = "CTC must be greater than 0")
    private Double ctc;
    
    @NotNull(message = "Leave balance is required")
    @Min(value = 0, message = "Leave balance cannot be negative")
    private Integer leaveBalance;
    
    // Constructors
    public Employee() {}
    
    public Employee(String name, Integer age, Double ctc, Integer leaveBalance) {
        this.name = name;
        this.age = age;
        this.ctc = ctc;
        this.leaveBalance = leaveBalance;
    }
    
    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    
    public Integer getAge() { return age; }
    public void setAge(Integer age) { this.age = age; }
    
    public Double getCtc() { return ctc; }
    public void setCtc(Double ctc) { this.ctc = ctc; }
    
    public Integer getLeaveBalance() { return leaveBalance; }
    public void setLeaveBalance(Integer leaveBalance) { this.leaveBalance = leaveBalance; }
}