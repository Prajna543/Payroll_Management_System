package com.payroll.repository;

import com.payroll.entity.Payroll;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Repository
public interface PayrollRepository extends JpaRepository<Payroll, Long> {
    
    boolean existsByEmployeeIdAndMonth(Long employeeId, String month);
    
    @Modifying
    @Transactional
    void deleteByMonth(String month);
    
    @Query("SELECT p FROM Payroll p ORDER BY p.month DESC, p.employee.name")
    List<Payroll> findAllOrderByMonthAndEmployeeName();
    
    List<Payroll> findByMonth(String month);
    
    List<Payroll> findByEmployeeIdOrderByMonthDesc(Long employeeId);
}