package com.payroll.repository;

import com.payroll.entity.LeaveRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LeaveRecordRepository extends JpaRepository<LeaveRecord, Long> {
    
    List<LeaveRecord> findByMonth(String month);
    
    @Query("SELECT lr FROM LeaveRecord lr WHERE lr.employee.id = :employeeId AND lr.month = :month")
    Optional<LeaveRecord> findByEmployeeIdAndMonth(@Param("employeeId") Long employeeId, @Param("month") String month);
    
    @Query("SELECT lr FROM LeaveRecord lr ORDER BY lr.month DESC, lr.employee.name")
    List<LeaveRecord> findAllOrderByMonthAndEmployeeName();
    
    List<LeaveRecord> findByEmployeeIdOrderByMonthDesc(Long employeeId);
}